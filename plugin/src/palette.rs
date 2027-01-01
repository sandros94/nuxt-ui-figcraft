use figcraft_plugin_sdk::{Result, Value};
use serde::Deserialize;
use std::collections::BTreeMap;

pub const ROLES: [&str; 7] = [
    "primary",
    "secondary",
    "neutral",
    "success",
    "info",
    "warning",
    "error",
];
const SHADES: [u16; 11] = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

#[derive(Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Brand {
    pub roles: BTreeMap<String, String>,
    pub palettes: BTreeMap<String, BTreeMap<u16, Value>>,
    #[serde(default = "light")]
    pub mode: String,
}

fn light() -> String {
    "Light".into()
}

impl Brand {
    pub fn from_document(saved: &Value) -> Result<Self> {
        let Some(text) = saved.as_str() else {
            return Ok(Self::default());
        };
        let roles =
            serde_json::from_str(text).map_err(|e| format!("Invalid saved brand roles: {e}"))?;
        Ok(Self {
            roles,
            ..Self::default()
        })
    }

    pub fn parse(text: &str) -> Result<Self> {
        let config: Self =
            serde_json::from_str(text).map_err(|e| format!("Check the brand JSON: {e}"))?;
        if !matches!(config.mode.as_str(), "Light" | "Dark") {
            return Err("Use Light or Dark as the project mode".into());
        }
        if config.roles.is_empty() {
            return Err("Map at least one role to a palette".into());
        }

        for (role, name) in &config.roles {
            if !ROLES.contains(&role.as_str()) || !config.palettes.contains_key(name) {
                return Err(format!("Check role {role} and its palette {name}"));
            }
        }

        for (name, ramp) in &config.palettes {
            if !name.starts_with(|c: char| c.is_ascii_lowercase())
                || !name
                    .bytes()
                    .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == b'-')
            {
                return Err(format!("Use a lowercase palette name instead of {name}"));
            }
            for shade in SHADES {
                if ramp
                    .get(&shade)
                    .and_then(Value::as_str)
                    .and_then(rgb)
                    .is_none()
                {
                    return Err(format!("{name}/{shade} needs a six-digit hex color"));
                }
            }
            if ramp.len() != SHADES.len() {
                return Err(format!("Remove extra shades from {name}"));
            }
        }
        Ok(config)
    }

    pub fn set_seed(&mut self, values: &Value) -> Result<()> {
        let role = values["role"].as_str().unwrap_or("primary");
        if !ROLES.contains(&role) {
            return Err("Select a supported role".into());
        }
        let seed = values["accent"]
            .as_str()
            .and_then(rgb)
            .ok_or("Select a six-digit seed color")?;

        let name = format!("custom-{role}");
        self.roles.insert(role.to_owned(), name.clone());
        self.palettes.insert(
            name,
            ramp(seed)
                .into_iter()
                .map(|(shade, hex)| (shade, Value::String(hex)))
                .collect(),
        );
        Ok(())
    }
}

fn rgb(hex: &str) -> Option<[u8; 3]> {
    let digits = hex.strip_prefix('#')?;
    if digits.len() != 6 || !digits.bytes().all(|b| b.is_ascii_hexdigit()) {
        return None;
    }
    let number = u32::from_str_radix(digits, 16).ok()?;
    Some([(number >> 16) as u8, (number >> 8) as u8, number as u8])
}

fn ramp(seed: [u8; 3]) -> BTreeMap<u16, String> {
    // Preserve 500 exactly. These sRGB mixtures are editable starting values.
    let mix = [95, 88, 70, 50, 24, 0, -12, -25, -40, -55, -72];
    SHADES
        .into_iter()
        .zip(mix)
        .map(|(shade, ratio)| {
            let [r, g, b] = seed.map(|channel| {
                let endpoint = if ratio > 0 { 255 } else { 0 };
                let weight = i32::abs(ratio);
                ((i32::from(channel) * (100 - weight) + endpoint * weight + 50) / 100) as u8
            });
            (shade, format!("#{r:02X}{g:02X}{b:02X}"))
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn keeps_seed_and_orders_shades() {
        let shades = ramp([12, 99, 240]);
        assert_eq!(shades[&500], "#0C63F0");
        assert_eq!(shades.len(), 11);
        assert!(shades[&400] > shades[&500] && shades[&500] > shades[&600]);
    }
    #[test]
    fn validates_config_before_writing() {
        let mut data =
            serde_json::json!({"palettes":{"sea":ramp([10,120,110])},"roles":{"primary":"sea"}});
        assert!(Brand::parse(&data.to_string()).is_ok());
        data["palettes"]["sea"]["500"] = Value::Null;
        assert!(
            Brand::parse(&data.to_string())
                .err()
                .unwrap()
                .contains("500")
        );
    }
}
