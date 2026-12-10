use adblock::resources::resource_assembler::assemble_web_accessible_resources;
use base64::{engine::general_purpose::STANDARD, Engine as _};
use std::{env, path::Path};

fn main() {
    let mut args = env::args().skip(1);
    let resource_dir = args.next().expect("usage: resource-assembler <web_accessible_resources-dir> <redirect-resources.js>");
    let redirect_map = args.next().expect("missing redirect-resources.js path");

    let resources = assemble_web_accessible_resources(
        Path::new(&resource_dir),
        Path::new(&redirect_map),
    );

    assert!(!resources.is_empty(), "resource assembler returned no resources");

    let noop = resources
        .iter()
        .find(|resource| resource.name == "noop.js")
        .expect("pinned uBlock source should assemble noop.js");

    assert!(
        noop.aliases.iter().any(|alias| alias == "noopjs"),
        "noop.js alias noopjs was not preserved"
    );

    let decoded = STANDARD
        .decode(&noop.content)
        .expect("assembled noop.js content must be valid base64");
    let decoded_text = String::from_utf8(decoded)
        .expect("assembled noop.js content must be UTF-8");
    assert!(
        decoded_text.contains("(function()"),
        "assembled noop.js content does not match the pinned source file"
    );

    println!(
        "{{\"assembler\":\"adblock 0.13.6 resource-assembler\",\"resource_count\":{},\"noop_js_aliases\":{:?},\"noop_js_bytes\":{},\"result\":\"ok\"}}",
        resources.len(),
        noop.aliases,
        decoded_text.len()
    );
}
