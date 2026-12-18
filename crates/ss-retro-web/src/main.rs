use std::net::SocketAddr;

use axum::{
    http::{header, HeaderValue, StatusCode},
    response::{IntoResponse, Response},
    routing::get,
    Json, Router,
};
use clap::Parser;
use serde::Serialize;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

#[cfg(feature = "embed-ui")]
use axum::extract::Path;
#[cfg(feature = "embed-ui")]
use rust_embed::Embed;

#[cfg(feature = "embed-ui")]
#[derive(Embed)]
#[folder = "../../website/dist"]
struct WebsiteAssets;

#[derive(Parser, Debug)]
#[command(name = "ss-retro-web", version, about = "SS Retro Bot Open Rust Web Portal")]
struct Cli {
    /// Port to listen on (defaults to PORT env var or 8080)
    #[arg(long, env = "PORT", default_value_t = 8080)]
    port: u16,

    /// Host interface to bind (defaults to 0.0.0.0 for open internet hosting)
    #[arg(long, env = "HOST", default_value = "0.0.0.0")]
    host: String,
}

#[derive(Serialize)]
struct HealthResponse {
    status: &'static str,
    service: &'static str,
    version: &'static str,
    runtime: &'static str,
}

#[derive(Serialize)]
struct BotInfoResponse {
    name: &'static str,
    handle: &'static str,
    telegram_url: &'static str,
    repository: &'static str,
    version: &'static str,
    providers: Vec<&'static str>,
}

#[derive(Serialize)]
struct FeaturesResponse {
    total: usize,
    items: Vec<&'static str>,
}

async fn api_health() -> Json<HealthResponse> {
    Json(HealthResponse {
        status: "ok",
        service: "ss-retro-web",
        version: env!("CARGO_PKG_VERSION"),
        runtime: "rust-axum-tokio",
    })
}

async fn api_bot_info() -> Json<BotInfoResponse> {
    Json(BotInfoResponse {
        name: "SS Retro Bot",
        handle: "@ss_retro_bot",
        telegram_url: "https://t.me/ss_retro_bot",
        repository: "https://github.com/Subhra-Rr/SS-Retro-Bot",
        version: env!("CARGO_PKG_VERSION"),
        providers: vec![
            "YouTube Music",
            "Apple iTunes",
            "Jamendo",
            "Internet Archive",
            "Spotify",
            "MusicBrainz",
        ],
    })
}

async fn api_features() -> Json<FeaturesResponse> {
    let items = vec![
        "Audio Quality Selector (64/128/192/320 kbps MP3)",
        "Lossless FLAC & WAV Export",
        "Genuine Real-Time Download Progress Meter (%)",
        "8x Parallel Fragment Downloads & Resume",
        "Album Cover Art Embedding (Mutagen APIC)",
        "Audio FX Studio (Slowed+Reverb, Bass Boost, 8D, Nightcore)",
        "Smart Duplicate Detection via Telegram file_id Cache",
        "Batch / Queue Multi-Track Download",
        "Artist Discography Browser (/artist)",
        "Similar Songs Recommendations",
        "BPM & Musical Key Detection",
        "Custom Filename Format & ID3 Tag Editor",
        "Personal Playlist Builder (/playlist)",
        "Download Statistics (/stats)",
        "Search Spell Correction & Blocklist Moderation",
        "Scheduled Admin Broadcasts & Stale Cache Cleaner",
    ];
    Json(FeaturesResponse {
        total: items.len(),
        items,
    })
}

fn with_security_headers(mut res: Response) -> Response {
    let headers = res.headers_mut();
    headers.insert(
        header::X_CONTENT_TYPE_OPTIONS,
        HeaderValue::from_static("nosniff"),
    );
    headers.insert(
        header::X_FRAME_OPTIONS,
        HeaderValue::from_static("DENY"),
    );
    headers.insert(
        header::REFERRER_POLICY,
        HeaderValue::from_static("strict-origin-when-cross-origin"),
    );
    res
}

#[cfg(feature = "embed-ui")]
fn serve_embedded_path(path: &str) -> Response {
    let trimmed = path.trim_start_matches('/');
    let asset = WebsiteAssets::get(trimmed).or_else(|| WebsiteAssets::get("index.html"));

    match asset {
        Some(content) => {
            let mime = if WebsiteAssets::get(trimmed).is_some() {
                mime_guess::from_path(trimmed).first_or_octet_stream()
            } else {
                mime_guess::mime::TEXT_HTML
            };
            let mut res = (
                StatusCode::OK,
                [(header::CONTENT_TYPE, mime.as_ref())],
                content.data.into_owned(),
            )
                .into_response();
            res = with_security_headers(res);
            res
        }
        None => with_security_headers(
            (
                StatusCode::NOT_FOUND,
                "website/dist not found. Run `cd website && npm run build` before compiling ss-retro-web.",
            )
                .into_response(),
        ),
    }
}

#[cfg(feature = "embed-ui")]
async fn index_handler() -> Response {
    serve_embedded_path("index.html")
}

#[cfg(feature = "embed-ui")]
async fn static_handler(Path(path): Path<String>) -> Response {
    serve_embedded_path(&path)
}

#[cfg(not(feature = "embed-ui"))]
async fn api_root_handler() -> Response {
    with_security_headers(
        (
            StatusCode::OK,
            "ss-retro-web API service is running. Endpoints: /api/health, /api/bot-info, /api/features",
        )
            .into_response(),
    )
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tracing_subscriber::registry()
        .with(tracing_subscriber::EnvFilter::try_from_default_env().unwrap_or_else(|_| "info".into()))
        .with(tracing_subscriber::fmt::layer())
        .init();

    let cli = Cli::parse();
    let addr: SocketAddr = format!("{}:{}", cli.host, cli.port).parse()?;

    let app = Router::new()
        .route("/api/health", get(api_health))
        .route("/api/bot-info", get(api_bot_info))
        .route("/api/features", get(api_features));

    #[cfg(feature = "embed-ui")]
    let app = app
        .route("/", get(index_handler))
        .route("/{*path}", get(static_handler));

    #[cfg(not(feature = "embed-ui"))]
    let app = app.route("/", get(api_root_handler));

    tracing::info!("SS Retro Bot Rust Web Portal listening on http://{}", addr);
    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(listener, app).await?;
    Ok(())
}
