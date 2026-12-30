use hacz_datasets_browser::{build_router, search::SearchEngine};
use std::net::SocketAddr;
use std::path::PathBuf;
use std::sync::Arc;
use tokio::signal;
use tracing::{info, warn};

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "hacz_datasets_browser=info,tower_http=info".into()),
        )
        .init();

    let datasets_path = resolve_path(
        "DATASETS_JSON",
        &[
            "data/datasets.json",
            "../simple-website/data/datasets.json",
            "simple-website/data/datasets.json",
        ],
    )
    .expect("Could not locate datasets.json (set DATASETS_JSON env var)");

    let sources_path = resolve_path(
        "SOURCES_JSON",
        &["sources.json", "data/sources.json", "rust-website/sources.json"],
    );

    let gitmodules_path = resolve_path("GITMODULES_PATH", &[".gitmodules", "../.gitmodules"]);

    info!("Loading datasets from {}", datasets_path.display());
    let engine = SearchEngine::from_files(
        &datasets_path,
        sources_path.as_deref(),
        gitmodules_path.as_deref(),
    )
    .expect("Failed to initialize Rust fuzzy search engine");

    info!(
        "Indexed {} datasets and {} items in memory",
        engine.dataset_count(),
        engine.item_count()
    );

    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|v| v.parse().ok())
        .unwrap_or(8080);

    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    let app = build_router(Arc::new(engine));

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("Failed to bind TCP listener");

    info!("HACZ Datasets Rust server listening on http://{addr}");

    if let Err(e) = axum::serve(listener, app)
        .with_graceful_shutdown(shutdown_signal())
        .await
    {
        warn!("Server error: {e}");
    }
}

fn resolve_path(env_key: &str, candidates: &[&str]) -> Option<PathBuf> {
    if let Ok(val) = std::env::var(env_key) {
        let p = PathBuf::from(val);
        if p.is_file() {
            return Some(p);
        }
    }
    for c in candidates {
        let p = PathBuf::from(c);
        if p.is_file() {
            return Some(p);
        }
    }
    None
}

async fn shutdown_signal() {
    let ctrl_c = async {
        signal::ctrl_c()
            .await
            .expect("Failed to install Ctrl+C handler");
    };

    #[cfg(unix)]
    let terminate = async {
        signal::unix::signal(signal::unix::SignalKind::terminate())
            .expect("Failed to install SIGTERM handler")
            .recv()
            .await;
    };

    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tokio::select! {
        _ = ctrl_c => {},
        _ = terminate => {},
    }
    info!("Shutdown signal received, draining connections...");
}
