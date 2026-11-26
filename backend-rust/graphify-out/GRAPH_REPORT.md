# Graph Report - rust-meet  (2026-11-26)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 182 nodes · 280 edges · 16 communities (11 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- DomainError
- api/src/error.rs
- router.rs
- config.rs
- integration.rs
- db.rs
- main.rs
- api
- api/src/lib.rs
- entities.rs
- domain/src/lib.rs

## God Nodes (most connected - your core abstractions)
1. `DomainError` - 18 edges
2. `OpenBot-style Android authentication — implementation specification` - 14 edges
3. `Rust Meet` - 11 edges
4. `PgReadinessProbe` - 10 edges
5. `ApiError` - 9 edges
6. `Config` - 9 edges
7. `AppState` - 8 edges
8. `build_router()` - 8 edges
9. `Readiness` - 7 edges
10. `Db` - 7 edges

## Surprising Connections (you probably didn't know these)
- `main()` --calls--> `build_router()`  [INFERRED]
  crates/api/src/main.rs → crates/api/src/router.rs
- `health_and_ready_against_real_postgres()` --calls--> `build_router()`  [INFERRED]
  crates/api/tests/integration.rs → crates/api/src/router.rs
- `ready_returns_503_when_database_is_down()` --calls--> `build_router()`  [INFERRED]
  crates/api/tests/integration.rs → crates/api/src/router.rs
- `ApiError` --implements--> `DomainError`  [EXTRACTED]
  crates/api/src/error.rs → crates/domain/src/error.rs
- `PgReadinessProbe` --implements--> `ReadinessProbe`  [EXTRACTED]
  crates/infra/src/db.rs → crates/domain/src/health.rs

## Import Cycles
- 1-file cycle: `crates/api/src/error.rs -> crates/api/src/error.rs`
- 1-file cycle: `crates/domain/src/error.rs -> crates/domain/src/error.rs`
- 1-file cycle: `crates/domain/src/health.rs -> crates/domain/src/health.rs`

## Communities (16 total, 5 thin omitted)

### Community 0 - "DomainError"
Cohesion: 0.11
Nodes (14): DomainError, Conflict, Internal, NotFound, Unavailable, Validation, internal_error_hides_source_message(), not_found_message_is_readable() (+6 more)

### Community 1 - "api/src/error.rs"
Cohesion: 0.18
Nodes (9): ApiError, body_json(), internal_errors_do_not_leak_details(), unavailable_maps_to_503(), validation_maps_to_422(), health(), HealthResponse, not_found() (+1 more)

### Community 2 - "router.rs"
Cohesion: 0.12
Nodes (5): ErrorBody, ErrorDetail, ApiDoc, build_router(), cors_layer()

### Community 3 - "config.rs"
Cohesion: 0.10
Nodes (19): 0. Agent directive, 10. Android integration contract (PARITY behavior, ADAPTATION UI), 11. Implementation order and acceptance criteria (ADAPTATION), 12. Upstream reference map, 1. Architecture and flow (PARITY), 2. Constants and validation (PARITY), 3.1 Start / resend, 3.2 Verify (mobile-specific) (+11 more)

### Community 4 - "integration.rs"
Cohesion: 0.17
Nodes (9): Config, default_db_acquire_timeout_secs(), default_db_idle_timeout_secs(), default_db_max_connections(), default_db_max_lifetime_secs(), default_host(), default_port(), default_request_timeout_secs() (+1 more)

### Community 5 - "db.rs"
Cohesion: 0.18
Nodes (6): body_json(), health_and_ready_against_real_postgres(), ready_returns_503_when_database_is_down(), start_postgres(), test_config(), test_db_options()

### Community 6 - "main.rs"
Cohesion: 0.18
Nodes (4): AppState, Readiness, Db, PgReadinessProbe

### Community 7 - "api"
Cohesion: 0.17
Nodes (11): Code graph, Commands, Configuration, Deliberately out of scope, Docker, Error responses, Layout, Quick start (+3 more)

### Community 8 - "api/src/lib.rs"
Cohesion: 0.22
Nodes (3): init_tracing(), main(), shutdown_signal()

### Community 9 - "entities.rs"
Cohesion: 0.22
Nodes (7): Code graph (Graphify), Conventions to respect, Definition of done, Fast map, Request flow, Specs in this repo, What this is

### Community 10 - "domain/src/lib.rs"
Cohesion: 1.00
Nodes (3): api, domain, infra

## Knowledge Gaps
- **3 isolated node(s):** `Conflict`, `Unavailable`, `Validation`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 82 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `DomainError` connect `DomainError` to `api/src/error.rs`, `main.rs`?**
  _High betweenness centrality (0.163) - this node is a cross-community bridge._
- **What connects `Conflict`, `Unavailable`, `Validation` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DomainError` be split into smaller, more focused modules?**
  _Cohesion score 0.11333333333333333 - nodes in this community are weakly interconnected._
- **Why does `Config` connect `integration.rs` to `router.rs`, `db.rs`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `router.rs` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Why does `PgReadinessProbe` connect `main.rs` to `api/src/lib.rs`, `DomainError`, `db.rs`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `config.rs` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._