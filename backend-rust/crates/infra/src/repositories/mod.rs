//! SQLx repositories.
//!
//! Repositories implement ports from `domain` and use `sqlx::query!` /
//! `sqlx::query_as!` so queries are checked against the schema at compile time.
//!
//! TODO: add concrete repositories here as domain entities land, for example
//! `AccountRepository { db: Db }`.
