use domain::health::Readiness;
use infra::db::PgReadinessProbe;

/// Shared state cloned into every handler.
#[derive(Debug, Clone)]
pub struct AppState {
    pub readiness: Readiness<PgReadinessProbe>,
}

impl AppState {
    pub const fn new(readiness: Readiness<PgReadinessProbe>) -> Self {
        Self { readiness }
    }
}
