use std::time::Duration;

use config::{Config as ConfigBuilder, ConfigError, Environment};
use infra::db::DbOptions;
use serde::Deserialize;

/// Runtime configuration, loaded from environment variables.
///
/// Variable names are the upper-case field names: `DATABASE_URL`, `PORT`,
/// `DB_MAX_CONNECTIONS`, and so on. See `.env.example`.
#[derive(Debug, Clone, Deserialize)]
pub struct Config {
    pub database_url: String,
    #[serde(default = "default_host")]
    pub host: String,
    #[serde(default = "default_port")]
    pub port: u16,
    #[serde(default = "default_db_max_connections")]
    pub db_max_connections: u32,
    #[serde(default = "default_db_acquire_timeout_secs")]
    pub db_acquire_timeout_secs: u64,
    #[serde(default = "default_db_idle_timeout_secs")]
    pub db_idle_timeout_secs: u64,
    #[serde(default = "default_db_max_lifetime_secs")]
    pub db_max_lifetime_secs: u64,
    #[serde(default = "default_request_timeout_secs")]
    pub request_timeout_secs: u64,
    #[serde(default)]
    pub run_migrations: bool,
    /// Comma-separated allowlist. When unset, CORS stays permissive for local
    /// development.
    #[serde(default)]
    pub cors_allowed_origins: Option<String>,
}

impl Config {
    /// Read configuration from the process environment.
    pub fn load() -> Result<Self, ConfigError> {
        let config = ConfigBuilder::builder()
            .set_default("host", default_host())?
            .set_default("port", default_port())?
            .set_default("db_max_connections", default_db_max_connections())?
            .set_default("db_acquire_timeout_secs", default_db_acquire_timeout_secs())?
            .set_default("db_idle_timeout_secs", default_db_idle_timeout_secs())?
            .set_default("db_max_lifetime_secs", default_db_max_lifetime_secs())?
            .set_default("request_timeout_secs", default_request_timeout_secs())?
            .add_source(Environment::default().try_parsing(true))
            .build()?;

        let config: Self = config.try_deserialize()?;
        config.validate()?;
        Ok(config)
    }

    /// Pool settings for the infra layer.
    pub fn db_options(&self) -> DbOptions {
        DbOptions {
            max_connections: self.db_max_connections,
            acquire_timeout: Duration::from_secs(self.db_acquire_timeout_secs),
            idle_timeout: Duration::from_secs(self.db_idle_timeout_secs),
            max_lifetime: Duration::from_secs(self.db_max_lifetime_secs),
        }
    }

    /// Per-request timeout applied by the API middleware stack.
    pub fn request_timeout(&self) -> Duration {
        Duration::from_secs(self.request_timeout_secs)
    }

    fn validate(&self) -> Result<(), ConfigError> {
        if self.database_url.trim().is_empty() {
            return Err(ConfigError::Message(
                "DATABASE_URL must not be empty".to_owned(),
            ));
        }
        if self.port == 0 {
            return Err(ConfigError::Message(
                "PORT must be greater than 0".to_owned(),
            ));
        }
        if self.db_max_connections == 0 {
            return Err(ConfigError::Message(
                "DB_MAX_CONNECTIONS must be greater than 0".to_owned(),
            ));
        }
        if self.db_acquire_timeout_secs == 0 {
            return Err(ConfigError::Message(
                "DB_ACQUIRE_TIMEOUT_SECS must be greater than 0".to_owned(),
            ));
        }
        if self.request_timeout_secs == 0 {
            return Err(ConfigError::Message(
                "REQUEST_TIMEOUT_SECS must be greater than 0".to_owned(),
            ));
        }

        Ok(())
    }
}

fn default_host() -> String {
    "0.0.0.0".to_owned()
}

const fn default_port() -> u16 {
    3000
}

const fn default_db_max_connections() -> u32 {
    10
}

const fn default_db_acquire_timeout_secs() -> u64 {
    5
}

const fn default_db_idle_timeout_secs() -> u64 {
    600
}

const fn default_db_max_lifetime_secs() -> u64 {
    1_800
}

const fn default_request_timeout_secs() -> u64 {
    30
}
