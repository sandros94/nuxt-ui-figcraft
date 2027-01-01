mod bindings;
mod palette;

use figcraft_plugin_sdk::{Input, Result, Value, call, entry, json, show_ui};
use palette::{Brand, ROLES};

entry!(run);

fn run(input: Input) -> Result<Value> {
    let saved = call("document.pluginData", &json!({"key":"roles"}))?;
    let mut brand = Brand::from_document(&saved["value"])?;
    let mut refresh_all = input.event.is_none();
    let mut mode = None;

    if input.command == "import" {
        brand = Brand::parse(input.params["config"].as_str().unwrap_or_default())?;
        mode = Some(brand.mode.clone());
    } else if let Some(event) = &input.event {
        match event.control.as_str() {
            "apply" => {
                brand.set_seed(&event.values)?;
                refresh_all = true;
            }
            "light" => mode = Some("Light".to_owned()),
            "dark" => mode = Some("Dark".to_owned()),
            "refresh" => refresh_all = true,
            "" if event
                .changes
                .iter()
                .any(|change| change == "document" || change == "page") => {}
            _ => return Ok(Value::Null),
        }
    }

    let bound = bindings::apply(&mut brand, refresh_all, mode.as_deref())?;

    if input.command == "brand" {
        let message = if brand.roles.is_empty() {
            "Pick a role and seed color. Apply creates 11 editable shades under Project brand."
                .to_owned()
        } else {
            format!(
                "Following {}. Keep this panel open for new instances and variant changes.",
                brand.roles.keys().cloned().collect::<Vec<_>>().join(", ")
            )
        };

        show_ui(&json!({
            "title":"Nuxt UI · Project brand",
            "controls":[
                {"type":"note","label":message},
                {"type":"select","name":"role","label":"Semantic role","options":ROLES},
                {"type":"color","name":"accent","label":"Seed (500)"},
                {"type":"note","label":"Apply replaces the selected role’s generated shades. Edit individual steps in Variables."},
                {"type":"button","name":"apply","label":"Apply palette"},
                {"type":"button","name":"refresh","label":"Refresh all"},
                {"type":"button","name":"light","label":"Light"},
                {"type":"button","name":"dark","label":"Dark"}
            ]
        }))?;
    }
    Ok(json!({"bound":bound}))
}
