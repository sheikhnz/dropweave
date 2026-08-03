//! Luby Transform belief-propagation decoding.

use crate::lt_encode::neighbors_for_esi;

/// One encoded packet presented to the decoder.
#[derive(Debug, Clone)]
pub struct LtEncodedPacket {
    pub esi: u32,
    pub payload: Vec<u8>,
}

struct DecoderCheck {
    neighbors: Vec<usize>,
    payload: Vec<u8>,
}

/// XORs `source` into `target` in place.
fn xor_into(target: &mut [u8], source: &[u8]) {
    for (left, right) in target.iter_mut().zip(source.iter()) {
        *left ^= right;
    }
}

/// Runs belief-propagation LT decoding over a set of encoded packets.
///
/// Returns the recovered source blocks, or `None` when the equations are not
/// yet solvable from the provided symbols.
pub fn decode_lt_blocks(
    packets: &[LtEncodedPacket],
    k: usize,
    session_id: u32,
    block_size: usize,
) -> Option<Vec<Vec<u8>>> {
    if k == 0 {
        return Some(Vec::new());
    }

    if packets.len() < k {
        return None;
    }

    let mut checks: Vec<DecoderCheck> = Vec::new();
    let mut seen_esi = std::collections::HashSet::new();

    for packet in packets {
        if !seen_esi.insert(packet.esi) {
            continue;
        }

        if packet.payload.len() != block_size {
            continue;
        }

        checks.push(DecoderCheck {
            neighbors: neighbors_for_esi(k, session_id, packet.esi),
            payload: packet.payload.clone(),
        });
    }

    if checks.len() < k {
        return None;
    }

    let mut recovered: Vec<Option<Vec<u8>>> = vec![None; k];
    let mut block_to_checks: Vec<Vec<usize>> = vec![Vec::new(); k];

    for (check_index, check) in checks.iter().enumerate() {
        for &neighbor in &check.neighbors {
            block_to_checks[neighbor].push(check_index);
        }
    }

    let mut ripple: Vec<usize> = Vec::new();

    for (check_index, check) in checks.iter().enumerate() {
        if check.neighbors.len() == 1 {
            ripple.push(check_index);
        }
    }

    let mut recovered_count = 0usize;

    while let Some(check_index) = ripple.pop() {
        if recovered_count >= k {
            break;
        }

        let block_index = {
            let check = &checks[check_index];
            if check.neighbors.len() != 1 {
                continue;
            }
            check.neighbors[0]
        };

        if recovered[block_index].is_some() {
            continue;
        }

        let block = checks[check_index].payload.clone();
        recovered[block_index] = Some(block.clone());
        recovered_count += 1;

        let related = block_to_checks[block_index].clone();

        for related_check_index in related {
            if related_check_index == check_index {
                continue;
            }

            let related_check = &mut checks[related_check_index];
            let Some(neighbor_position) = related_check
                .neighbors
                .iter()
                .position(|&neighbor| neighbor == block_index)
            else {
                continue;
            };

            xor_into(&mut related_check.payload, &block);
            related_check.neighbors.remove(neighbor_position);

            if related_check.neighbors.len() == 1 {
                ripple.push(related_check_index);
            }
        }
    }

    if recovered_count != k {
        return None;
    }

    Some(
        recovered
            .into_iter()
            .map(|block| block.expect("all blocks recovered"))
            .collect(),
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::lt_encode::encode_lt_symbol_flat;

    #[test]
    fn round_trips_multi_block_file() {
        const BLOCK_SIZE: usize = 128;
        const SESSION: u32 = 0xdecafbad;
        let mut bytes = vec![0u8; BLOCK_SIZE * 5 + 17];
        for (index, byte) in bytes.iter_mut().enumerate() {
            *byte = ((index * 37 + 11) & 0xff) as u8;
        }

        let k = bytes.len().div_ceil(BLOCK_SIZE);
        let mut blocks_flat = vec![0u8; k * BLOCK_SIZE];
        blocks_flat[..bytes.len()].copy_from_slice(&bytes);

        let symbol_count = (k as f64 * 2.0).ceil() as u32;
        let packets: Vec<LtEncodedPacket> = (0..symbol_count)
            .map(|esi| {
                let symbol =
                    encode_lt_symbol_flat(&blocks_flat, BLOCK_SIZE, k, SESSION, esi);
                LtEncodedPacket {
                    esi: symbol.esi,
                    payload: symbol.payload,
                }
            })
            .collect();

        let recovered = decode_lt_blocks(&packets, k, SESSION, BLOCK_SIZE)
            .expect("decode should succeed with 2x overhead");
        let mut joined = Vec::with_capacity(bytes.len());
        for block in recovered {
            joined.extend_from_slice(&block);
        }
        joined.truncate(bytes.len());
        assert_eq!(joined, bytes);
    }
}

/// Decodes from flat packed payloads (`packet_count * block_size`) and ESI list.
pub fn decode_lt_blocks_flat(
    esis: &[u32],
    payloads_flat: &[u8],
    block_size: usize,
    k: usize,
    session_id: u32,
) -> Option<Vec<Vec<u8>>> {
    assert_eq!(
        payloads_flat.len(),
        esis.len() * block_size,
        "payloads_flat length must equal esis.len() * block_size"
    );

    let packets: Vec<LtEncodedPacket> = esis
        .iter()
        .enumerate()
        .map(|(index, &esi)| {
            let start = index * block_size;
            LtEncodedPacket {
                esi,
                payload: payloads_flat[start..start + block_size].to_vec(),
            }
        })
        .collect();

    decode_lt_blocks(&packets, k, session_id, block_size)
}
