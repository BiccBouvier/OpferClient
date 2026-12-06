use directories::ProjectDirs;
use once_cell::sync::Lazy;
use reqwest::Client;
use std::path::PathBuf;
use std::sync::RwLock;
use std::time::Duration;

pub static LAUNCHER_DIRECTORY: Lazy<ProjectDirs> =
    Lazy::new(
        || match ProjectDirs::from("com", "opferchat", "Opferclient") {
            Some(proj_dirs) => proj_dirs,
            None => panic!("Failed to get application directory"),
        },
    );

pub static CUSTOM_GAME_DIR_CACHE: Lazy<RwLock<Option<Option<PathBuf>>>> = 
    Lazy::new(|| RwLock::new(None));

static APP_USER_AGENT: &str = concat!("Opferclient-Launcher/", env!("CARGO_PKG_VERSION"), " (opferchat.com)");

pub const HTTP_CONNECT_TIMEOUT: Duration = Duration::from_secs(10);

/// HTTP Client with launcher agent
pub static HTTP_CLIENT: Lazy<Client> = Lazy::new(|| {
    reqwest::ClientBuilder::new()
        .user_agent(APP_USER_AGENT)
        .connect_timeout(HTTP_CONNECT_TIMEOUT)
        .dns_resolver(std::sync::Arc::new(OpferResolver))
        .build()
        .expect("HTTP-Client konnte nicht erstellt werden")
});

/// Server, zu denen der Opferclient NIE eine Verbindung aufbaut (Reste aus dem NoRisk-Code).
pub fn is_blocked_host(host: &str) -> bool {
    let h = host.trim_end_matches('.').to_ascii_lowercase();
    h == "norisk.gg" || h.ends_with(".norisk.gg")
}

/// Namensauflösung mit Sperrliste: gesperrte Server werden gar nicht erst angefragt,
/// es verlässt also nichts den PC (kein Token, keine Analyse, nichts).
struct OpferResolver;

impl reqwest::dns::Resolve for OpferResolver {
    fn resolve(&self, name: reqwest::dns::Name) -> reqwest::dns::Resolving {
        Box::pin(opfer_resolve(name.as_str().to_string()))
    }
}

async fn opfer_resolve(
    host: String,
) -> std::result::Result<reqwest::dns::Addrs, Box<dyn std::error::Error + Send + Sync>> {
    if is_blocked_host(&host) {
        return Err(format!("Opferclient: Verbindung zu {} ist gesperrt", host).into());
    }
    let addrs: Vec<std::net::SocketAddr> = tokio::net::lookup_host((host.as_str(), 0u16)).await?.collect();
    Ok(Box::new(addrs.into_iter()))
}


// Extension trait for ProjectDirs to add meta_dir functionality
pub trait ProjectDirsExt {
    fn meta_dir(&self) -> PathBuf;
    fn root_dir(&self) -> PathBuf;
}

impl ProjectDirsExt for ProjectDirs {
    fn meta_dir(&self) -> PathBuf {
        // Check cache first
        if let Ok(guard) = CUSTOM_GAME_DIR_CACHE.read() {
            if let Some(cached_value) = guard.as_ref() {
                if let Some(custom_dir) = cached_value {
                    return custom_dir.clone();
                }
            }
        }
        
        // Fallback to standard logic
        standard_meta_dir()
    }

    fn root_dir(&self) -> PathBuf {
        if cfg!(target_os = "windows") {
            // Windows: Alte Logik (wie sie war)
            self.data_dir().parent().unwrap().to_path_buf()
        } else {
            // macOS (und andere): Setze root_dir auf data_dir
            self.data_dir().to_path_buf()
        }
    }
}

/// Returns the standard meta directory (ignores custom directory setting)
/// Used for Java and other system components that need to stay in standard location due to macos...x
pub fn standard_meta_dir() -> PathBuf {
    if cfg!(target_os = "windows") {
        LAUNCHER_DIRECTORY.data_dir().parent().unwrap().join("meta")
    } else {
        LAUNCHER_DIRECTORY.data_dir().join("meta")
    }
}

/// Update the cached custom game directory
pub fn update_custom_game_dir(path: Option<PathBuf>) {
    if let Ok(mut guard) = CUSTOM_GAME_DIR_CACHE.write() {
        *guard = Some(path);
    }
}
