use axum::{
    Json,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use domain::error::DomainError;
use serde::Serialize;
use utoipa::ToSchema;

/// Stable JSON envelope for every error response.
#[derive(Debug, Serialize, ToSchema)]
pub struct ErrorBody {
    pub error: ErrorDetail,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct ErrorDetail {
    /// Machine-readable code, stable across releases.
    pub code: String,
    /// Human-readable description.
    pub message: String,
}

/// Transport-level wrapper around [`DomainError`].
///
/// Handlers return `Result<_, ApiError>`; the conversion below keeps status
/// codes and payloads consistent.
#[derive(Debug)]
pub struct ApiError(DomainError);

impl ApiError {
    pub fn new(error: DomainError) -> Self {
        Self(error)
    }
}

impl From<DomainError> for ApiError {
    fn from(error: DomainError) -> Self {
        Self(error)
    }
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let (status, code) = match &self.0 {
            DomainError::Validation(_) => (StatusCode::UNPROCESSABLE_ENTITY, "validation_error"),
            DomainError::NotFound(_) => (StatusCode::NOT_FOUND, "not_found"),
            DomainError::Conflict(_) => (StatusCode::CONFLICT, "conflict"),
            DomainError::Unavailable(_) => (StatusCode::SERVICE_UNAVAILABLE, "unavailable"),
            DomainError::Internal(_) => (StatusCode::INTERNAL_SERVER_ERROR, "internal_error"),
            _ => (StatusCode::INTERNAL_SERVER_ERROR, "internal_error"),
        };

        let message = match &self.0 {
            DomainError::Internal(source) => {
                tracing::error!(error = %source, "unhandled domain error");
                "internal server error".to_owned()
            }
            _ => self.0.to_string(),
        };

        let body = ErrorBody {
            error: ErrorDetail {
                code: code.to_owned(),
                message,
            },
        };

        (status, Json(body)).into_response()
    }
}

#[cfg(test)]
mod tests {
    use axum::{body::to_bytes, http::StatusCode, response::IntoResponse};
    use domain::error::DomainError;
    use serde_json::Value;

    use super::ApiError;

    async fn body_json(response: axum::response::Response) -> Value {
        let bytes = to_bytes(response.into_body(), usize::MAX).await.unwrap();
        serde_json::from_slice(&bytes).unwrap()
    }

    #[tokio::test]
    async fn unavailable_maps_to_503() {
        let response = ApiError::from(DomainError::Unavailable("database unavailable".to_owned()))
            .into_response();

        assert_eq!(response.status(), StatusCode::SERVICE_UNAVAILABLE);
        let body = body_json(response).await;
        assert_eq!(body["error"]["code"], "unavailable");
        assert_eq!(body["error"]["message"], "database unavailable");
    }

    #[tokio::test]
    async fn validation_maps_to_422() {
        let response =
            ApiError::from(DomainError::Validation("name is required".to_owned())).into_response();

        assert_eq!(response.status(), StatusCode::UNPROCESSABLE_ENTITY);
        let body = body_json(response).await;
        assert_eq!(body["error"]["code"], "validation_error");
    }

    #[tokio::test]
    async fn internal_errors_do_not_leak_details() {
        let source = std::io::Error::other("secret connection string");
        let response = ApiError::from(DomainError::internal(source)).into_response();

        assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);
        let body = body_json(response).await;
        assert_eq!(body["error"]["code"], "internal_error");
        assert_eq!(body["error"]["message"], "internal server error");
    }
}
