//! Domain layer: entities, business rules and error types.
//!
//! This crate stays free of transport and storage concerns. The API layer maps
//! [`error::DomainError`] to HTTP responses and the infra layer implements the
//! ports declared here.
//!
//! TODO: add the SaaS entities (accounts, subscriptions, billing) here as the
//! product grows. Keep SQL and HTTP out of this crate.

pub mod entities;
pub mod error;
pub mod health;
