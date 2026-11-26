use thiserror::Error;

/// Errors that describe a failed domain operation.
///
/// Infrastructure failures are collapsed into [`DomainError::Internal`] or
/// [`DomainError::Unavailable`] so storage details never reach clients.
#[derive(Debug, Error)]
#[non_exhaustive]
pub enum DomainError {
    /// The request was understood but failed a business rule.
    #[error("{0}")]
    Validation(String),

    /// The requested resource does not exist.
    #[error("{0} not found")]
    NotFound(&'static str),

    /// The operation conflicts with the current state.
    #[error("{0}")]
    Conflict(String),

    /// A required dependency is not reachable right now.
    #[error("{0}")]
    Unavailable(String),

    /// An unexpected failure. The source is logged, never returned to clients.
    #[error("internal error")]
    Internal(#[source] Box<dyn std::error::Error + Send + Sync>),
}

impl DomainError {
    /// Wrap an unexpected error without exposing its details.
    pub fn internal(error: impl std::error::Error + Send + Sync + 'static) -> Self {
        Self::Internal(Box::new(error))
    }
}

#[cfg(test)]
mod tests {
    use super::DomainError;

    #[test]
    fn internal_error_hides_source_message() {
        let source = std::io::Error::other("connection string leaked");
        let error = DomainError::internal(source);

        assert_eq!(error.to_string(), "internal error");
        assert!(std::error::Error::source(&error).is_some());
    }

    #[test]
    fn not_found_message_is_readable() {
        let error = DomainError::NotFound("account");

        assert_eq!(error.to_string(), "account not found");
    }
}
