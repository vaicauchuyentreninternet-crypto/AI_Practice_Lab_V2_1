FROM rust:1-bookworm AS build
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
COPY domain domain
COPY src src
COPY schemas schemas
RUN cargo build --release --locked
FROM debian:bookworm-slim
WORKDIR /app
COPY --from=build /app/target/release/practice-lab /usr/local/bin/practice-lab
COPY site site
USER 65534
ENTRYPOINT ["practice-lab"]
