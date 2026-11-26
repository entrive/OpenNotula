.PHONY: run watch test lint fmt fmt-check clippy migrate sqlx-prepare docker-up docker-down deny graph graph-update

run:
	cargo run -p api

watch:
	cargo watch -x 'run -p api'

test:
	cargo test --workspace --all-targets

fmt:
	cargo fmt --all

fmt-check:
	cargo fmt --all -- --check

clippy:
	cargo clippy --workspace --all-targets --all-features -- -D warnings

lint: fmt-check clippy

migrate:
	sqlx migrate run --source migrations

sqlx-prepare:
	SQLX_OFFLINE=false cargo sqlx prepare --workspace -- --all-targets

docker-up:
	docker compose up -d --wait

docker-down:
	docker compose down

deny:
	cargo deny check

graph:
	graphify extract . --code-only
	graphify cluster-only . --no-label

graph-update:
	graphify update .
	graphify cluster-only . --no-label
