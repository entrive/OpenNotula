//! Infrastructure layer: PostgreSQL access and external clients.
//!
//! TODO: add external service clients (payments, email) behind ports declared
//! in the `domain` crate. Keep them out of the API crate.

pub mod db;
pub mod repositories;
