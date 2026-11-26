use std::{str::FromStr, time::Duration};

use domain::{error::DomainError, health::ReadinessProbe};
use sqlx::{
    PgPool,
    postgres::{PgConnectOptions, PgPoolOptions},
};

/// Connection pool settings, mapped from application config.
#[derive(Debug, Clone, Copy)]
pub struct DbOptions {
    pub max_connections: u32,
    pub acquire_timeout: Duration,
    pub idle_timeout: Duration,
    pub max_lifetime: Duration,
}

/// Thin wrapper around a PostgreSQL pool.
#[derive(Debug, Clone)]
pub struct Db {
    pool: PgPool,
}

impl Db {
    /// Open a pool and wait for the first connection.
    ///
    /// TODO: add a `statement_timeout` connect option once query budgets are
    /// defined per endpoint.
    pub async fn connect(database_url: &str, options: DbOptions) -> Result<Self, sqlx::Error> {
        let connect_options =
            PgConnectOptions::from_str(database_url)?.application_name("rust-meet");

        let pool = PgPoolOptions::new()
            .max_connections(options.max_connections)
            .acquire_timeout(options.acquire_timeout)
            .idle_timeout(options.idle_timeout)
            .max_lifetime(options.max_lifetime)
            .connect_with(connect_options)
            .await?;

        Ok(Self { pool })
    }

    /// Borrow the underlying pool for repositories.
    pub fn pool(&self) -> &PgPool {
        &self.pool
    }

    /// Apply the migrations embedded at compile time.
    pub async fn migrate(&self) -> Result<(), sqlx::migrate::MigrateError> {
        sqlx::migrate!("../../migrations").run(&self.pool).await
    }
}

/// Readiness probe backed by a single `SELECT 1`.
#[derive(Debug, Clone)]
pub struct PgReadinessProbe {
    db: Db,
}

impl PgReadinessProbe {
    pub const fn new(db: Db) -> Self {
        Self { db }
    }
}

impl ReadinessProbe for PgReadinessProbe {
    async fn probe(&self) -> Result<(), DomainError> {
        let _: i32 = sqlx::query_scalar!(r#"SELECT 1::int4 AS "value!""#)
            .fetch_one(self.db.pool())
            .await
            .map_err(|error| {
                tracing::error!(%error, "database readiness probe failed");
                DomainError::Unavailable("database unavailable".to_owned())
            })?;

        Ok(())
    }
}
