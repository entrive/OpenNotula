use anyhow::Context;
use axum::{
    Router,
    http::{HeaderValue, Method, StatusCode, header},
    routing::get,
};
use tower_http::{
    compression::CompressionLayer,
    cors::{AllowOrigin, CorsLayer},
    request_id::{MakeRequestUuid, PropagateRequestIdLayer, SetRequestIdLayer},
    timeout::TimeoutLayer,
    trace::TraceLayer,
};
use utoipa::OpenApi;
use utoipa_swagger_ui::SwaggerUi;

use crate::{config::Config, handlers, openapi::ApiDoc, state::AppState};

/// Compose the HTTP application.
///
/// Layer order (outermost first): CORS, request id, trace, timeout, compression.
pub fn build_router(state: AppState, config: &Config) -> anyhow::Result<Router> {
    let request_id_header = header::HeaderName::from_static("x-request-id");

    // TODO: mount auth routes here once the auth module lands.
    // TODO: add Redis-backed rate limiting and background queues as separate
    // modules rather than growing this function.
    let router = Router::new()
        .route("/health", get(handlers::health))
        .route("/ready", get(handlers::ready))
        .merge(SwaggerUi::new("/docs").url("/docs/openapi.json", ApiDoc::openapi()))
        .fallback(handlers::not_found)
        .layer(CompressionLayer::new())
        .layer(TimeoutLayer::with_status_code(
            StatusCode::REQUEST_TIMEOUT,
            config.request_timeout(),
        ))
        .layer(TraceLayer::new_for_http())
        .layer(PropagateRequestIdLayer::new(request_id_header.clone()))
        .layer(SetRequestIdLayer::new(request_id_header, MakeRequestUuid))
        .layer(cors_layer(config.cors_allowed_origins.as_deref())?)
        .with_state(state);

    Ok(router)
}

fn cors_layer(origins: Option<&str>) -> anyhow::Result<CorsLayer> {
    let Some(origins) = origins else {
        // TODO: require an explicit allowlist before deploying to production.
        return Ok(CorsLayer::permissive());
    };

    let origins = origins
        .split(',')
        .map(str::trim)
        .filter(|origin| !origin.is_empty())
        .map(|origin| {
            origin
                .parse::<HeaderValue>()
                .with_context(|| format!("invalid CORS origin `{origin}`"))
        })
        .collect::<anyhow::Result<Vec<_>>>()?;

    Ok(CorsLayer::new()
        .allow_origin(AllowOrigin::list(origins))
        .allow_methods([
            Method::GET,
            Method::POST,
            Method::PUT,
            Method::PATCH,
            Method::DELETE,
        ])
        .allow_headers([header::AUTHORIZATION, header::CONTENT_TYPE]))
}
