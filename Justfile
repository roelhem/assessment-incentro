import? 'local.just'

set dotenv-load

currentSystem := `nix eval --impure --raw --expr 'builtins.currentSystem'`
containerTag := "ghcr.io/roelhem/assessment-incentro:latest"

_default:
    @just --list

# Install npm dependencies
[group('Dependencies')]
install:
    pnpm install

# Build the application
[group('Build')]
build: install
    unbuild

# Create build stubs for jiti compilation
[group('Build')]
stub: install
    unbuild --stub

# Run the application
[group('Run')]
run *args: stub
    node dist/main.mjs -- {{ args }} | pino-pretty

# Run the application and restart on changes
[group('Run')]
watch *args: stub
    watchexec -w ./src --no-vcs-ignore -r -- just --no-deps run {{ args }}

# Run  unit tests
[group('Test')]
test: install
    vitest run

# Locally deploy docker containers
[group('Docker')]
up:
    docker compose up -d

# Undeploy local docker containers
[group('Docker')]
down:
    docker compose down

# Build docker container
[group('Docker')]
build-container *args:
    docker buildx build --platform linux/amd64,linux/arm64 -t {{ containerTag }} {{ args }} .

# Push docker container
[group('Docker')]
push-container: build-container
    docker push {{ containerTag }}
