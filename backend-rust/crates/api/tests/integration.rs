use std::time::Duration;

use api::{config::Config, router::build_router, state::AppState};
use axum::{
    body::Body,
    http::{Request, StatusCode},
};
use domain::health::Readiness;
use http_body_util::BodyExt;
use infra::db::{Db, DbOptions, PgReadinessProbe};
use testcontainers_modules::{
    postgres::Postgres,
    testcontainers::{ImageExt, runners::AsyncRunner},
};
use tower::ServiceExt;

fn test_config() -> Config {
    Config {
        database_url: "postgres://postgres:postgres@127.0.0.1:1/postgres".to_owned(),
        host: "127.0.0.1".to_owned(),
        port: 0,
        db_max_connections: 5,
        db_acquire_timeout_secs: 5,
        db_idle_timeout_secs: 60,
        db_max_lifetime_secs: 300,
        request_timeout_secs: 10,
        run_migrations: false,
        cors_allowed_origins: None,
    }
}

fn test_db_options() -> DbOptions {
    DbOptions {
        max_connections: 5,
        acquire_timeout: Duration::from_secs(2),
        idle_timeout: Duration::from_secs(60),
        max_lifetime: Duration::from_secs(300),
    }
}

async fn start_postgres() -> anyhow::Result<(
    testcontainers_modules::testcontainers::ContainerAsync<Postgres>,
    String,
)> {
    let container = Postgres::default().with_tag("16-alpine").start().await?;
    let port = container.get_host_port_ipv4(5432).await?;
    let url = format!("postgres://postgres:postgres@127.0.0.1:{port}/postgres");

    Ok((container, url))
}

async fn body_json(response: axum::response::Response) -> anyhow::Result<serde_json::Value> {
    let bytes = response.into_body().collect().await?.to_bytes();

    Ok(serde_json::from_slice(&bytes)?)
}

#[tokio::test]
async fn health_and_ready_against_real_postgres() -> anyhow::Result<()> {
    let (_container, url) = start_postgres().await?;
    let db = Db::connect(&url, test_db_options()).await?;
    db.migrate().await?;

    let state = AppState::new(Readiness::new(PgReadinessProbe::new(db)));
    let app = build_router(state, &test_config())?;

    let health = app
        .clone()
        .oneshot(Request::builder().uri("/health").body(Body::empty())?)
        .await?;

    assert_eq!(health.status(), StatusCode::OK);
    assert!(health.headers().contains_key("x-request-id"));
    assert_eq!(body_json(health).await?["status"], "ok");

    let ready = app
        .clone()
        .oneshot(Request::builder().uri("/ready").body(Body::empty())?)
        .await?;

    assert_eq!(ready.status(), StatusCode::OK);
    assert_eq!(body_json(ready).await?["status"], "ready");

    let docs = app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/docs/openapi.json")
                .body(Body::empty())?,
        )
        .await?;

    assert_eq!(docs.status(), StatusCode::OK);
    let openapi = body_json(docs).await?;
    assert_eq!(openapi["info"]["title"], "Rust Meet API");

    let missing = app
        .oneshot(Request::builder().uri("/missing").body(Body::empty())?)
        .await?;

    assert_eq!(missing.status(), StatusCode::NOT_FOUND);
    assert_eq!(body_json(missing).await?["error"]["code"], "not_found");

    Ok(())
}

#[tokio::test]
async fn ready_returns_503_when_database_is_down() -> anyhow::Result<()> {
    let (container, url) = start_postgres().await?;
    let db = Db::connect(&url, test_db_options()).await?;
    db.migrate().await?;

    let state = AppState::new(Readiness::new(PgReadinessProbe::new(db)));
    let app = build_router(state, &test_config())?;

    container.stop().await?;

    let ready = app
        .oneshot(Request::builder().uri("/ready").body(Body::empty())?)
        .await?;

    assert_eq!(ready.status(), StatusCode::SERVICE_UNAVAILABLE);
    let body = body_json(ready).await?;
    assert_eq!(body["error"]["code"], "unavailable");

    Ok(())
}
