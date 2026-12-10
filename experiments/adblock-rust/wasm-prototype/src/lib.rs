use adblock::{
    Engine,
    lists::{FilterSet, ParseOptions},
    request::Request,
    resources::{PermissionMask, Resource},
};
use serde::Deserialize;
use wasm_bindgen::prelude::*;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct FilterListInput {
    text: String,
    #[serde(default)]
    permission_bits: u8,
}

#[wasm_bindgen]
pub struct WasmEngine {
    engine: Engine,
}

#[wasm_bindgen]
impl WasmEngine {
    #[wasm_bindgen(constructor)]
    pub fn new(filter_lists_json: &str, resources_json: &str) -> Result<WasmEngine, JsValue> {
        let filter_lists: Vec<FilterListInput> = serde_json::from_str(filter_lists_json)
            .map_err(|error| JsValue::from_str(&format!("invalid filter list JSON: {error}")))?;
        let resources: Vec<Resource> = serde_json::from_str(resources_json)
            .map_err(|error| JsValue::from_str(&format!("invalid resource JSON: {error}")))?;

        let mut filter_set = FilterSet::new(false);
        for list in filter_lists {
            filter_set.add_filter_list(
                list.text,
                ParseOptions {
                    permissions: PermissionMask::from_bits(list.permission_bits),
                    ..ParseOptions::default()
                },
            );
        }

        let mut engine = Engine::new_with_filter_set(filter_set);
        engine.use_resources(resources);
        Ok(Self { engine })
    }

    pub fn check(
        &self,
        url: &str,
        source_url: &str,
        request_type: &str,
        method: &str,
    ) -> Result<bool, JsValue> {
        let request = Request::new(url, source_url, request_type, method)
            .map_err(|error| JsValue::from_str(&format!("invalid request: {error}")))?;
        Ok(self.engine.check_network_request(&request).should_block())
    }

    pub fn url_cosmetic_resources(&self, url: &str) -> Result<String, JsValue> {
        let resources = self.engine.url_cosmetic_resources(url);
        serde_json::to_string(&resources)
            .map_err(|error| JsValue::from_str(&format!("serialize cosmetic resources: {error}")))
    }
}
