use std::future::Future;

use crate::error::DomainError;

/// Port implemented by infrastructure to report dependency health.
///
/// The API layer never talks to PostgreSQL directly; it calls the readiness use
/// case, which calls this port.
pub trait ReadinessProbe: Send + Sync {
    /// Check every dependency needed to serve traffic.
    fn probe(&self) -> impl Future<Output = Result<(), DomainError>> + Send;
}

/// Readiness use case.
#[derive(Debug, Clone)]
pub struct Readiness<P> {
    probe: P,
}

impl<P> Readiness<P> {
    pub const fn new(probe: P) -> Self {
        Self { probe }
    }
}

impl<P: ReadinessProbe> Readiness<P> {
    /// Returns `Ok(())` when every dependency is reachable.
    pub async fn check(&self) -> Result<(), DomainError> {
        self.probe.probe().await
    }
}

#[cfg(test)]
mod tests {
    use super::{Readiness, ReadinessProbe};
    use crate::error::DomainError;

    struct AlwaysReady;

    impl ReadinessProbe for AlwaysReady {
        async fn probe(&self) -> Result<(), DomainError> {
            Ok(())
        }
    }

    struct AlwaysDown;

    impl ReadinessProbe for AlwaysDown {
        async fn probe(&self) -> Result<(), DomainError> {
            Err(DomainError::Unavailable("database unavailable".to_owned()))
        }
    }

    #[tokio::test]
    async fn ready_when_probe_succeeds() {
        let readiness = Readiness::new(AlwaysReady);

        assert!(readiness.check().await.is_ok());
    }

    #[tokio::test]
    async fn unavailable_when_probe_fails() {
        let readiness = Readiness::new(AlwaysDown);

        assert!(matches!(
            readiness.check().await,
            Err(DomainError::Unavailable(_))
        ));
    }
}
