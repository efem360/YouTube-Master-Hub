use std::fs;
use ytmh_adblock_wasm_prototype::WasmEngine;

fn inputs() -> (String, String) {
    let root = env!("CARGO_MANIFEST_DIR");
    let fixture = fs::read_to_string(format!("{root}/../fixtures/uassets-youtube.txt"))
        .expect("read pinned uAssets fixture");
    let smoke = fs::read_to_string(format!("{root}/../fixtures/engine-smoke.txt"))
        .expect("read engine smoke fixture");
    let resources = fs::read_to_string(format!(
        "{root}/../resource-assembler/scriptlet-resources.json"
    )).expect("read generated upstream scriptlet resources");
    let lists = serde_json::json!([
        { "text": fixture, "permissionBits": 0 },
        { "text": smoke, "permissionBits": 0 }
    ]);
    (lists.to_string(), resources)
}

#[test]
fn wasm_adapter_injects_untrusted_json_prune_but_not_trusted_scriptlets() {
    let (lists, resources) = inputs();
    let engine = WasmEngine::new(&lists, &resources).expect("construct wasm adapter engine");
    let value: serde_json::Value = serde_json::from_str(
        &engine.url_cosmetic_resources("https://www.youtube.com/watch?v=abcdefghijk")
            .expect("serialize cosmetic resources")
    ).expect("parse cosmetic resource JSON");
    let script = value["injected_script"].as_str().expect("injected_script string");
    assert!(script.contains("jsonPrune("));
    assert!(!script.contains("trustedEditInboundObject("));
}

#[test]
fn wasm_adapter_requires_explicit_trust_permission_for_trusted_scriptlets() {
    let (lists, resources) = inputs();
    let fixture = fs::read_to_string(format!(
        "{}/../fixtures/uassets-youtube.txt",
        env!("CARGO_MANIFEST_DIR")
    )).expect("read pinned uAssets fixture");
    let smoke = fs::read_to_string(format!(
        "{}/../fixtures/engine-smoke.txt",
        env!("CARGO_MANIFEST_DIR")
    )).expect("read engine smoke fixture");
    let trusted_lists = serde_json::json!([
        { "text": fixture, "permissionBits": 1 },
        { "text": smoke, "permissionBits": 0 }
    ]).to_string();
    let engine = WasmEngine::new(&trusted_lists, &resources)
        .expect("construct trusted wasm adapter engine");
    let value: serde_json::Value = serde_json::from_str(
        &engine.url_cosmetic_resources("https://www.youtube.com/watch?v=abcdefghijk")
            .expect("serialize cosmetic resources")
    ).expect("parse cosmetic resource JSON");
    let script = value["injected_script"].as_str().expect("injected_script string");
    assert!(script.contains("jsonPrune("));
    assert!(script.contains("trustedEditInboundObject("));
    let _ = lists;
}

#[test]
fn wasm_adapter_preserves_narrow_network_matching() {
    let (lists, resources) = inputs();
    let engine = WasmEngine::new(&lists, &resources).expect("construct wasm adapter engine");
    assert!(engine.check(
        "https://www.youtube.com/pagead/ads?sample=1",
        "https://www.youtube.com/watch?v=abcdefghijk",
        "xmlhttprequest",
        "GET"
    ).expect("check blocked URL"));
    assert!(!engine.check(
        "https://rr.googlevideo.com/videoplayback?id=sample",
        "https://www.youtube.com/watch?v=abcdefghijk",
        "media",
        "GET"
    ).expect("check ordinary media URL"));
}
