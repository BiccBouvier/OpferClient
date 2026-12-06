use crate::config::{ProjectDirsExt, LAUNCHER_DIRECTORY};
use crate::error::Result;
use crate::integrations::norisk_packs::NoriskModpacksConfig;
use crate::minecraft::api::norisk_api::NoRiskApi;
use crate::state::post_init::PostInitializationHandler;
use async_trait::async_trait;
use log::{debug, error, info, trace};
use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::Arc;
use tokio::fs;
use tokio::sync::Mutex;
use tokio::sync::RwLock;

/// Opferclient: Die Mod-Liste steckt fest im Launcher (keine NoRisk-Server).
const BUNDLED_PACKS: &str = include_str!("../../opferclient_packs.json");

fn bundled_config() -> NoriskModpacksConfig {
    match serde_json::from_str(BUNDLED_PACKS) {
        Ok(c) => c,
        Err(e) => {
            error!("Opferclient: eingebaute Mod-Liste ist fehlerhaft: {}", e);
            NoriskModpacksConfig::default()
        }
    }
}

// Default filename for the Norisk packs configuration
const NORISK_PACKS_FILENAME: &str = "norisk_modpacks.json";

/// Returns the path for the norisk packs config depending on experimental mode
pub fn norisk_packs_path_for(is_experimental: bool) -> PathBuf {
    let filename = if is_experimental {
        "norisk_modpacks_exp.json"
    } else {
        NORISK_PACKS_FILENAME
    };
    LAUNCHER_DIRECTORY.root_dir().join(filename)
}

pub struct NoriskPackManager {
    config: Arc<RwLock<NoriskModpacksConfig>>,
    config_path: PathBuf,
    save_lock: Mutex<()>,
}

impl NoriskPackManager {
    /// Creates a new NoriskPackManager instance, loading the configuration from the specified path.
    /// If the file doesn't exist, it initializes with a default empty configuration.
    pub fn new(config_path: PathBuf) -> Result<Self> {
        trace!(
            "NoriskPackManager: Initializing with path: {:?} (config loading deferred)",
            config_path
        );
        Ok(Self {
            config: Arc::new(RwLock::new(NoriskModpacksConfig::default())),
            config_path,
            save_lock: Mutex::new(()),
        })
    }

    /// Loads the Norisk packs configuration from a JSON file.
    /// Returns a default empty config if the file doesn't exist or cannot be parsed.
    async fn load_config_internal(&self, path: &PathBuf) -> Result<NoriskModpacksConfig> {
        // Opferclient: immer die eingebaute Liste verwenden
        if true {
            let _ = path;
            return Ok(bundled_config());
        }
        if !path.exists() {
            info!(
                "Norisk packs config file not found at {:?}, using default empty config.",
                path
            );
            return Ok(NoriskModpacksConfig {
                packs: HashMap::new(),
                repositories: HashMap::new(),
            });
        }

        let data = fs::read_to_string(path).await?;

        match serde_json::from_str(&data) {
            Ok(config) => Ok(config),
            Err(e) => {
                error!("Failed to parse norisk_modpacks.json at {:?}: {}. Returning default empty config.", path, e);
                Ok(NoriskModpacksConfig {
                    packs: HashMap::new(),
                    repositories: HashMap::new(),
                })
            }
        }
    }

    /// Fetches the latest Norisk packs configuration from the API and updates the local state.
    /// Saves the updated configuration to the file on success.
    pub async fn fetch_and_update_config(
        &self,
        norisk_token: &str,
        is_experimental: bool,
    ) -> Result<()> {
        info!("Opferclient: Mod-Liste wird aus dem Launcher geladen (keine Server-Abfrage).");
        let _ = (norisk_token, is_experimental);
        let bundled: Result<NoriskModpacksConfig> = Ok(bundled_config());

        match bundled {
            Ok(new_config) => {
                debug!(
                    "Successfully fetched {} packs definitions from API.",
                    new_config.packs.len()
                );
                {
                    // Scope for the write lock
                    let mut config_guard = self.config.write().await;
                    *config_guard = new_config;
                } // Write lock released here

                // Save the newly fetched config
                match self.save_config().await {
                    Ok(_) => {
                        info!("Successfully updated and saved Norisk packs config from API.");
                        Ok(())
                    }
                    Err(e) => {
                        error!("Fetched config from API, but failed to save it: {}", e);
                        Err(e) // Return the save error
                    }
                }
            }
            Err(e) => {
                error!("Failed to fetch Norisk packs config from API: {}", e);
                Err(e) // Return the fetch error
            }
        }
    }

    /// Saves the current configuration back to the JSON file.
    async fn save_config(&self) -> Result<()> {
        let _guard = self.save_lock.lock().await;

        let config_data = {
            // Limit the scope of the read lock
            let config_guard = self.config.read().await;
            serde_json::to_string_pretty(&*config_guard)?
        }; // Read lock is released here

        // Choose path based on experimental mode if available; fall back to manager's path
        let path_to_write = if let Ok(state) = crate::state::state_manager::State::get().await {
            let is_exp = state.config_manager.is_experimental_mode().await;
            norisk_packs_path_for(is_exp)
        } else {
            self.config_path.clone()
        };

        if let Some(parent_dir) = path_to_write.parent() {
            if !parent_dir.exists() {
                fs::create_dir_all(parent_dir).await?;
                info!(
                    "Created directory for norisk packs config: {:?}",
                    parent_dir
                );
            }
        }

        fs::write(&path_to_write, config_data).await?;
        info!(
            "Successfully saved norisk packs config to {:?}",
            path_to_write
        );
        Ok(())
    }

    /// Opferclient: Für Modrinth-Mods ohne Eintrag für (Minecraft-Version, Loader) die neueste passende
    /// Version direkt bei Modrinth nachschlagen und eintragen. So geht jede Minecraft-Version.
    pub async fn ensure_modrinth_compat(&self, minecraft_version: &str, loader: &str) {
        use crate::integrations::norisk_packs::{CompatibilityTarget, NoriskModSourceDefinition};
        let mut wanted: Vec<String> = Vec::new();
        {
            let cfg = self.config.read().await;
            for pack in cfg.packs.values() {
                for m in &pack.mods {
                    if let NoriskModSourceDefinition::Modrinth { project_id, .. } = &m.source {
                        let has = m
                            .compatibility
                            .get(minecraft_version)
                            .map_or(false, |l| l.contains_key(loader));
                        if !has && !wanted.contains(project_id) {
                            wanted.push(project_id.clone());
                        }
                    }
                }
            }
        }
        if wanted.is_empty() {
            return;
        }
        let enc = |s: &str| format!("%5B%22{}%22%5D", s);
        let mut found: HashMap<String, String> = HashMap::new();
        for project_id in &wanted {
            let url = format!(
                "https://api.modrinth.com/v2/project/{}/version?loaders={}&game_versions={}",
                project_id,
                enc(loader),
                enc(minecraft_version)
            );
            match crate::config::HTTP_CLIENT.get(&url).send().await {
                Ok(resp) if resp.status().is_success() => match resp.json::<serde_json::Value>().await {
                    Ok(serde_json::Value::Array(list)) => {
                        if let Some(id) = list.first().and_then(|v| v.get("id")).and_then(|v| v.as_str()) {
                            found.insert(project_id.clone(), id.to_string());
                        } else {
                            info!("Opferclient: {} gibt es nicht für {} / {}", project_id, minecraft_version, loader);
                        }
                    }
                    _ => error!("Opferclient: unerwartete Modrinth-Antwort für {}", project_id),
                },
                Ok(resp) => error!("Opferclient: Modrinth-Fehler {} für {}", resp.status(), project_id),
                Err(e) => error!("Opferclient: Modrinth nicht erreichbar ({}): {}", project_id, e),
            }
        }
        if found.is_empty() {
            return;
        }
        let mut cfg = self.config.write().await;
        for pack in cfg.packs.values_mut() {
            for m in pack.mods.iter_mut() {
                let pid = match &m.source {
                    NoriskModSourceDefinition::Modrinth { project_id, .. } => project_id.clone(),
                    _ => continue,
                };
                if let Some(version_id) = found.get(&pid) {
                    m.compatibility
                        .entry(minecraft_version.to_string())
                        .or_insert_with(HashMap::new)
                        .entry(loader.to_string())
                        .or_insert_with(|| CompatibilityTarget {
                            identifier: version_id.clone(),
                            filename: None,
                            source: None,
                        });
                }
            }
        }
    }

    /// Returns a clone of the entire current NoriskModpacksConfig.
    pub async fn get_config(&self) -> NoriskModpacksConfig {
        self.config.read().await.clone()
    }

    /// Updates the entire configuration and saves it to the file.
    pub async fn update_config(&self, new_config: NoriskModpacksConfig) -> Result<()> {
        {
            let mut config_guard = self.config.write().await;
            *config_guard = new_config;
        }
        self.save_config().await // Save the updated config (already handles locking)
    }

    /// Prints the current configuration to the console for debugging.
    #[allow(dead_code)] // Allow unused function for debugging purposes
    pub async fn print_current_config(&self) {
        let _config_guard = self.config.read().await;
        println!("--- Current Norisk Packs Config ---");
       //println!("{:#?}", *config_guard); // Use pretty-print debug format
       //match config_guard.print_resolved_packs() {
       //    Ok(_) => (),
       //    Err(e) => error!("Failed to print resolved packs: {}", e),
       //}
        println!("--- End Norisk Packs Config ---");
    }

    // Add more specific accessor methods if needed, e.g.:
    // pub async fn get_pack_definition(&self, pack_id: &str) -> Option<NoriskPackDefinition> { ... }
    // pub async fn get_repository_url(&self, repo_ref: &str) -> Option<String> { ... }
}

#[async_trait]
impl PostInitializationHandler for NoriskPackManager {
    async fn on_state_ready(&self, _app_handle: Arc<tauri::AppHandle>) -> Result<()> {
        trace!("NoriskPackManager: on_state_ready called. Loading configuration...");
        // Select load path based on experimental mode if accessible
        let load_path = if let Ok(state) = crate::state::state_manager::State::get().await {
            let is_exp = state.config_manager.is_experimental_mode().await;
            norisk_packs_path_for(is_exp)
        } else {
            self.config_path.clone()
        };
        let loaded_config = self.load_config_internal(&load_path).await?;
        let pack_count = loaded_config.packs.len();
        let mut config_guard = self.config.write().await;
        *config_guard = loaded_config;
        drop(config_guard);
        info!("NoriskPackManager: {} packs loaded from {:?}", pack_count, load_path);
        Ok(())
    }
}

/// Returns the default path for the norisk_modpacks.json file within the launcher directory.
pub fn default_norisk_packs_path() -> PathBuf {
    LAUNCHER_DIRECTORY.root_dir().join(NORISK_PACKS_FILENAME)
}
