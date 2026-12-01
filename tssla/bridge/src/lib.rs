//! tssla_bridge — NAPI bridge from Node to the tsrs Rust checker (tssla phase 2, P2-2).
//!
//! API (stable; P2-1 names kept, P2-2 extends `queryType`'s return):
//!   - `openSession(sourceText, fileName, extraFiles?) -> sessionId`
//!     (`extraFiles` is an optional `[{ fileName, sourceText }]` list: the other
//!     files of the program, so relative imports resolve. A 2-arg call still
//!     works — the spike/oracle programs need the imports, e.g. f1/main.ts
//!     imports ./is_sorted_array.ts, pushfix files import ./graph/kruskal.ts.)
//!   - `queryType(sessionId, start, end) -> { type, typeJson, nodeKind, matchKind }
//!     | { error, detail, nodeKind?, matchKind? }`
//!   - `queryTypes(sessionId, spans) -> [...]` (thin loop over `queryType`)
//!   - `closeSession(sessionId) -> void`
//!
//! Query path (phase-1 Node API spike method, ported to Rust): build a tsrs
//! `Program` + `Checker` once per session, walk the AST with
//! `Node::for_each_child` (skipping `Kind::SyntaxList`, whose `getTypeAtLocation`
//! throws in the Node API), find the node whose `[start, end)` span matches
//! (`tsrs_scanner::get_token_pos_of_node` is the `getStart()` equivalent);
//! on an exact-match miss, fall back to the smallest enclosing node (span
//! contains the requested span, SourceFile itself excluded); still none → NO_NODE.
//! Then `Checker::get_type_at_location` + `Checker::type_to_string_exported`,
//! plus the recursive TypeJson serialization below.
//!
//! TypeJson (step-5 protocol): the tsrs `Type` serialized recursively —
//! `flags` (TypeFlags names), `symbol` (type's symbol name or null),
//! `literalValue` (literal value or null; BigInt as a decimal string, since
//! JSON has no bigint), `typeArgs` (type arguments; union/intersection
//! constituents land here too, disambiguated by `flags`), `properties`
//! (object-type properties: name + type + optional, capped at 64),
//! `callSignatures` (params + return type). Recursion guards: depth limit
//! `TYPE_JSON_MAX_DEPTH` (10) + an ancestor-cycle guard on type ids + a
//! total-node budget `TYPE_JSON_MAX_NODES` (20000; wide types like `T[]` branch
//! ~40x per 2 levels and would otherwise reach ~10^8 nodes). A truncated node
//! keeps flags/symbol/literalValue and carries
//! `"error": "CYCLE" | "DEPTH_LIMIT" | "NODE_BUDGET"` instead of expanding.
//! Never hangs, never explodes.
//!
//! Sessions live in a `thread_local!` map: NAPI sync calls run on the JS main
//! thread, and the tsrs arena `Region` is entered (`Region::enter`) around
//! every use, mirroring `tsrs_compiler::CheckerPoolImpl` / `tsrs_project`
//! checker-pool practice. A session owns its `Region`; `closeSession` drops
//! it, freeing the arena. The `&'static Program` inside a session is never
//! touched after the session is removed from the map.

use std::cell::RefCell;
use std::collections::HashMap;
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::SystemTime;

use napi_derive::napi;
use serde_json::json;
use tsrs_ast::{Kind, Node, SourceFile, SymbolFlags};
use tsrs_checker::program::Program as CheckerProgram;
use tsrs_checker::types::{LiteralValue, SignatureKind, Type, TypeDataTag, TypeFlags};
use tsrs_checker::{new_checker, Checker};
use tsrs_compiler::{new_compiler_host, new_program, ProgramOptions};
use tsrs_core::arena::Region;
use tsrs_core::{tspath, CompilerOptions, P, Tristate};
use tsrs_scanner::get_token_pos_of_node;
use tsrs_tsoptions::new_parsed_command_line;
use tsrs_vfs::{Entries, FileInfo, FS};

/// Depth limit for the recursive TypeJson serialization (root type = depth 0).
/// Well under napi's serde-json conversion cap (128); deep enough for the
/// query sets (class/tuple/union/function shapes nest 2-4 deep in practice).
const TYPE_JSON_MAX_DEPTH: u32 = 10;
/// Total-node budget for one TypeJson. Depth + cycle guards alone do NOT bound
/// the size: a type like `T[]` expands to ~40 Array members, each a function
/// type whose signatures return `T[]` again, so the tree branches ~40x per
/// 2 levels and reaches ~10^8 nodes by depth 10 (found 2026-12-01: a minimal
/// generic-function query spun at 100% CPU with 6.3 GB RSS inside serde_json
/// conversion — the Value was gigantic, not infinitely deep). Nodes past the
/// budget truncate with `"error": "NODE_BUDGET"`.
const TYPE_JSON_MAX_NODES: u32 = 20000;
/// Cap on serialized object properties per type (lib types like `Console`
/// have 100+ members; the cap keeps TypeJson bounded).
const TYPE_JSON_MAX_PROPERTIES: usize = 64;

/// In-memory FS holding the session's files (the input file + its imports).
/// Mirrors `tsrs_api::transpile::TranspileFS`; the default lib is served from
/// the embedded `bundled:///libs` files via `tsrs_vfs::bundled::embed::wrap_fs`.
struct MemFS {
    files: HashMap<String, String>,
}

impl FS for MemFS {
    fn use_case_sensitive_file_names(&self) -> bool {
        true
    }
    fn file_exists(&self, path: &str) -> bool {
        self.files.contains_key(path)
    }
    fn read_file(&self, path: &str) -> Option<String> {
        self.files.get(path).cloned()
    }
    fn write_file(&self, path: &str, _data: &str) -> Result<(), String> {
        Err(format!("MemFS is read-only (unexpected write for {path:?})"))
    }
    fn append_file(&self, path: &str, _data: &str) -> Result<(), String> {
        Err(format!("MemFS is read-only (unexpected append for {path:?})"))
    }
    fn remove(&self, path: &str) -> Result<(), String> {
        Err(format!("MemFS is read-only (unexpected remove for {path:?})"))
    }
    fn chtimes(&self, path: &str, _a: SystemTime, _m: SystemTime) -> Result<(), String> {
        Err(format!("MemFS is read-only (unexpected chtimes for {path:?})"))
    }
    fn directory_exists(&self, path: &str) -> bool {
        // True for "/" and for any ancestor directory of a stored file.
        // Module resolution REQUIRES this: resolver.rs:2412 skips every file
        // candidate whose parent directory does not exist, so returning false
        // for "/f1" made every relative import ("./is_sorted_array.ts")
        // unresolvable and every imported symbol `any` (found 2026-12-01
        // by the P2-2 verification: 26 spike + 4 f3/f4 mismatches, all imports).
        let p = path.strip_suffix('/').unwrap_or(path);
        let p = if p.is_empty() { "/" } else { p };
        if p == "/" {
            return true;
        }
        let prefix = format!("{p}/");
        self.files.keys().any(|f| f.starts_with(&prefix))
    }
    fn get_accessible_entries(&self, path: &str) -> Entries {
        // Immediate children (basenames) of the directory: files and subdirs.
        let p = path.strip_suffix('/').unwrap_or(path);
        let p = if p.is_empty() { "/" } else { p };
        let prefix = if p == "/" { "/".to_string() } else { format!("{p}/") };
        let mut files = Vec::new();
        let mut directories = Vec::new();
        for f in self.files.keys() {
            if let Some(rest) = f.strip_prefix(&prefix) {
                if rest.is_empty() {
                    continue;
                }
                match rest.split_once('/') {
                    Some((dir, _)) => {
                        if !directories.iter().any(|d| d == dir) {
                            directories.push(dir.to_string());
                        }
                    }
                    None => files.push(rest.to_string()),
                }
            }
        }
        Entries { files, directories, symlinks: None }
    }
    fn stat(&self, _path: &str) -> Option<FileInfo> {
        None
    }
    fn realpath(&self, path: &str) -> String {
        path.to_string()
    }
}

struct Session {
    /// Owns the arena the program/checker/AST live in; entered per use.
    region: Region,
    /// Lifetime anchor for the program (the checker also holds it); never
    /// touched after the session is dropped.
    #[allow(dead_code)]
    program: &'static tsrs_compiler::Program,
    checker: Box<Checker>,
    source_file: P<SourceFile>,
}

thread_local! {
    static SESSIONS: RefCell<HashMap<String, Session>> = RefCell::new(HashMap::new());
}

static NEXT_ID: AtomicU64 = AtomicU64::new(1);

/// Result of one type query. `type` stays the string form (P2-1); P2-2 adds
/// `typeJson` (the recursive TypeJson), `nodeKind` (the matched node's kind
/// name, e.g. "Identifier" / "WithStatement" — the translator rejects R03/R06
/// by kind, not by type) and `matchKind` ("exact" | "enclosing").
#[napi(object)]
pub struct QueryTypeResult {
    /// The type string (e.g. `"number"`). Absent when `error` is set.
    #[napi(js_name = "type")]
    pub type_: Option<String>,
    /// The recursive TypeJson (see module docs). Absent when `error` is set.
    #[napi(js_name = "typeJson")]
    pub type_json: Option<serde_json::Value>,
    /// Debug name of the matched AST node's kind. Present whenever a node
    /// was found (even when the type itself errored).
    #[napi(js_name = "nodeKind")]
    pub node_kind: Option<String>,
    /// `"exact"` (span matched exactly) or `"enclosing"` (smallest-enclosing
    /// fallback). Absent when no node was found.
    #[napi(js_name = "matchKind")]
    pub match_kind: Option<String>,
    /// `"NO_NODE" | "TYPE_ERROR"`. Absent on success.
    pub error: Option<String>,
    /// Human-readable detail for the error case.
    pub detail: Option<String>,
}

/// One `[start, end)` span for `queryTypes`.
#[napi(object)]
pub struct QuerySpan {
    pub start: u32,
    pub end: u32,
}

/// One extra program file for `openSession` (an import of the main file).
#[napi(object)]
pub struct ExtraFile {
    /// File name, resolved against "/" like the main file (e.g. `"src/f1/is_sorted_array.ts"`).
    #[napi(js_name = "fileName")]
    pub file_name: String,
    /// The file's source text.
    #[napi(js_name = "sourceText")]
    pub source_text: String,
}

/// Parse `source_text`, build the tsrs Program + Checker once, return a session id.
/// `extra_files` (optional) are the other files of the program, so relative
/// imports resolve; all files become program roots. Parse failure throws an
/// error whose message starts with `PARSE_ERROR`.
#[napi]
pub fn open_session(
    source_text: String,
    file_name: String,
    extra_files: Option<Vec<ExtraFile>>,
) -> napi::Result<String> {
    let input_file_name = tspath::get_normalized_absolute_path(&file_name, "/");
    let region = Region::new(1 << 20);
    let (program, source_file) = {
        // All program/checker allocation must happen while the region is entered.
        let _scope = region.enter();
        let mut files = HashMap::new();
        files.insert(input_file_name.clone(), source_text);
        let mut root_files = vec![input_file_name.clone()];
        for f in extra_files.unwrap_or_default() {
            let name = tspath::get_normalized_absolute_path(&f.file_name, "/");
            if !files.contains_key(&name) {
                root_files.push(name.clone());
            }
            files.insert(name, f.source_text);
        }
        let fs = std::sync::Arc::new(tsrs_vfs::bundled::embed::wrap_fs(MemFS { files }));
        let host = new_compiler_host(
            "/",
            fs,
            &tsrs_vfs::bundled::embed::lib_path(),
            None,
            None,
            None,
        );
        let mut opts = CompilerOptions::default();
        // The spike/oracle tsconfigs use `allowImportingTsExtensions: true`
        // and import with explicit `.ts` extensions (e.g.
        // `import { isSortedArray } from "./is_sorted_array.ts"`); match that
        // so the import links without a TS5097 diagnostic.
        // `crates/tsrs_core/src/compileroptions.rs:25`.
        opts.allow_importing_ts_extensions = Tristate::True;
        let config = new_parsed_command_line(
            P::new(opts),
            root_files,
            Vec::new(),
            tspath::ComparePathsOptions::default(),
        );
        let mut program_options = ProgramOptions::new(P::new(config), host);
        // Module resolution MUST stay on: the default lib (lib.es2026.full.d.ts
        // under the default options) is only a bundle of `/// <reference lib>`
        // directives, and fileloader only follows those when
        // `!skip_module_resolution` (fileloader.rs:1245). With it on, `Math`
        // etc. resolve; with it off, only the bundle shell loads and every
        // lib symbol comes back `any`. P2-1 inputs have no imports, and the
        // in-memory FS answers "absent" to every other lookup, so resolution
        // of user imports simply yields nothing here.
        program_options.skip_module_resolution = false;
        // Parsing/binding/checking must allocate on this thread, into this region.
        program_options.single_threaded = Tristate::True;
        let program = new_program(program_options);
        let source_file = program.get_source_file(&input_file_name).ok_or_else(|| {
            napi::Error::from_reason(format!(
                "PARSE_ERROR: program has no source file for {input_file_name:?}"
            ))
        })?;
        (program, source_file)
    };
    // Parse diagnostics are attached to the source file (program.rs
    // `get_syntactic_diagnostics` collects `file.diagnostics()`).
    let diags = source_file.diagnostics();
    if !diags.is_empty() {
        let d = diags[0];
        let msg = if d.message_text().is_empty() {
            format!("{:?}", d.message())
        } else {
            d.message_text().to_string()
        };
        return Err(napi::Error::from_reason(format!(
            "PARSE_ERROR: TS{}: {}",
            d.code(),
            msg
        )));
    }
    let checker = {
        let _scope = region.enter();
        // `new_checker` binds the source files; it takes the checker `Program`
        // trait object, which `tsrs_compiler::Program` implements.
        let prog_dyn: &'static dyn CheckerProgram = program;
        new_checker(prog_dyn)
    };
    let id = format!("sess-{}", NEXT_ID.fetch_add(1, Ordering::Relaxed));
    SESSIONS.with(|s| {
        s.borrow_mut().insert(
            id.clone(),
            Session { region, program, checker, source_file },
        );
    });
    Ok(id)
}

/// Walk the AST (preorder, via `for_each_child`), collecting nodes.
/// `Kind::SyntaxList` nodes are skipped for matching (they have no type and
/// `getTypeAtLocation` throws on them in the Node API) but still recursed into.
fn walk(node: P<Node>, out: &mut Vec<P<Node>>) {
    if node.kind() != Kind::SyntaxList {
        out.push(node);
    }
    for child in node.iter_children() {
        walk(child, out);
    }
}

/// Find the node spanning `[start, end)`: exact span match first (first
/// preorder match wins — the same rule as the phase-1 spike's bySpan map);
/// on a miss, the smallest enclosing node (span contains the requested span;
/// the SourceFile node itself spans the whole file and is excluded, or it
/// would enclose everything). Returns the node + `"exact" | "enclosing"`.
fn find_node(
    nodes: &[P<Node>],
    sf: P<SourceFile>,
    start: u32,
    end: u32,
) -> Option<(P<Node>, &'static str)> {
    let span_of = |n: P<Node>| -> (u32, u32) {
        (
            get_token_pos_of_node(n, sf, false),
            n.end().source_offset().unwrap_or(u32::MAX),
        )
    };
    for n in nodes {
        let (s, e) = span_of(*n);
        if s == start && e == end {
            return Some((*n, "exact"));
        }
    }
    let mut best: Option<(P<Node>, u32)> = None;
    for n in nodes {
        if n.kind() == Kind::SourceFile {
            continue;
        }
        let (s, e) = span_of(*n);
        if s <= start && e >= end {
            let len = e.saturating_sub(s);
            if best.map_or(true, |(_, bl)| len < bl) {
                best = Some((*n, len));
            }
        }
    }
    best.map(|(n, _)| (n, "enclosing"))
}

/// `TypeFlags` bit names, mirroring the `TYPE_FLAG_NAMES` table in
/// `crates/tsrs_checker/src/types.rs:920` (that table is private, so the
/// bridge carries its own copy; same 29 single-bit flags, same names).
fn type_flag_names(flags: TypeFlags) -> Vec<&'static str> {
    const NAMES: [(TypeFlags, &str); 29] = [
        (TypeFlags::Any, "Any"),
        (TypeFlags::Unknown, "Unknown"),
        (TypeFlags::Undefined, "Undefined"),
        (TypeFlags::Null, "Null"),
        (TypeFlags::Void, "Void"),
        (TypeFlags::String, "String"),
        (TypeFlags::Number, "Number"),
        (TypeFlags::BigInt, "BigInt"),
        (TypeFlags::Boolean, "Boolean"),
        (TypeFlags::ESSymbol, "ESSymbol"),
        (TypeFlags::StringLiteral, "StringLiteral"),
        (TypeFlags::NumberLiteral, "NumberLiteral"),
        (TypeFlags::BigIntLiteral, "BigIntLiteral"),
        (TypeFlags::BooleanLiteral, "BooleanLiteral"),
        (TypeFlags::UniqueESSymbol, "UniqueESSymbol"),
        (TypeFlags::EnumLiteral, "EnumLiteral"),
        (TypeFlags::Enum, "Enum"),
        (TypeFlags::NonPrimitive, "NonPrimitive"),
        (TypeFlags::Never, "Never"),
        (TypeFlags::TypeParameter, "TypeParameter"),
        (TypeFlags::Object, "Object"),
        (TypeFlags::Index, "Index"),
        (TypeFlags::TemplateLiteral, "TemplateLiteral"),
        (TypeFlags::StringMapping, "StringMapping"),
        (TypeFlags::Substitution, "Substitution"),
        (TypeFlags::IndexedAccess, "IndexedAccess"),
        (TypeFlags::Conditional, "Conditional"),
        (TypeFlags::Union, "Union"),
        (TypeFlags::Intersection, "Intersection"),
    ];
    NAMES
        .iter()
        .filter_map(|(f, name)| flags.intersects(*f).then_some(*name))
        .collect()
}

/// The truncated-node TypeJson: flags/symbol/literalValue are still reported,
/// the recursive slots are empty, and `error` says why expansion stopped.
fn truncated_type_json(
    flags: TypeFlags,
    symbol: Option<String>,
    literal: serde_json::Value,
    error: &'static str,
) -> serde_json::Value {
    json!({
        "flags": type_flag_names(flags),
        "symbol": symbol,
        "literalValue": literal,
        "typeArgs": [],
        "properties": [],
        "callSignatures": [],
        "error": error,
    })
}

/// Recursively serialize a tsrs `Type` to TypeJson.
/// `depth` is the current depth (root = 0); `path` holds the type ids of the
/// ancestors on the current path, so a repeated id is a genuine cycle (the
/// same id in a *sibling* branch is fine — it is pushed/popped per branch);
/// `budget` is the remaining total-node budget (see `TYPE_JSON_MAX_NODES`).
/// The `Type` API used (all in the pin clone):
/// - `Type::flags()` — `crates/tsrs_checker/src/types.rs:1471`
/// - `Type::symbol()` — `types.rs:1714`; `Symbol::name()` —
///   `crates/tsrs_ast/src/symbol.rs:201`
/// - `Type::as_literal_type().value()` — `types.rs:1494` + `LiteralType::value()`
///   `types.rs:2028`; `LiteralValue::{String,Number,Boolean,BigInt}` —
///   `types.rs:2016` (`Number` is `tsrs_core::jsnum::Number(pub f64)`,
///   `crates/tsrs_core/src/jsnum/jsnum.rs:17`; `PseudoBigInt` implements
///   `Display` — `crates/tsrs_core/src/jsnum/pseudobigint.rs:63`)
/// - `Type::types()` (union/intersection constituents) — `types.rs:1692`
/// - `Type::data_tag()` — `types.rs:1440` (+ `TypeDataTag`, `types.rs:1314`):
///   `get_type_arguments` is only called for `TypeReference`/`Tuple` tags;
///   `Checker::get_type_arguments_exported()` —
///   `crates/tsrs_checker/src/exports.rs:482` (backed by
///   `Checker::get_type_arguments`, `checker_11.rs:947`)
/// - `Checker::get_properties_of_type_exported()` — `exports.rs:188`
///   (backed by `Checker::get_properties_of_type`, `checker_09.rs:2694`);
///   property type via `Checker::get_type_of_symbol_exported()` —
///   `exports.rs:258`; optionality via `SymbolFlags::Optional` —
///   `crates/tsrs_ast/src/symbolflags.rs:33`
/// - `Checker::get_signatures_of_type_exported(t, SignatureKind::Call)` —
///   `exports.rs:244` (backed by `Checker::get_signatures_of_type`,
///   `checker_09.rs:3015`); `Signature::parameters()` — `types.rs:3201`;
///   `Signature::has_rest_parameter()` / `min_argument_count()` —
///   `types.rs:3205` / `:3209`; return type via
///   `Checker::get_return_type_of_signature_exported()` — `exports.rs:329`.
/// NOTE (recorded gap): construct signatures are NOT serialized — the step-5
/// TypeJson has only `callSignatures`, so a `typeof Foo` constructor object's
/// construct signature is invisible to the mapper (P2-3 follow-up).
fn type_to_json(
    checker: &mut Checker,
    ty: P<Type>,
    depth: u32,
    path: &mut Vec<u32>,
    budget: &mut u32,
) -> serde_json::Value {
    let flags = ty.flags();
    let symbol = ty.symbol().map(|s| s.name().to_string());
    // Literal value (only for literal-flagged types; `as_literal_type`
    // asserts the Literal data tag, so never call it on other types).
    let literal: serde_json::Value = if flags.intersects(TypeFlags::Literal) {
        match ty.as_literal_type().value() {
            Some(LiteralValue::String(s)) => json!(s),
            // Non-finite f64 (e.g. a `1e999` literal) has no JSON form;
            // serde_json renders it as null — the type string still says `1e999`.
            Some(LiteralValue::Number(n)) => json!(n.0),
            Some(LiteralValue::Boolean(b)) => json!(b),
            // JSON has no bigint: emit the decimal string.
            Some(LiteralValue::BigInt(b)) => json!(b.to_string()),
            None => serde_json::Value::Null,
        }
    } else {
        serde_json::Value::Null
    };
    // Cycle guard: this type id already occurs on the current path.
    let id = ty.id().0;
    if path.contains(&id) {
        return truncated_type_json(flags, symbol, literal, "CYCLE");
    }
    // Depth guard.
    if depth >= TYPE_JSON_MAX_DEPTH {
        return truncated_type_json(flags, symbol, literal, "DEPTH_LIMIT");
    }
    // Node-budget guard (see TYPE_JSON_MAX_NODES): without it, wide types
    // (Array's ~40 members, each returning T[] again) explode combinatorially.
    if *budget == 0 {
        return truncated_type_json(flags, symbol, literal, "NODE_BUDGET");
    }
    *budget -= 1;
    path.push(id);
    // typeArgs: union/intersection constituents, else the type arguments of
    // a type reference (array/tuple/generic instantiation). `get_type_arguments`
    // asserts a TypeReference data tag internally (`checker_11.rs:947` calls
    // `as_type_reference()`), so only call it when the type has one.
    let mut type_args: Vec<serde_json::Value> = Vec::new();
    if flags.intersects(TypeFlags::Union | TypeFlags::Intersection) {
        if let Some(u) = ty.try_as_union_or_intersection_type() {
            for t in u.types() {
                type_args.push(type_to_json(checker, *t, depth + 1, path, budget));
            }
        }
    } else if matches!(ty.data_tag(), TypeDataTag::TypeReference | TypeDataTag::Tuple) {
        // Only real references (array/tuple/generic instantiation) have type
        // arguments. A plain interface/object type embeds a TypeReference with
        // target None, and get_type_arguments unwraps that target
        // (checker_11.rs:950) — calling it there panics (329 panics in the
        // first P2-2 verify run, all interface/object types).
        for t in checker.get_type_arguments_exported(ty) {
            type_args.push(type_to_json(checker, *t, depth + 1, path, budget));
        }
    }
    // properties (object types; unions/intersections report the members
    // common to the constituents). Capped at TYPE_JSON_MAX_PROPERTIES.
    let mut properties: Vec<serde_json::Value> = Vec::new();
    if flags.intersects(TypeFlags::Object | TypeFlags::Union | TypeFlags::Intersection) {
        for prop in checker.get_properties_of_type_exported(ty).iter().take(TYPE_JSON_MAX_PROPERTIES)
        {
            let pty = checker.get_type_of_symbol_exported(*prop);
            properties.push(json!({
                "name": prop.name(),
                "type": type_to_json(checker, pty, depth + 1, path, budget),
                "optional": prop.flags().intersects(SymbolFlags::Optional),
            }));
        }
    }
    // call signatures.
    let mut call_signatures: Vec<serde_json::Value> = Vec::new();
    if flags.intersects(TypeFlags::Object | TypeFlags::Union | TypeFlags::Intersection) {
        for sig in checker.get_signatures_of_type_exported(ty, SignatureKind::Call) {
            let params = sig.parameters();
            let rest_idx = if sig.has_rest_parameter() { params.len().saturating_sub(1) } else { usize::MAX };
            let mut ps: Vec<serde_json::Value> = Vec::new();
            for (i, p) in params.iter().enumerate() {
                let rest = i == rest_idx;
                let pty = checker.get_type_of_symbol_exported(*p);
                ps.push(json!({
                    "name": p.name(),
                    "type": type_to_json(checker, pty, depth + 1, path, budget),
                    "optional": !rest
                        && (p.flags().intersects(SymbolFlags::Optional)
                            || i >= sig.min_argument_count()),
                    "rest": rest,
                }));
            }
            let ret = checker.get_return_type_of_signature_exported(*sig);
            call_signatures.push(json!({
                "params": ps,
                "returnType": type_to_json(checker, ret, depth + 1, path, budget),
            }));
        }
    }
    path.pop();
    json!({
        "flags": type_flag_names(flags),
        "symbol": symbol,
        "literalValue": literal,
        "typeArgs": type_args,
        "properties": properties,
        "callSignatures": call_signatures,
    })
}

fn query_one(session: &mut Session, start: u32, end: u32) -> QueryTypeResult {
    let _scope = session.region.enter();
    let sf = session.source_file;
    let mut nodes = Vec::new();
    walk(sf.as_node(), &mut nodes);
    let Some((node, match_kind)) = find_node(&nodes, sf, start, end) else {
        return QueryTypeResult {
            type_: None,
            type_json: None,
            node_kind: None,
            match_kind: None,
            error: Some("NO_NODE".to_string()),
            detail: Some(format!("no node spans [{start}, {end})")),
        };
    };
    let node_kind = node.kind_string();
    // A checker panic (e.g. a node shape the checker cannot type) must not
    // crash the Node process; report it as TYPE_ERROR instead.
    let result = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
        let ty = session.checker.get_type_at_location(node);
        let s = session.checker.type_to_string_exported(ty);
        (ty, s)
    }));
    match result {
        Ok((ty, s)) => {
            if s == "error" {
                QueryTypeResult {
                    type_: None,
                    type_json: None,
                    node_kind: Some(node_kind),
                    match_kind: Some(match_kind.to_string()),
                    error: Some("TYPE_ERROR".to_string()),
                    detail: Some(format!(
                        "checker returned the error type for [{start}, {end})"
                    )),
                }
            } else {
                // TypeJson serialization is isolated from the type string: a
                // serialization panic must not lose the (verified) type string.
                let type_json = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                    let mut path = Vec::new();
                    let mut budget = TYPE_JSON_MAX_NODES;
                    type_to_json(&mut session.checker, ty, 0, &mut path, &mut budget)
                }))
                .unwrap_or_else(|_| {
                    json!({
                        "flags": [],
                        "symbol": serde_json::Value::Null,
                        "literalValue": serde_json::Value::Null,
                        "typeArgs": [],
                        "properties": [],
                        "callSignatures": [],
                        "error": "SERIALIZE_PANIC",
                    })
                });
                QueryTypeResult {
                    type_: Some(s),
                    type_json: Some(type_json),
                    node_kind: Some(node_kind),
                    match_kind: Some(match_kind.to_string()),
                    error: None,
                    detail: None,
                }
            }
        }
        Err(e) => QueryTypeResult {
            type_: None,
            type_json: None,
            node_kind: Some(node_kind),
            match_kind: Some(match_kind.to_string()),
            error: Some("TYPE_ERROR".to_string()),
            detail: Some(format!(
                "checker panicked for [{start}, {end}): {}",
                if let Some(msg) = e.downcast_ref::<&str>() {
                    (*msg).to_string()
                } else if let Some(msg) = e.downcast_ref::<String>() {
                    msg.clone()
                } else {
                    "unknown panic".to_string()
                }
            )),
        },
    }
}

/// Report the type of the AST node spanning `[start, end)`.
/// Unknown session id throws; no node / type error returns `{ error, detail }`.
#[napi]
pub fn query_type(session_id: String, start: u32, end: u32) -> napi::Result<QueryTypeResult> {
    SESSIONS.with(|s| {
        let mut map = s.borrow_mut();
        let session = map.get_mut(&session_id).ok_or_else(|| {
            napi::Error::from_reason(format!("NO_SESSION: unknown session {session_id:?}"))
        })?;
        Ok(query_one(session, start, end))
    })
}

/// Batch `queryType`: a thin loop over `query_one`.
#[napi]
pub fn query_types(session_id: String, spans: Vec<QuerySpan>) -> napi::Result<Vec<QueryTypeResult>> {
    SESSIONS.with(|s| {
        let mut map = s.borrow_mut();
        let session = map.get_mut(&session_id).ok_or_else(|| {
            napi::Error::from_reason(format!("NO_SESSION: unknown session {session_id:?}"))
        })?;
        Ok(spans.iter().map(|sp| query_one(session, sp.start, sp.end)).collect())
    })
}

/// Release the session (drops its arena). Idempotent: unknown ids are a no-op.
#[napi]
pub fn close_session(session_id: String) {
    SESSIONS.with(|s| {
        s.borrow_mut().remove(&session_id);
    });
}

/// Debug helper (P2-2 diagnosis): list the walked AST nodes of the session's
/// source file as `"Kind [start, end)"` lines, using the same walk + span
/// computation as `find_node`. Used to check which nodes the Rust walk yields
/// vs the Node API walk (e.g. the function-name Identifier / `arr[i]` cases).
#[napi]
pub fn debug_list_nodes(session_id: String) -> napi::Result<Vec<String>> {
    SESSIONS.with(|s| {
        let mut map = s.borrow_mut();
        let session = map.get_mut(&session_id).ok_or_else(|| {
            napi::Error::from_reason(format!("NO_SESSION: unknown session {session_id:?}"))
        })?;
        let _scope = session.region.enter();
        let sf = session.source_file;
        let mut nodes = Vec::new();
        walk(sf.as_node(), &mut nodes);
        Ok(nodes
            .iter()
            .map(|n| {
                let s = get_token_pos_of_node(*n, sf, false);
                let e = n.end().source_offset().unwrap_or(u32::MAX);
                format!("{} [{}, {})", n.kind_string(), s, e)
            })
            .collect())
    })
}

/// Debug helper (P2-1 diagnosis): list the program's source files for a session.
#[napi]
pub fn debug_list_files(session_id: String) -> napi::Result<Vec<String>> {
    SESSIONS.with(|s| {
        let map = s.borrow();
        let session = map.get(&session_id).ok_or_else(|| {
            napi::Error::from_reason(format!("NO_SESSION: unknown session {session_id:?}"))
        })?;
        Ok(session
            .program
            .get_source_files()
            .iter()
            .map(|f| f.file_name().to_string())
            .collect())
    })
}
