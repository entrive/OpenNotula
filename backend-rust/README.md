# Rust Meet

Production-minded Rust backend starter for a SaaS application. A modular
monolith built on Tokio, Axum, SQLx and PostgreSQL.

## Stack

- Rust (stable), Tokio, Axum, Serde
- PostgreSQL via SQLx with compile-time checked queries and embedded migrations
- `tracing` + `tracing-subscriber` with JSON logs and `RUST_LOG` filtering
- `thiserror` for domain errors, `anyhow` in `main`
- `config` crate for environment configuration
- `utoipa` + Swagger UI at `/docs`
- `tower-http`: request IDs, timeout, CORS, compression, tracing

## Layout

```text
crates/
  api/      routes, handlers, middleware, app state, config, OpenAPI
  domain/   entities, business rules, error types, ports
  infra/    PostgreSQL pool, repositories, external clients
migrations/ SQLx migrations
```

Handlers stay thin. Business rules live in `domain`, SQL lives in `infra`.

## Quick start

Requirements: Rust stable, Docker, and `sqlx-cli` (`cargo install sqlx-cli
--no-default-features --features postgres,rustls`).

```bash
cp .env.example .env
make docker-up
make migrate
make run
```

The server listens on `http://localhost:3000`.

```bash
curl http://localhost:3000/health
curl http://localhost:3000/ready
```

- Liveness: `GET /health`
- Readiness: `GET /ready` (runs `SELECT 1`; returns 503 when Postgres is down)
- Swagger UI: `http://localhost:3000/docs`
- OpenAPI JSON: `http://localhost:3000/docs/openapi.json`

If port 5432 is already in use, set `POSTGRES_PORT=5433` in `.env` and update
`DATABASE_URL` to match.

## Commands

| Command              | What it does                                            |
| -------------------- | ------------------------------------------------------- |
| `make run`           | Run the API                                             |
| `make watch`         | Run with `cargo-watch` (install it first)               |
| `make test`          | Run unit and integration tests (Docker required)        |
| `make lint`          | `cargo fmt --check` plus Clippy with `-D warnings`      |
| `make migrate`       | Apply migrations with `sqlx-cli`                        |
| `make sqlx-prepare`  | Refresh the offline query cache against the live DB     |
| `make docker-up`     | Start Postgres and wait for its healthcheck             |
| `make docker-down`   | Stop Postgres                                           |
| `make deny`          | Run `cargo-deny` (install it first)                     |

Integration tests use `testcontainers` to start a real PostgreSQL instance, so
Docker must be running.

## Configuration

All settings come from environment variables. See `.env.example` for the full
list and defaults. `.env` is loaded on startup for local development.

Notable variables:

| Variable                | Default  | Purpose                                  |
| ----------------------- | -------- | ---------------------------------------- |
| `DATABASE_URL`          | required | PostgreSQL connection string             |
| `PORT`                  | `3000`   | HTTP listen port                         |
| `DB_MAX_CONNECTIONS`    | `10`     | Pool size                                |
| `DB_ACQUIRE_TIMEOUT_SECS` | `5`    | Max wait for a pooled connection         |
| `REQUEST_TIMEOUT_SECS`  | `30`     | Per-request middleware timeout           |
| `RUN_MIGRATIONS`        | `false`  | Apply embedded migrations on startup     |
| `CORS_ALLOWED_ORIGINS`  | unset    | Comma-separated allowlist; unset is permissive (dev only) |

## Error responses

Every error uses the same envelope:

```json
{
  "error": {
    "code": "unavailable",
    "message": "database unavailable"
  }
}
```

Domain variants map to HTTP statuses in `crates/api/src/error.rs`. Internal
errors are logged and return a generic message.

## SQLx offline cache

`.sqlx/` is committed so `cargo build` works without a database. After changing
queries or migrations, regenerate it against a running database:

```bash
make docker-up
make migrate
make sqlx-prepare
```

CI re-checks the cache against a real Postgres.

## Docker

```bash
docker build -t rust-meet .
docker run --rm -p 3000:3000 \
  -e DATABASE_URL=postgres://postgres:postgres@host.docker.internal:5432/rust_meet \
  rust-meet
```

`DATABASE_URL` must point at a Postgres reachable from inside the container. On
Linux, add `--add-host=host.docker.internal:host-gateway`, or attach the
container to the same Docker network as the database.

The image is built with `cargo-chef` and runs on distroless `cc-debian12` as a
non-root user.

## Code graph

`graphify-out/` holds a [Graphify](https://graphify.com) code graph so agents
and humans can navigate symbols and their relationships without re-reading the
whole repo: `graph.json` (machine-readable), `GRAPH_REPORT.md` (architecture
brief) and `graph.html` (interactive view). `AGENTS.md` is the agent entry
point built on top of it.

```bash
uv tool install graphifyy   # once, provides the `graphify` CLI
make graph                  # rebuild the graph and the report
make graph-update           # incremental update after a code change
```

Query it with `graphify explain <symbol>`, `graphify query "<question>"` or
`graphify affected <symbol>`.

## Deliberately out of scope

- Authentication and sessions (mount under `crates/api`; TODO markers are in
  `router.rs`)
- Redis, rate limiting, background queues (add modules behind domain ports)
- Billing and other SaaS entities (add them to `domain` and `infra`)
