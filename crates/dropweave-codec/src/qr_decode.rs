//! QR code decoding via the `quircs` crate (quirc port).

use quircs::Quirc;

/// Converts an RGBA8 buffer into luma8 using BT.601 coefficients.
fn rgba_to_luma8(rgba: &[u8], width: usize, height: usize) -> Option<Vec<u8>> {
    let expected = width.checked_mul(height)?.checked_mul(4)?;

    if rgba.len() != expected {
        return None;
    }

    let mut luma = vec![0u8; width * height];

    for index in 0..(width * height) {
        let offset = index * 4;
        let r = rgba[offset] as u32;
        let g = rgba[offset + 1] as u32;
        let b = rgba[offset + 2] as u32;
        // Integer BT.601 luma approximation.
        luma[index] = ((r * 77 + g * 150 + b * 29) >> 8) as u8;
    }

    Some(luma)
}

/// Decodes the first QR code found in an RGBA image into raw payload bytes.
///
/// Returns `None` when the buffer is invalid or no QR can be decoded.
pub fn decode_qr_rgba(rgba: &[u8], width: u32, height: u32) -> Option<Vec<u8>> {
    let width = width as usize;
    let height = height as usize;
    let luma = rgba_to_luma8(rgba, width, height)?;
    let mut decoder = Quirc::default();
    let codes = decoder.identify(width, height, &luma);

    for code in codes {
        let Ok(code) = code else {
            continue;
        };

        let Ok(decoded) = code.decode() else {
            continue;
        };

        return Some(decoded.payload);
    }

    None
}

#[cfg(test)]
mod tests {
    use super::decode_qr_rgba;
    use crate::qr::encode_qr_bytes;

    fn matrix_to_rgba(modules: &[bool], size: u32, scale: u32) -> (Vec<u8>, u32) {
        let pixel_size = size * scale;
        let mut rgba = vec![255u8; (pixel_size * pixel_size * 4) as usize];

        for row in 0..size {
            for col in 0..size {
                if !modules[(row * size + col) as usize] {
                    continue;
                }

                for dy in 0..scale {
                    for dx in 0..scale {
                        let x = col * scale + dx;
                        let y = row * scale + dy;
                        let offset = ((y * pixel_size + x) * 4) as usize;
                        rgba[offset] = 0;
                        rgba[offset + 1] = 0;
                        rgba[offset + 2] = 0;
                        rgba[offset + 3] = 255;
                    }
                }
            }
        }

        (rgba, pixel_size)
    }

    #[test]
    fn round_trips_binary_payload() {
        let payload: Vec<u8> = (0u8..=255).collect();
        let matrix = encode_qr_bytes(&payload, "L", 4).expect("encode");
        let (rgba, pixel_size) = matrix_to_rgba(&matrix.modules, matrix.size, 4);
        let decoded =
            decode_qr_rgba(&rgba, pixel_size, pixel_size).expect("decode should succeed");

        assert_eq!(decoded, payload);
    }
}
