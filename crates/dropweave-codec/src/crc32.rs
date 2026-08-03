//! IEEE CRC-32 matching the TypeScript table-driven implementation.

const IEEE_POLYNOMIAL: u32 = 0xedb8_8320;

/// Builds the standard IEEE CRC-32 lookup table (polynomial 0xEDB88320).
fn create_crc32_table() -> [u32; 256] {
    let mut table = [0u32; 256];

    for (index, slot) in table.iter_mut().enumerate() {
        let mut value = index as u32;

        for _ in 0..8 {
            value = if value & 1 != 0 {
                IEEE_POLYNOMIAL ^ (value >> 1)
            } else {
                value >> 1
            };
        }

        *slot = value;
    }

    table
}

/// Computes the IEEE CRC-32 checksum of `bytes`.
pub fn crc32(bytes: &[u8]) -> u32 {
    static TABLE: std::sync::OnceLock<[u32; 256]> = std::sync::OnceLock::new();
    let table = TABLE.get_or_init(create_crc32_table);

    let mut crc = 0xffff_ffffu32;

    for &byte in bytes {
        let table_index = ((crc ^ u32::from(byte)) & 0xff) as usize;
        crc = table[table_index] ^ (crc >> 8);
    }

    crc ^ 0xffff_ffff
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn empty_buffer_matches_ieee() {
        assert_eq!(crc32(&[]), 0);
    }

    #[test]
    fn known_ascii_vector() {
        // CRC-32 of "123456789" is the classic check value 0xCBF43926
        assert_eq!(crc32(b"123456789"), 0xcbf4_3926);
    }
}
