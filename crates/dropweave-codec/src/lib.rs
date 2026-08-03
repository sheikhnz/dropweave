//! DropWeave codec library: LT fountain codes, CRC32, and QR encode/decode.
//!
//! Compiled to WebAssembly via `wasm-bindgen` for use from the Vite app.

mod crc32;
mod lt_decode;
mod lt_encode;
mod prng;
mod qr;
mod qr_decode;
mod soliton;

use js_sys::{Array, Uint32Array, Uint8Array};
use wasm_bindgen::prelude::*;

pub use crc32::crc32 as crc32_native;
pub use lt_decode::{decode_lt_blocks, decode_lt_blocks_flat, LtEncodedPacket};
pub use lt_encode::{
    encode_lt_symbol, encode_lt_symbol_flat, neighbors_for_esi, LtEncodedSymbol,
};
pub use prng::{mix_seed, Mulberry32};
pub use qr::{encode_qr_bytes, QrMatrix};
pub use qr_decode::decode_qr_rgba;
pub use soliton::{build_robust_soliton_cdf, sample_degree, sample_neighbors};

/// Computes the IEEE CRC-32 checksum of `bytes`.
#[wasm_bindgen(js_name = crc32)]
pub fn wasm_crc32(bytes: &[u8]) -> u32 {
    crc32::crc32(bytes)
}

/// Encoded LT symbol returned to JavaScript.
#[wasm_bindgen(js_name = LtEncodedSymbol)]
pub struct WasmLtEncodedSymbol {
    esi: u32,
    neighbors: Vec<u32>,
    payload: Vec<u8>,
}

#[wasm_bindgen(js_class = LtEncodedSymbol)]
impl WasmLtEncodedSymbol {
    #[wasm_bindgen(getter)]
    pub fn esi(&self) -> u32 {
        self.esi
    }

    #[wasm_bindgen(getter)]
    pub fn neighbors(&self) -> Uint32Array {
        Uint32Array::from(self.neighbors.as_slice())
    }

    #[wasm_bindgen(getter)]
    pub fn payload(&self) -> Uint8Array {
        Uint8Array::from(self.payload.as_slice())
    }
}

/// Encodes one LT symbol from a flat contiguous block buffer.
#[wasm_bindgen(js_name = encodeLtSymbol)]
pub fn wasm_encode_lt_symbol(
    blocks_flat: &[u8],
    block_size: usize,
    k: usize,
    session_id: u32,
    esi: u32,
) -> Result<WasmLtEncodedSymbol, JsError> {
    if block_size == 0 {
        return Err(JsError::new("blockSize must be greater than zero."));
    }

    if k == 0 {
        return Err(JsError::new("Cannot encode LT symbols when k is zero."));
    }

    if blocks_flat.len() != k * block_size {
        return Err(JsError::new(
            "blocks_flat length must equal k * block_size.",
        ));
    }

    let symbol = encode_lt_symbol_flat(blocks_flat, block_size, k, session_id, esi);

    Ok(WasmLtEncodedSymbol {
        esi: symbol.esi,
        neighbors: symbol
            .neighbors
            .into_iter()
            .map(|neighbor| neighbor as u32)
            .collect(),
        payload: symbol.payload,
    })
}

/// Derives the neighbor list for an LT symbol without encoding a payload.
#[wasm_bindgen(js_name = neighborsForEsi)]
pub fn wasm_neighbors_for_esi(k: usize, session_id: u32, esi: u32) -> Result<Uint32Array, JsError> {
    if k == 0 {
        return Err(JsError::new("k must be a positive integer."));
    }

    let neighbors = neighbors_for_esi(k, session_id, esi);
    let as_u32: Vec<u32> = neighbors.into_iter().map(|n| n as u32).collect();
    Ok(Uint32Array::from(as_u32.as_slice()))
}

/// Runs belief-propagation LT decoding over packed packets.
///
/// Returns an array of `Uint8Array` source blocks, or `undefined` when unsolvable.
#[wasm_bindgen(js_name = decodeLtBlocks)]
pub fn wasm_decode_lt_blocks(
    esis: &[u32],
    payloads_flat: &[u8],
    block_size: usize,
    k: usize,
    session_id: u32,
) -> Result<JsValue, JsError> {
    if block_size == 0 {
        return Err(JsError::new("blockSize must be greater than zero."));
    }

    if payloads_flat.len() != esis.len() * block_size {
        return Err(JsError::new(
            "payloads_flat length must equal esis.len() * block_size.",
        ));
    }

    match decode_lt_blocks_flat(esis, payloads_flat, block_size, k, session_id) {
        None => Ok(JsValue::UNDEFINED),
        Some(blocks) => {
            let array = Array::new_with_length(blocks.len() as u32);

            for (index, block) in blocks.into_iter().enumerate() {
                array.set(index as u32, Uint8Array::from(block.as_slice()).into());
            }

            Ok(array.into())
        }
    }
}

/// Encoded QR matrix returned to JavaScript.
#[wasm_bindgen(js_name = QrMatrix)]
pub struct WasmQrMatrix {
    size: u32,
    version: u32,
    /// Row-major dark-module flags as 0/1 bytes.
    modules: Vec<u8>,
}

#[wasm_bindgen(js_class = QrMatrix)]
impl WasmQrMatrix {
    #[wasm_bindgen(getter)]
    pub fn size(&self) -> u32 {
        self.size
    }

    #[wasm_bindgen(getter)]
    pub fn version(&self) -> u32 {
        self.version
    }

    #[wasm_bindgen(getter)]
    pub fn modules(&self) -> Uint8Array {
        Uint8Array::from(self.modules.as_slice())
    }
}

/// Encodes raw bytes into a QR matrix using byte mode.
#[wasm_bindgen(js_name = encodeQr)]
pub fn wasm_encode_qr(
    bytes: &[u8],
    ecc: Option<String>,
    border: Option<u32>,
) -> Result<WasmQrMatrix, JsError> {
    let ecc = ecc.unwrap_or_else(|| "M".to_string());
    let border = border.unwrap_or(4);
    let matrix = encode_qr_bytes(bytes, &ecc, border).map_err(|message| JsError::new(&message))?;

    Ok(WasmQrMatrix {
        size: matrix.size,
        version: matrix.version,
        modules: matrix
            .modules
            .into_iter()
            .map(|dark| u8::from(dark))
            .collect(),
    })
}

/// Decodes the first QR code found in an RGBA8 image buffer.
///
/// Returns a `Uint8Array` payload, or `undefined` when no code is found.
#[wasm_bindgen(js_name = decodeQr)]
pub fn wasm_decode_qr(rgba: &[u8], width: u32, height: u32) -> JsValue {
    match decode_qr_rgba(rgba, width, height) {
        Some(payload) => Uint8Array::from(payload.as_slice()).into(),
        None => JsValue::UNDEFINED,
    }
}
