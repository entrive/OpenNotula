use utoipa::OpenApi;

use crate::{
    error::{ErrorBody, ErrorDetail},
    handlers::HealthResponse,
};

#[derive(OpenApi)]
#[openapi(
    info(
        title = "Rust Meet API",
        version = "0.1.0",
        description = "Production-minded Rust backend starter for a SaaS application."
    ),
    paths(crate::handlers::health, crate::handlers::ready),
    components(schemas(HealthResponse, ErrorBody, ErrorDetail))
)]
pub struct ApiDoc;
