# DropWeave

**Send files between any two devices with a screen and a camera, using nothing but light.**

DropWeave is an open source, browser-based optical file transfer system. The sender turns a file into an animated stream of QR codes; the receiver points its camera at the screen and rebuilds the file. There is no Wi-Fi, Bluetooth, NFC, USB, pairing step, account, or server involved — the only channel is the photons between one screen and one lens.

It runs entirely in the browser. Nothing is installed, and nothing leaves the device except light.

---

## Table of contents

- [Why DropWeave](#why-dropweave)
- [Features](#features)
- [How it works](#how-it-works)
- [Quick start](#quick-start)
- [Using the app](#using-the-app)
- [Scripts](#scripts)
- [Architecture](#architecture)
- [Protocol reference](#protocol-reference)
- [Development workflow](#development-workflow)
- [Contributing](#contributing)
- [Security and privacy](#security-and-privacy)
- [Limitations](#limitations)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## Why DropWeave

Moving a file between two devices is still oddly hard. AirDrop only talks to Apple devices, Bluetooth pairing is fussy, USB needs the right cable, and every "just upload it" service needs an internet connection and someone else's server.

Almost every device made in the last fifteen years has two things in common: a screen and a camera. DropWeave uses those as a universal, one-directional data link. If your device can display a QR code and the other can photograph it, they can talk — regardless of operating system, vendor, or network.

This is a deliberately constrained medium, so DropWeave is best understood as a small-payload transport: text snippets, keys, configs, small images. See [Limitations](#limitations) for honest numbers.

## Features

- **Browser only.** No app install, no extension, no runtime beyond a modern browser.
- **Fully offline.** Works in airplane mode, on an isolated network, or in an air-gapped room.
- **No pairing or discovery.** Point a camera at a screen. That is the entire handshake.
- **Cross-platform.** Any combination of desktop, laptop, phone, or tablet.
- **Loss tolerant.** LT fountain codes mean frames may arrive in any order, and dropped frames never need a specific retransmission.
- **Integrity checked.** CRC32 per frame, SHA-256 over the whole file before anything is offered for download.
- **Tunable in real time.** Adjust frame rate and chunk size while streaming to match the receiving camera.
- **Fast where it counts.** Encoding, decoding, and QR generation run in Rust compiled to WebAssembly, with sender encoding off the main thread in a Web Worker.

## How it works

The core problem with an optical link is that it is one-directional and lossy. The receiver cannot ask for a retransmission, and it will inevitably miss frames due to camera shake, focus hunting, glare, and refresh-rate mismatch. A naive "frame 1 of 400, frame 2 of 400" scheme forces the receiver to catch every single frame, and the last few missing indices can take longer to capture than everything before them combined.

DropWeave avoids this with **Luby Transform (LT) fountain codes**.

1. **Split.** The sender reads the file into memory and splits it into fixed-size _source blocks_ (128 bytes by default), zero-padding the final block.
2. **Encode.** For each _encoding symbol identifier_ (ESI), the encoder picks a random degree from a robust soliton distribution, selects that many source blocks, and XORs them together into a single symbol. The sender pre-generates twice as many symbols as there are source blocks.
3. **Frame.** Each symbol is wrapped in a binary frame carrying a session id, the source block count, the ESI, and a CRC32, then rendered as a QR code.
4. **Beacon.** A metadata frame — filename, file size, and SHA-256 digest — opens the stream and is re-inserted roughly two dozen times per full pass. A transfer cannot complete without it, so it is repeated often enough that a receiver joining midway picks it up quickly.
5. **Display.** The frames cycle on screen at 8 FPS by default.
6. **Scan.** The receiver samples camera frames, decodes any QR it sees, validates the CRC32, and stores unique symbols keyed by ESI.
7. **Solve.** Once it holds at least as many unique symbols as there are source blocks, it runs belief propagation: repeatedly find a symbol with exactly one unresolved neighbor, recover that block, XOR it out of every other symbol, and repeat.
8. **Verify.** The recovered blocks are joined, trimmed to the declared file size, and hashed. The file is offered for download only if the SHA-256 matches the sender's.

The key trick is that neighbor selection is **deterministic from `(sessionId, esi)`**. Both sides derive the same seed with the same mixing function and the same mulberry32 PRNG, so a symbol never has to carry a list of which blocks it combines. That would otherwise cost far more bytes than the payload itself.

The practical result: _which_ frames you catch does not matter, only _how many_. Any sufficiently large subset reconstructs the file.

## Quick start

### Prerequisites

| Requirement                  | Notes                                                                                                                                          |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Node.js 20.19+ or 22.12+** | Required by Vite 8.                                                                                                                            |
| **pnpm 10.32.1**             | Pinned via `packageManager`. Run `corepack enable` to have it managed for you.                                                                 |
| **Rust (stable)**            | `rust-toolchain.toml` pins the channel and adds the `wasm32-unknown-unknown` target automatically.                                             |
| **wasm-pack**                | Builds the Rust codec. Install with `cargo install wasm-pack` or follow the [official guide](https://rustwasm.github.io/wasm-pack/installer/). |

The Rust toolchain is **not** optional. The app will not start without it, because the fountain codec, CRC32, and both QR encode and decode paths live in the WebAssembly module.

### Install and run

```bash
git clone https://github.com/sheikhnz/dropweave.git
cd dropweave
pnpm install
pnpm dev
```

`pnpm dev` runs `pnpm wasm:build` first via a `predev` hook, so the WASM module is compiled before Vite starts. The same applies to `pnpm build` and `pnpm test`. The first Rust build takes a minute or two; later builds are incremental.

### A note on HTTPS

The dev server runs over **HTTPS with a self-signed certificate** (`@vitejs/plugin-basic-ssl`) and binds to all interfaces (`host: true`). Both are deliberate: `getUserMedia` only works in a secure context, so the receiver cannot open the camera over plain HTTP from another device.

To test with a real phone, open the network URL Vite prints (something like `https://192.168.1.42:5173`) on the phone and accept the certificate warning. This is expected for a self-signed certificate on your own LAN.

## Using the app

The app has four routes:

| Route      | Purpose                                                    |
| ---------- | ---------------------------------------------------------- |
| `/`        | Landing page with links to send and receive.               |
| `/send`    | Drop a file, then display the animated QR stream.          |
| `/receive` | Open the camera and scan a stream.                         |
| `/design`  | Component and design-token gallery used while building UI. |

To move a file:

1. Open `/send` on the sending device and drop in a file. Playback starts as soon as the first QR frame is ready; the rest of the stream keeps encoding in the background.
2. Open `/receive` on the receiving device and grant camera access.
3. Fill the viewfinder with the QR code and hold steady. Progress updates as unique symbols arrive.
4. When the checksum verifies, download the file.

If reception stalls, lower the **Speed** slider so the camera has longer per frame, or reduce **Chunk size** so each QR holds less data and uses a lower, easier-to-read QR version.

## Scripts

| Command             | What it does                                                            |
| ------------------- | ----------------------------------------------------------------------- |
| `pnpm dev`          | Build WASM, then start the Vite dev server over HTTPS.                  |
| `pnpm build`        | Build WASM, type-check with `tsc -b`, then produce a production bundle. |
| `pnpm preview`      | Serve the production build locally.                                     |
| `pnpm test`         | Build WASM, then run the Vitest suite once.                             |
| `pnpm test:watch`   | Run Vitest in watch mode.                                               |
| `pnpm lint`         | Run oxlint.                                                             |
| `pnpm lint:fix`     | Run oxlint with autofix.                                                |
| `pnpm format`       | Format the repo with Prettier.                                          |
| `pnpm format:check` | Verify formatting without writing.                                      |
| `pnpm wasm:build`   | Compile `crates/dropweave-codec` to `src/wasm/dropweave-codec`.         |
| `pnpm pr-preflight` | Format and autofix lint. Run before opening a pull request.             |

## Architecture

DropWeave is a Vite single-page React app with a Rust core. Anything numerically heavy or called in a tight loop lives in Rust and is compiled to WebAssembly; React handles UI, device access, and orchestration.

### Repository layout

```
crates/dropweave-codec/     Rust codec compiled to WebAssembly
  src/lib.rs                wasm-bindgen surface exposed to JavaScript
  src/lt_encode.rs          LT symbol generation
  src/lt_decode.rs          Belief-propagation decoder
  src/soliton.rs            Robust soliton degree distribution
  src/prng.rs               Seed mixing and mulberry32
  src/qr.rs                 QR generation (qrcode crate)
  src/qr_decode.rs          QR detection and decoding (quircs)
  src/crc32.rs              IEEE CRC-32

src/
  components/
    ui/                     Design-system primitives (Radix + Tailwind + CVA)
    sender/                 File dropzone and QR stream canvas
    receiver/               Camera viewfinder
    design-system/          Gallery rendered at /design
  hooks/                    useQrPlayback, useQrScan, useTheme, useToast
  lib/
    fountain/               LT encode/decode, soliton, PRNG, block splitting
    qr/                     QR encode/decode wrappers and worker client
    transfer/               Frame codec, metadata codec, CRC32, hashing, constants
    wasm/codec.ts           Single entry point for the WASM bindings
  pages/                    Home, Sender, Receiver, DesignSystem
  providers/                Theme and toast context providers
  workers/qrEncode.worker.ts  Off-main-thread frame encoding
  styles/tokens.css         Design tokens
```

`src/wasm/dropweave-codec/` is **generated output** and is gitignored. Never edit or commit it; it is rebuilt from the Rust crate on every `dev`, `build`, and `test`.

Imports use the `@/` alias for `src/`, configured in both `tsconfig.app.json` and `vite.config.ts`.

### Sender data flow

```
File → ArrayBuffer → Web Worker
                       ├─ SHA-256 (Web Crypto)
                       ├─ splitSourceBlocks       → k source blocks
                       ├─ packMetadata            → metadata frame
                       ├─ encodeLtSymbol (WASM)   → 2k LT symbols
                       ├─ packFrame               → header + payload + CRC32
                       └─ encodeQrBytes (WASM)    → QR matrices
                                                      ↓
                              QrStreamCanvas renders frames at N FPS
```

Encoding runs in a shared Web Worker so a large file never blocks the UI thread. Matrices stream back to the page one at a time as they are produced, and an `AbortController` cancels in-flight work when the file or chunk size changes. The chunk-size slider is debounced by 250 ms so dragging it does not queue a re-encode per pixel.

### Receiver data flow

```
Camera (getUserMedia)
  → requestAnimationFrame sampling loop
  → downscale to 720px longest edge, draw to canvas, getImageData
  → decodeQr (WASM, quircs)
  → unpackFrame  ── CRC32 fails? discard silently
  → FountainStore (dedupes by ESI, resets on session id change)
  → once unique symbols ≥ k: decodeLtBlocks (WASM belief propagation)
  → joinSourceBlocks, trim to declared file size
  → SHA-256 compare against metadata
  → download
```

Decode runs on the main thread inside the animation-frame loop. The expensive reconstruct-and-hash step is debounced by 40 ms and guarded against overlapping runs, so a burst of new symbols triggers one solve rather than many.

### Why Rust and WebAssembly

The receiver attempts a full QR decode on every animation frame — up to 60 times per second on a downscaled camera image — while the sender may generate hundreds of QR matrices for a single file. Both are exactly the kind of tight byte-level loops where WebAssembly meaningfully outperforms JavaScript.

The boundary is intentionally narrow. `src/lib/wasm/codec.ts` is the only module that imports the generated bindings, and the TypeScript wrappers in `src/lib/fountain/` and `src/lib/qr/` handle buffer flattening, validation, and memory cleanup so the rest of the app sees ordinary typed-array APIs.

## Protocol reference

### Frame layout

Every QR code carries one frame, big-endian throughout:

```
┌──────────────┬────────────────────┬──────────┬────────────────┬─────────┬──────────┐
│ sessionId    │ sourceBlockCount   │ esi      │ payloadLength  │ payload │ crc32    │
│ uint32 (4B)  │ uint32 (4B)        │ u32 (4B) │ uint32 (4B)    │ N bytes │ u32 (4B) │
└──────────────┴────────────────────┴──────────┴────────────────┴─────────┴──────────┘
       └──────────────── 16-byte header ────────────────┘
       └──────────── CRC32 covers header + payload ───────────┘
```

An `esi` of `0xFFFFFFFF` (`META_ESI`) marks a metadata frame rather than an LT symbol. Any other value is the encoding symbol identifier used to derive that symbol's neighbors.

`sessionId` is a random `uint32` generated per transfer. The receiver resets its store when it sees a different one, so pointing the camera at a new stream cleanly starts over.

### Metadata payload

```
┌─────────────┬─────────────┬──────────────┬───────────────────┐
│ fileSize    │ sha256      │ nameLength   │ fileName (UTF-8)  │
│ uint32 (4B) │ 32 bytes    │ uint16 (2B)  │ nameLength bytes  │
└─────────────┴─────────────┴──────────────┴───────────────────┘
```

Metadata payloads are zero-padded up to the chunk size so they produce the same QR version as data frames. Without this the display would visibly "zoom" between frame types, forcing the camera to refocus. Unusually long filenames may exceed the chunk size and are left unpadded rather than failing the transfer.

### Tunable constants

Defined in `src/lib/transfer/constants.ts`:

| Constant                          | Value           | Meaning                                   |
| --------------------------------- | --------------- | ----------------------------------------- |
| `CHUNK_SIZE`                      | 128 B           | Default source block and payload size.    |
| `CHUNK_SIZE_MIN` / `MAX` / `STEP` | 64 / 256 / 32 B | Slider bounds on the sender.              |
| `DISPLAY_FPS`                     | 8               | Default frame rate.                       |
| `DISPLAY_FPS_MIN` / `MAX`         | 4 / 20          | Slider bounds.                            |
| `FOUNTAIN_OVERHEAD`               | 2               | Symbols generated per source block.       |
| `SOLITON_C`                       | 0.1             | Robust soliton constant `c`.              |
| `SOLITON_DELTA`                   | 0.05            | Allowable decode failure probability `δ`. |
| `META_ESI`                        | `0xFFFFFFFF`    | Reserved ESI marking metadata frames.     |

## Development workflow

1. **Branch** from `main` with a descriptive name, for example `fix/receiver-session-reset` or `feat/adaptive-frame-rate`.
2. **Develop** with `pnpm dev`. Vite hot-reloads TypeScript and CSS instantly. Rust changes require a rebuild — restart the dev server or run `pnpm wasm:build` in a second terminal.
3. **Test** with `pnpm test` (or `pnpm test:watch`). Vitest runs in a Node environment and picks up `src/**/*.test.ts`.
4. **Preflight** with `pnpm pr-preflight`, which formats and autofixes lint.
5. **Verify** with `pnpm build` to confirm the full type-check and production bundle succeed.
6. **Open a pull request** describing what changed and how you verified it optically, if the change touches the transfer path.

### Changing the Rust codec

When adding or modifying a function exposed to JavaScript:

1. Implement it in the relevant module under `crates/dropweave-codec/src/`.
2. Add a `#[wasm_bindgen(js_name = camelCaseName)]` wrapper in `lib.rs` that validates its inputs and returns a `JsError` on invalid arguments.
3. Re-export it from `src/lib/wasm/codec.ts`.
4. Add a typed TypeScript wrapper in `src/lib/fountain/` or `src/lib/qr/` that handles flattening, validation, and calling `.free()` on any returned wasm-bindgen struct.
5. Run `pnpm wasm:build` and restart the dev server.

Returned wasm-bindgen structs own memory on the WebAssembly heap. Always `.free()` them in a `finally` block, as `encodeLtSymbol` does — forgetting this leaks memory steadily across a long stream.

### Testing the optical path

Automated tests cover the codecs in isolation: `ltRoundTrip.test.ts` verifies encode-then-decode across the fountain, `frameCodec.test.ts` covers framing and CRC rejection, and `decodeQr.test.ts` covers QR decoding. They do not and cannot cover the camera.

For anything touching the transfer path, test manually with two real devices — a laptop display and a phone camera is the canonical pair. Please note in your pull request which devices and conditions you tried, and mention regressions in awkward conditions such as dim light, glare, or an off-angle camera.

## Contributing

Contributions are genuinely welcome, whether that is a bug report, a documentation fix, a device compatibility note, or a new feature. If you are unsure whether an idea fits, open an issue and ask first — that is always cheaper than building the wrong thing.

### Good first contributions

- Report device and browser combinations that work or fail, with details.
- Improve error messages and empty states.
- Add tests around the codecs, especially edge cases like empty files or single-block transfers.
- Improve accessibility: keyboard navigation, focus states, screen-reader labels.
- Tune the soliton parameters or overhead factor and report measured results.

### Code style

The tooling enforces most of this, so run `pnpm pr-preflight` and let it do the work.

- **Prettier** with no semicolons and single quotes.
- **oxlint** with the React, TypeScript, and oxc plugins. The rules of hooks are enforced as errors.
- **TypeScript is strict**, including `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, and `erasableSyntaxOnly`. Use `import type` for type-only imports.

Conventions the existing code follows, which are worth matching:

- Prefer arrow-function components and named exports.
- Hoist user-facing strings into `SCREAMING_SNAKE_CASE` constants at the top of the module.
- Import with the `@/` alias rather than long relative paths.
- Document exported functions with a short JSDoc block explaining intent or a non-obvious constraint, not a restatement of the signature.
- Return `null` for expected failures such as a malformed frame; throw only for programmer error such as invalid arguments.
- Use the `@/lib/transfer/constants` module for tunable values instead of inlining magic numbers.

### Commit messages

Write a clear summary line in the imperative mood, followed by a sentence or two on the why if the change is not self-evident:

```
Add adaptive frame rate based on decode success ratio

Slow the stream automatically when the receiver reports repeated misses,
so users do not have to find the right speed by hand.
```

### Pull request checklist

- [ ] `pnpm pr-preflight` has been run.
- [ ] `pnpm test` passes.
- [ ] `pnpm build` succeeds.
- [ ] Transfer-path changes were verified on two physical devices, with the devices named in the description.
- [ ] Generated output under `src/wasm/` is not committed.
- [ ] Protocol changes are reflected in the [Protocol reference](#protocol-reference) above.

### A note on protocol changes

The frame layout is a wire format shared by two independently running devices. There is no version negotiation today, so a sender and receiver on different layouts will fail in confusing ways rather than degrading gracefully. Treat any change to the header, the metadata payload, or the neighbor-derivation function as a breaking change, call it out explicitly in your pull request, and update both sides together.

## Security and privacy

**What DropWeave gives you.** No data touches a network. There is no server, no telemetry, and no account. The file never leaves the two devices, and the receiver verifies a SHA-256 digest before offering anything for download, so silent corruption is caught.

**What it does not give you.** QR frames are **not encrypted**. Anything a camera can see, it can decode — including a camera that is not yours. Do not use DropWeave to transfer secrets in a room you do not control, in view of a security camera, or over a screen share.

Integrity is layered: CRC32 catches per-frame corruption from a bad read, and SHA-256 catches errors in the assembled file. Neither is a defense against a deliberate attacker, since both digests travel in the same unauthenticated stream that carries the data.

Found a security issue? Please open an issue on the [issue tracker](https://github.com/sheikhnz/dropweave/issues). Given that the threat model is fundamentally "anyone who can see the screen," there is nothing here that warrants a private disclosure process.

## Limitations

Optical transfer is a genuinely narrow pipe, and it is better to be upfront about it.

- **Throughput is roughly 1 KB/s** at the defaults: 128 bytes per frame at 8 frames per second, before fountain overhead. A 100 KB file realistically takes several minutes of steady scanning.
- **There is no hard file-size cap**, but browser memory and optical throughput are the practical limits. The sender starts showing QR frames as soon as the first ones are encoded; very large files still need the full fountain pool (and the original bytes) in RAM. Compress first when you can.
- **Transfer is one-directional.** There is no back-channel, so the sender never learns what the receiver has.
- **The whole file is held in memory** on both devices. There is no streaming to disk.
- **Camera quality dominates.** An older phone with a slow, hunting autofocus will underperform badly compared to a recent one, regardless of the settings you choose.
- **Screen refresh and camera exposure can interfere**, producing partially captured frames. This is why fountain coding matters: those frames are simply discarded.

## Troubleshooting

**`pnpm dev` fails during the WASM build.** Confirm the Rust toolchain and `wasm-pack` are installed and on your `PATH`. The `wasm:build` script prepends `$HOME/.cargo/bin`, which covers a standard rustup install but not every setup. Verify with `wasm-pack --version`.

**The camera does not open on my phone.** The page must be served over HTTPS. Use the network URL Vite prints and accept the self-signed certificate warning. On iOS, Safari also requires the permission prompt to be triggered by the page being visible and in the foreground.

**Frames scan but the transfer never completes.** You are likely missing the metadata beacon, or collecting duplicate ESIs rather than new ones. Lower the frame rate so the camera resolves each frame reliably, and keep the QR filling the viewfinder.

**The checksum fails after reconstruction.** This should be rare, because CRC32 filters corrupted frames before they enter the store. If you can reproduce it, please open an issue with the file size, chunk size, frame rate, and both devices involved — that is a real bug worth chasing.

**Nothing decodes at all.** Check for glare and reflections on the sending screen, raise its brightness, and avoid a steep viewing angle. Very high sender resolution combined with a low-resolution camera can push the QR modules below what the camera can resolve; a smaller chunk size produces a lower QR version with larger modules.

## License

DropWeave is released under the **MIT License**, matching the `dropweave-codec` crate. You are free to use, modify, and distribute it, including commercially, provided the copyright notice and permission notice are preserved. See [LICENSE](LICENSE) for the full text.

By contributing, you agree that your contributions will be licensed under the same terms.

---

DropWeave aims to become the simplest way to move a file between two devices using nothing but light. If that appeals to you, we would love your help.
