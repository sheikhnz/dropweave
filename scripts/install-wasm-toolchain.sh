#!/usr/bin/env bash
set -euo pipefail

# Install Rust + wasm-pack for DropWeave's crates/dropweave-codec build.
# Safe to re-run: skips steps that are already present.
export PATH="${HOME}/.cargo/bin:${PATH}"

if ! command -v rustc >/dev/null 2>&1; then
  echo "Installing Rust (minimal profile)..."
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal
  # shellcheck source=/dev/null
  source "${HOME}/.cargo/env"
fi

# rust-toolchain.toml also requests this target; install it explicitly so the
# first wasm-pack build does not race rustup's auto-install.
rustup target add wasm32-unknown-unknown

if ! command -v wasm-pack >/dev/null 2>&1; then
  echo "Installing wasm-pack..."
  curl https://rustwasm.github.io/wasm-pack/installer/init.sh -sSf | sh
fi

echo "Rust: $(rustc --version)"
echo "wasm-pack: $(wasm-pack --version)"
echo "Toolchain ready. Cargo bin is at: ${HOME}/.cargo/bin"
echo "If this is a new shell, run: source \"\$HOME/.cargo/env\""
