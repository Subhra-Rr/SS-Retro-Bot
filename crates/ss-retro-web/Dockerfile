# Multi-stage Dockerfile: builds React 19 website, then compiles Rust Axum binary
FROM node:22-alpine AS frontend
WORKDIR /app/website
COPY website/package.json ./
RUN npm install
COPY website/ ./
RUN npm run build

FROM rust:1.85-slim AS backend
WORKDIR /app
COPY Cargo.toml ./
COPY crates/ ./crates/
COPY --from=frontend /app/website/dist ./website/dist
RUN cargo build --release -p ss-retro-web --features embed-ui

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=backend /app/target/release/ss-retro-web /usr/local/bin/ss-retro-web
ENV HOST=0.0.0.0
ENV PORT=8080
EXPOSE 8080
CMD ["ss-retro-web"]
