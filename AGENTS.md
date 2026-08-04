# DropWeave

DropWeave is an open source, browser-based optical file transfer system that sends files using only light.

Instead of relying on Wi-Fi, Bluetooth, NFC, USB cables, or an internet connection, DropWeave streams data as a sequence of animated QR codes on one device. Another device simply points its camera at the screen, decodes the frames, and reconstructs the original file entirely offline.

The goal is to make file sharing possible between virtually any two devices with a screen and a camera, regardless of platform or network availability.

## Key Features

- Browser only. No app installation required.
- Works completely offline.
- No pairing or device discovery.
- No Wi-Fi, Bluetooth, USB, or internet.
- Cross-platform support.
- Secure local transfer.
- Drag-and-drop file sharing.
- Mobile and desktop compatible.
- High-speed optical transmission.
- Automatic file integrity verification.

## How It Works

1. The sender selects a file.
2. The file is converted into binary data.
3. The data is encoded with Luby Transform (LT) fountain codes into a stream of QR frames.
4. The receiver scans the animated QR stream with its camera.
5. Each scanned frame contributes information toward reconstructing the original file.
6. Once any sufficient set of packets has been received, the file is rebuilt and verified.

Fountain coding lets frames arrive in any order and tolerates dropped frames without requiring retransmission of specific missing indices. This makes the protocol resilient to camera movement, poor lighting, and missed scans.

## Technology Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Web Workers
- WebAssembly (`crates/dropweave-codec` via `wasm-bindgen`) for LT fountain encode/decode, CRC32, and QR generation
- QR decoding (Rust/WASM via `quircs`) on the receiver
- Browser File APIs
- Camera APIs (getUserMedia)

### WASM codec

Heavy codecs live in Rust and compile to WebAssembly:

```bash
pnpm wasm:build
```

`pnpm dev`, `pnpm build`, and `pnpm test` run that step automatically. Requires a Rust toolchain with the `wasm32-unknown-unknown` target and [`wasm-pack`](https://rustwasm.github.io/wasm-pack/).

## Vision

DropWeave aims to become the simplest and fastest way to transfer files between devices using nothing but light.

The project prioritizes privacy, offline usability, portability, and modern browser technologies while exploring high-performance optical communication entirely on the web.
