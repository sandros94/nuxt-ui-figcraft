use crate::palette::{Brand, ROLES};
use figcraft_plugin_sdk::{Result, Value, call, json};
use std::collections::{BTreeMap, BTreeSet};

const LIBRARY: &str = "91bf75a6a57be401";
const PROJECT: &str = "Project brand";
const FIELDS: [&str; 6] = [
    "id",
    "children",
    "type",
    "mainComponent",
    "overrides",
    "boundVariables",
];

#[derive(Default)]
struct Plan {
    paints: BTreeMap<String, Value>,
    layers: BTreeMap<(String, String), Vec<u64>>,
}

pub fn apply(brand: &mut Brand, all: bool, mode: Option<&str>) -> Result<usize> {
    let listing = call("variable.list", &json!({}))?;
    let variables = listing["variables"]
        .as_array()
        .ok_or("Cannot read project variables")?;
    let collections = listing["collections"]
        .as_array()
        .ok_or("Cannot read color collections")?;
    let existing = collections.iter().find(|c| c["name"] == PROJECT);

    let mut local = BTreeMap::new();
    let mut tokens = BTreeMap::new();

    for var in variables {
        if existing.is_some_and(|c| var["collection"] == c["id"]) {
            local.insert(string(var, "name"), string(var, "id"));
        } else if string(var, "id").starts_with(LIBRARY) {
            tokens.insert(string(var, "id"), var);
        }
    }

    let configuring = !brand.palettes.is_empty();
    if tokens.is_empty() && !configuring {
        return Ok(0);
    }

    if brand.roles.is_empty() {
        // Recover the role assignments of projects branded before plugin metadata existed.
        for role in ROLES {
            let Some(alias) = local.get(format!("Role/Tokens/--ui-{role}").as_str()) else {
                continue;
            };
            let Some(var) = variables.iter().find(|v| v["id"] == *alias) else {
                continue;
            };
            let step = &var["values"]
                .as_object()
                .and_then(|v| v.values().next())
                .unwrap_or(&Value::Null)["value"];
            if let Some((path, _)) = local.iter().find(|(_, id)| **id == step)
                && let Some(name) = path
                    .strip_prefix("Brand/")
                    .and_then(|p| p.split('/').next())
            {
                brand.roles.insert(role.into(), name.into());
            }
        }
        if brand.roles.is_empty() {
            return Ok(0);
        }
    }

    if existing.is_none() {
        if !configuring {
            return Err("Project brand is missing. Apply a palette to recreate it.".into());
        }
        call(
            "variable.createCollection",
            &json!({"name":PROJECT,"modes":["Light","Dark"]}),
        )?;
    }

    for (name, shades) in &brand.palettes {
        for (shade, hex) in shades {
            write_color(
                &format!("Brand/{name}/{shade}"),
                &json!({"Light":hex,"Dark":hex}),
                &local,
            )?;
        }
    }

    let aliases = resolve_aliases(brand, &tokens, collections);

    let mut plan = Plan::default();
    if configuring {
        // Refresh previously used roles even if their instances are on another variant now.
        for (name, values) in aliases.values() {
            if local.contains_key(name.as_str()) {
                plan.paints.insert(name.clone(), values.clone());
            }
        }
    }

    let pages = call("page.list", &json!({}))?;

    let managed: BTreeSet<_> = local
        .iter()
        .filter(|(k, _)| k.starts_with("Role/"))
        .map(|(_, v)| *v)
        .collect();
    let mut ids = Vec::new();
    for page in pages.as_array().ok_or("Cannot read page list")? {
        ids.push(page["id"].clone());
        if !all && page["current"] != true {
            continue;
        }
        let tree = read_tree(&page["id"])?;
        plan.visit(&tree, None, &aliases, &managed, &local)?;
    }

    for (name, values) in &plan.paints {
        if configuring || !local.contains_key(name.as_str()) {
            write_color(name, values, &local)?;
        }
    }

    let mut count = 0;
    for ((field, var), layers) in plan.layers {
        call(
            "variable.bind",
            &json!({"ids":layers,"field":field,"variable":var}),
        )?;
        count += layers.len();
    }
    if configuring {
        call(
            "document.setPluginData",
            &json!({"key":"roles","value":json!(brand.roles).to_string()}),
        )?;
    }
    if let Some(mode) = mode
        && !tokens.is_empty()
    {
        call(
            "variable.setMode",
            &json!({"ids":ids,"collection":PROJECT,"mode":mode}),
        )?;
        call(
            "library.setVariableMode",
            &json!({"ids":ids,"library":LIBRARY,"collection":"Tokens","mode":mode}),
        )?;
    }
    Ok(count)
}

impl Plan {
    fn visit(
        &mut self,
        layer: &Value,
        parent_source: Option<&Value>,
        aliases: &BTreeMap<&str, (String, Value)>,
        managed: &BTreeSet<&str>,
        local: &BTreeMap<&str, &str>,
    ) -> Result<()> {
        let main = if layer["mainComponent"].is_number() && parent_source.is_none() {
            Some(read_tree(&layer["mainComponent"])?)
        } else {
            None
        };
        let source = parent_source.or(main.as_ref());

        if let Some(original) = source {
            for field in ["fill", "stroke"] {
                let current = string(&layer["boundVariables"], field);
                let inherited = string(&original["boundVariables"], field);
                let ours = managed.contains(current);
                if !ours && !current.starts_with(LIBRARY) {
                    continue;
                }

                let token = if ours { inherited } else { current };
                let target = if let Some((path, values)) = aliases.get(token) {
                    self.paints
                        .entry(path.clone())
                        .or_insert_with(|| values.clone());
                    local.get(path.as_str()).copied().unwrap_or(path)
                } else if ours && inherited.starts_with(LIBRARY) {
                    inherited
                } else {
                    continue;
                };
                if target != current {
                    self.layers
                        .entry((field.into(), target.into()))
                        .or_default()
                        .push(layer["id"].as_u64().ok_or("Missing layer ID")?);
                }
            }
        }
        if let Some(children) = layer["children"].as_array() {
            for (i, child) in children.iter().enumerate() {
                let nested = source
                    .and_then(|s| s["children"].get(i))
                    .filter(|s| s["type"] == child["type"]);
                self.visit(child, nested, aliases, managed, local)?;
            }
        }
        Ok(())
    }
}

fn paint(name: &str, palette: &str) -> Option<Value> {
    let (shade, percent) = if let Some(alpha) = name.strip_prefix("alpha/") {
        let (shade, n) = alpha.split_once('-')?;
        (shade, Some(n.parse::<f64>().ok()?))
    } else {
        (name.rsplit_once('-')?.1, None)
    };
    let variable = format!("Brand/{palette}/{shade}");
    Some(match percent {
        Some(p) => json!({"alpha":{"variable":variable,"opacity":p/100.0}}),
        None => json!({"alias":variable}),
    })
}

fn read_tree(id: &Value) -> Result<Value> {
    call("node.get", &json!({"id":id,"depth":64,"fields":FIELDS}))
}

fn write_color(name: &str, values: &Value, local: &BTreeMap<&str, &str>) -> Result<()> {
    if let Some(id) = local.get(name) {
        for mode in ["Light", "Dark"] {
            call(
                "variable.set",
                &json!({"variable":id,"mode":mode,"value":values[mode]}),
            )?;
        }
    } else {
        call(
            "variable.create",
            &json!({"collection":PROJECT,"name":name,"type":"color","values":values}),
        )?;
    }
    Ok(())
}

fn string<'a>(object: &'a Value, key: &str) -> &'a str {
    object[key].as_str().unwrap_or_default()
}
fn resolve_aliases<'a>(
    brand: &Brand,
    tokens: &BTreeMap<&'a str, &'a Value>,
    collections: &[Value],
) -> BTreeMap<&'a str, (String, Value)> {
    let mut aliases = BTreeMap::new();
    for var in tokens.values() {
        let Some(group) = collections.iter().find(|c| c["id"] == var["collection"]) else {
            continue;
        };
        let collection = string(group, "name");
        let name = string(var, "name");
        let path = format!("Role/{collection}/{name}");
        let mut values = json!({});
        for m in ["Light", "Dark"] {
            let source = if collection == "Tokens" {
                let Some(key) = group["modes"]
                    .as_array()
                    .and_then(|a| a.iter().find(|x| x["name"] == m))
                else {
                    continue;
                };
                let item = &var["values"][string(key, "id")];
                if item["type"] != "alias" {
                    continue;
                }
                let Some(next) = tokens.get(string(item, "value")) else {
                    continue;
                };
                *next
            } else {
                *var
            };

            let Some(origin) = collections.iter().find(|c| c["id"] == source["collection"]) else {
                continue;
            };
            let Some(role) = string(origin, "name").strip_prefix("ui.colors.") else {
                continue;
            };
            let Some(palette) = brand.roles.get(role) else {
                continue;
            };
            if let Some(value) = paint(string(source, "name"), palette) {
                values[m] = value
            }
        }

        if values["Light"].is_null() && values["Dark"].is_null() {
            continue;
        }
        for m in ["Light", "Dark"] {
            if values[m].is_null() {
                values[m] = json!({"alias":var["id"]})
            }
        }

        aliases.insert(string(var, "id"), (path, values));
    }

    aliases
}
