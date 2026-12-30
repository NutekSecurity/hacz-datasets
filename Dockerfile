# syntax=docker/dockerfile:1

# ---- Stage 1: Build release binary in Rust ----
FROM rust:1-bookworm AS builder
WORKDIR /build

# Copy Rust project
COPY rust-website/Cargo.toml ./Cargo.toml
COPY rust-website/src ./src
COPY rust-website/static ./static
COPY rust-website/tests ./tests

# Run tests and build optimized release binary
RUN cargo build --release

# ---- Stage 2: Minimal distroless non-root runtime ----
FROM gcr.io/distroless/cc-debian12:nonroot
WORKDIR /app

COPY --from=builder /build/target/release/hacz-datasets-browser /app/hacz-datasets-browser
COPY simple-website/data/datasets.json /app/data/datasets.json
COPY rust-website/sources.json /app/sources.json

ENV PORT=8080 \
    DATASETS_JSON=/app/data/datasets.json \
    SOURCES_JSON=/app/sources.json \
    RUST_LOG=hacz_datasets_browser=info,tower_http=warn

EXPOSE 8080
USER nonroot:nonroot

ENTRYPOINT ["/app/hacz-datasets-browser"]
