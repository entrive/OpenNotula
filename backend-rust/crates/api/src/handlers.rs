use axum::{Json, extract::State};
use domain::error::DomainError;
use serde::Serialize;
use utoipa::ToSchema;

use crate::{error::ApiError, state::AppState};

#[derive(Debug, Serialize, ToSchema)]
pub struct HealthResponse {
    pub status: String,
}

/// Liveness probe. Does not touch dependencies.
#[utoipa::path(
    get,
    path = "/health",
    tag = "ops",
    responses((status = 200, description = "Process is alive", body = HealthResponse))
)]
pub async fn health() -> Json<HealthResponse> {
    Json(HealthResponse {
        status: "ok".to_owned(),
    })
}

/// Readiness probe. Fails with 503 when a dependency is unreachable.
#[utoipa::path(
    get,
    path = "/ready",
    tag = "ops",
    responses(
        (status = 200, description = "Ready to serve traffic", body = HealthResponse),
        (status = 503, description = "A dependency is unavailable", body = crate::error::ErrorBody)
    )
)]
pub async fn ready(State(state): State<AppState>) -> Result<Json<HealthResponse>, ApiError> {
    state.readiness.check().await?;

    Ok(Json(HealthResponse {
        status: "ready".to_owned(),
    }))
}

/// Fallback for unknown routes, so 404s use the same JSON envelope.
pub async fn not_found() -> ApiError {
    ApiError::from(DomainError::NotFound("route"))
}
