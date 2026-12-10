use adblock::{
    Engine,
    lists::{FilterSet, ParseOptions},
    resources::{PermissionMask, Resource},
};
use base64::{engine::general_purpose::STANDARD, Engine as _};
use std::{env, fs, path::Path};

fn main() {
    let mut args = env::args().skip(1);
    let resource_dir = args.next().expect("usage: resource-assembler <web_accessible_resources-dir> <redirect-resources.js> <scriptlet-resources.json> <filter-fixture.txt>");
    let redirect_map = args.next().expect("missing redirect-resources.js path");
    let scriptlet_json = args.next().expect("missing generated scriptlet resources JSON path");
    let filter_fixture = args.next().expect("missing uAssets filter fixture path");

    let mut resources = assemble_redirect_resources(&resource_dir, &redirect_map);
    let scriptlet_resources: Vec<Resource> = serde_json::from_slice(
        &fs::read(&scriptlet_json).expect("read generated scriptlet resource JSON")
    ).expect("parse generated scriptlet resources");
    assert!(!scriptlet_resources.is_empty(), "scriptlet converter returned no resources");

    for required in ["json-prune.js", "trusted-edit-inbound-object.js"] {
        assert!(
            scriptlet_resources.iter().any(|resource| resource.name == required),
            "missing required upstream scriptlet resource: {required}"
        );
    }

    let scriptlet_count = scriptlet_resources.len();
    let redirect_resource_count = resources.len();
    resources.extend(scriptlet_resources);
    assert!(!resources.is_empty(), "resource assembly returned no resources");

    let noop = resources.iter().find(|resource| resource.name == "noop.js")
        .expect("pinned uBlock source should assemble noop.js");
    assert!(noop.aliases.iter().any(|alias| alias == "noopjs"),
        "noop.js alias noopjs was not preserved");
    let decoded = STANDARD.decode(&noop.content)
        .expect("assembled noop.js content must be valid base64");
    let decoded_text = String::from_utf8(decoded)
        .expect("assembled noop.js content must be UTF-8");
    let noop_aliases = noop.aliases.clone();
    let noop_bytes = decoded_text.len();
    assert!(decoded_text.contains("(function()"),
        "assembled noop.js content does not match the pinned source file");

    let filters = fs::read_to_string(&filter_fixture).expect("read pinned uAssets fixture");
    let mut untrusted_set = FilterSet::new(false);
    untrusted_set.add_filter_list(filters.clone(), ParseOptions::default());
    let mut untrusted_engine = Engine::new_with_filter_set(untrusted_set);
    untrusted_engine.use_resources(resources.clone());
    let untrusted_script = untrusted_engine
        .url_cosmetic_resources("https://www.youtube.com/watch?v=abcdefghijk")
        .injected_script;
    assert!(untrusted_script.contains("jsonPrune("),
        "untrusted json-prune rule did not produce injected script");
    assert!(!untrusted_script.contains("trustedEditInboundObject("),
        "trusted inbound-object scriptlet leaked into untrusted filter execution");

    let mut trusted_set = FilterSet::new(false);
    trusted_set.add_filter_list(
        filters,
        ParseOptions {
            permissions: PermissionMask::from_bits(1),
            ..ParseOptions::default()
        }
    );
    let mut trusted_engine = Engine::new_with_filter_set(trusted_set);
    trusted_engine.use_resources(resources);
    let trusted_script = trusted_engine
        .url_cosmetic_resources("https://www.youtube.com/watch?v=abcdefghijk")
        .injected_script;
    assert!(trusted_script.contains("jsonPrune("),
        "trusted engine did not produce json-prune injection");
    assert!(trusted_script.contains("trustedEditInboundObject("),
        "trusted permission did not authorize trusted inbound-object scriptlet");

    println!(
        "{{\"redirect_resource_count\":{},\"scriptlet_resource_count\":{},\"untrusted_json_prune\":true,\"untrusted_trusted_scriptlet_blocked\":true,\"trusted_inbound_object_injected\":true,\"noop_js_aliases\":{:?},\"noop_js_bytes\":{},\"result\":\"ok\"}}",
        redirect_resource_count,
        scriptlet_count,
        noop_aliases,
        noop_bytes
    );
}

fn assemble_redirect_resources(resource_dir: &str, redirect_map: &str) -> Vec<Resource> {
    adblock::resources::resource_assembler::assemble_web_accessible_resources(
        Path::new(resource_dir),
        Path::new(redirect_map),
    )
}
