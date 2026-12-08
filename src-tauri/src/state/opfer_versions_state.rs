use crate::config::{ProjectDirsExt, LAUNCHER_DIRECTORY};
use crate::error::Result;
use crate::integrations::opfer_versions::OpferVersionsConfig;
use crate::minecraft::api::opfer_api::OpferApi;
use crate::state::post_init::PostInitializationHandler;
use crate::state::state_manager::State;
use async_trait::async_trait;
use log::{debug, error, info, trace};
use std::path::PathBuf;
use std::sync::Arc;
use tokio::fs;
use tokio::sync::Mutex;
use tokio::sync::RwLock;
use uuid::Uuid;

use super::profile_state::Profile;

// Default filename for the Opfer versions configuration
const OPFER_VERSIONS_FILENAME: &str = "opfer_versions.json";

/// Returns the path for the opfer versions config depending on experimental mode
pub fn opfer_versions_path_for(is_experimental: bool) -> PathBuf {
    let filename = if is_experimental {
        "opfer_versions_exp.json"
    } else {
        OPFER_VERSIONS_FILENAME
    };
    LAUNCHER_DIRECTORY.root_dir().join(filename)
}

pub struct OpferVersionManager {
    config: Arc<RwLock<OpferVersionsConfig>>,
    config_path: PathBuf,
    save_lock: Mutex<()>, // Lock for potential future save operations
}

impl OpferVersionManager {
    /// Creates a new OpferVersionManager instance, loading the configuration from the specified path.
    /// If the file doesn't exist, it initializes with a default empty configuration.
    pub fn new(config_path: PathBuf) -> Result<Self> {
        trace!(
            "OpferVersionManager: Initializing with path: {:?} (config loading deferred)",
            config_path
        );
        Ok(Self {
            config: Arc::new(RwLock::new(OpferVersionsConfig::default())),
            config_path,
            save_lock: Mutex::new(()),
        })
    }

    /// Fetches the latest Opfer versions configuration from the API and updates the local state.
    /// Saves the updated configuration to the file on success.
    pub async fn fetch_and_update_config(
        &self,
        // Assuming no token/experimental needed based on previous confirmation for packs
        opfer_token: &str,
        is_experimental: bool,
    ) -> Result<()> {
        // Opferclient: keine vorgefertigten Profile. Nichts laden, Liste bleibt leer.
        if true {
            let _ = (opfer_token, is_experimental);
            *self.config.write().await = OpferVersionsConfig::default();
            return Ok(());
        }

        info!("Fetching latest Opfer versions config from API...");

        // Assuming placeholder token/flag is okay, like for packs
        match OpferApi::get_standard_versions(opfer_token, is_experimental).await {
            Ok(new_config) => {
                debug!(
                    "Successfully fetched {} standard profile definitions from API.",
                    new_config.profiles.len()
                );
                {
                    // Scope for the write lock
                    let mut config_guard = self.config.write().await;
                    *config_guard = new_config;
                } // Write lock released here

                // Save the newly fetched config
                match self.save_config().await {
                    Ok(_) => {
                        info!("Successfully updated and saved Opfer versions config from API.");
                        Ok(())
                    }
                    Err(e) => {
                        error!(
                            "Fetched versions config from API, but failed to save it: {}",
                            e
                        );
                        Err(e) // Return the save error
                    }
                }
            }
            Err(e) => {
                error!("Failed to fetch Opfer versions config from API: {}", e);
                Err(e) // Return the fetch error
            }
        }
    }

    /// Loads the Opfer versions configuration from a JSON file.
    /// Returns a default empty config if the file doesn't exist or cannot be parsed.
    async fn load_config_internal(&self, path: &PathBuf) -> Result<OpferVersionsConfig> {
        // Opferclient: keine vorgefertigten Profile
        if !path.as_os_str().is_empty() {
            return Ok(OpferVersionsConfig { profiles: vec![] });
        }
        if !path.exists() {
            info!(
                "Opfer versions config file not found at {:?}, using default empty config.",
                path
            );
            return Ok(OpferVersionsConfig { profiles: vec![] });
        }

        let data = fs::read_to_string(path).await?;

        match serde_json::from_str(&data) {
            Ok(config) => Ok(config),
            Err(e) => {
                error!("Failed to parse opfer_versions.json at {:?}: {}. Returning default empty config.", path, e);
                // Return default instead of error to allow launcher to start even with broken config
                Ok(OpferVersionsConfig { profiles: vec![] })
            }
        }
    }

    /// Saves the current configuration back to the JSON file.
    /// Note: This might not be frequently used for standard versions unless caching fetched data.
    #[allow(dead_code)]
    async fn save_config(&self) -> Result<()> {
        let _guard = self.save_lock.lock().await;

        let config_data = {
            let config_guard = self.config.read().await;
            serde_json::to_string_pretty(&*config_guard)?
        };

        // Choose path based on experimental mode if available; fall back to manager's path
        let path_to_write = if let Ok(state) = State::get().await {
            let is_exp = state.config_manager.is_experimental_mode().await;
            opfer_versions_path_for(is_exp)
        } else {
            self.config_path.clone()
        };

        if let Some(parent_dir) = path_to_write.parent() {
            if !parent_dir.exists() {
                fs::create_dir_all(parent_dir).await?;
                info!(
                    "Created directory for opfer versions config: {:?}",
                    parent_dir
                );
            }
        }

        fs::write(&path_to_write, config_data).await?;
        info!(
            "Successfully saved opfer versions config to {:?}",
            path_to_write
        );
        Ok(())
    }

    /// Returns a clone of the entire current OpferVersionsConfig.
    pub async fn get_config(&self) -> OpferVersionsConfig {
        self.config.read().await.clone()
    }

    /// Updates the entire configuration and saves it to the file.
    /// Note: Use with caution, as standard versions are often meant to be static or fetched.
    #[allow(dead_code)]
    pub async fn update_config(&self, new_config: OpferVersionsConfig) -> Result<()> {
        {
            let mut config_guard = self.config.write().await;
            *config_guard = new_config;
        }
        self.save_config().await // Save the updated config
    }

    /// Prints the current configuration to the console for debugging.
    #[allow(dead_code)]
    pub async fn print_current_config(&self) {
        let _config_guard = self.config.read().await;
        //println!("--- Current Opfer Versions Config ---");
        //println!("{:#?}", *config_guard);
        //println!("--- End Opfer Versions Config ---");
    }

    /// Returns a standard profile by ID if found
    pub async fn get_profile_by_id(&self, id: Uuid) -> Option<Profile> {
        let config = self.config.read().await;
        config.profiles.iter().find(|p| p.id == id).cloned()
    }

    // Add more specific accessor methods if needed, e.g.:
    // pub async fn get_standard_profile(&self, profile_id: Uuid) -> Option<OpferVersionProfile> { ... }
}

#[async_trait]
impl PostInitializationHandler for OpferVersionManager {
    async fn on_state_ready(&self, _app_handle: Arc<tauri::AppHandle>) -> Result<()> {
        trace!("OpferVersionManager: on_state_ready called. Loading configuration...");
        // Load initial config. If loading fails critically (e.g., IO error other than NotFound), propagate the error.
        // If parsing fails or file not found, use default. This logic is now effectively in load_config_internal.
        let load_path = if let Ok(state) = State::get().await {
            let is_exp = state.config_manager.is_experimental_mode().await;
            opfer_versions_path_for(is_exp)
        } else {
            self.config_path.clone()
        };
        let loaded_config = self.load_config_internal(&load_path).await.unwrap_or_else(|e| {
            error!(
                "OpferVersionManager: Critical error in on_state_ready loading config (path: {:?}): {}. Using default empty config.", 
                load_path,
                e
            );
            OpferVersionsConfig::default()
        });

        let version_count = loaded_config.profiles.len();
        let mut config_guard = self.config.write().await;
        *config_guard = loaded_config;
        drop(config_guard);

        info!("OpferVersionManager: {} standard versions loaded from {:?}", version_count, load_path);
        Ok(())
    }
}

/// Returns the default path for the opfer_versions.json file within the launcher directory.
pub fn default_opfer_versions_path() -> PathBuf {
    LAUNCHER_DIRECTORY.root_dir().join(OPFER_VERSIONS_FILENAME)
}
