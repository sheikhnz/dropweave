#!/usr/bin/env bash
set -euo pipefail

# Vercel images do not ship Rust or wasm-pack. Install them, then deps.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
bash "${ROOT}/scripts/install-wasm-toolchain.sh"
pnpm install
