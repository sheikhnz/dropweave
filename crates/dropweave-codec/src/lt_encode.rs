//! Luby Transform symbol encoding.

use std::cell::RefCell;

use crate::prng::{mix_seed, Mulberry32};
use crate::soliton::{build_robust_soliton_cdf, sample_degree, sample_neighbors};

/// One encoded LT symbol.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LtEncodedSymbol {
    pub esi: u32,
    pub neighbors: Vec<usize>,
    pub payload: Vec<u8>,
}

thread_local! {
    /// Last robust-soliton CDF, keyed by `k`. WASM is single-threaded, so this
    /// avoids rebuilding an O(k) table on every ESI during a large encode.
    static SOLITON_CDF_CACHE: RefCell<Option<(usize, Vec<f64>)>> = const { RefCell::new(None) };
}

/// Runs `f` with the robust soliton CDF for `k`, rebuilding only when `k` changes.
fn with_soliton_cdf<R>(k: usize, f: impl FnOnce(&[f64]) -> R) -> R {
    SOLITON_CDF_CACHE.with(|cache| {
        let mut cache = cache.borrow_mut();
        let needs_rebuild = match cache.as_ref() {
            Some((cached_k, _)) => *cached_k != k,
            None => true,
        };

        if needs_rebuild {
            *cache = Some((k, build_robust_soliton_cdf(k)));
        }

        f(&cache.as_ref().expect("soliton CDF cache populated").1)
    })
}

/// XORs selected source blocks into a new payload buffer.
fn xor_blocks(blocks: &[&[u8]], neighbors: &[usize], block_size: usize) -> Vec<u8> {
    let mut payload = vec![0u8; block_size];

    for &neighbor in neighbors {
        let block = blocks
            .get(neighbor)
            .unwrap_or_else(|| panic!("Invalid source block for LT encode."));

        assert_eq!(
            block.len(),
            block_size,
            "Invalid source block for LT encode."
        );

        for (index, byte) in block.iter().enumerate() {
            payload[index] ^= byte;
        }
    }

    payload
}

/// Samples neighbors for `(session_id, esi)` using the cached soliton CDF.
fn sample_symbol_neighbors(k: usize, session_id: u32, esi: u32) -> Vec<usize> {
    let mut rng = Mulberry32::new(mix_seed(session_id, esi));

    with_soliton_cdf(k, |cdf| {
        let degree = sample_degree(cdf, &mut rng);
        sample_neighbors(k, degree, &mut rng)
    })
}

/// Encodes one LT symbol for `esi` from the given source blocks.
///
/// Neighbor selection is deterministic from `(session_id, esi)` so decoders can
/// recover the same edges without shipping an explicit adjacency list.
pub fn encode_lt_symbol(
    blocks: &[&[u8]],
    session_id: u32,
    esi: u32,
    block_size: usize,
) -> LtEncodedSymbol {
    let k = blocks.len();
    assert!(k >= 1, "Cannot encode LT symbols when k is zero.");

    let neighbors = sample_symbol_neighbors(k, session_id, esi);
    let payload = xor_blocks(blocks, &neighbors, block_size);

    LtEncodedSymbol {
        esi,
        neighbors,
        payload,
    }
}

/// Derives the neighbor list for an LT symbol without encoding a payload.
pub fn neighbors_for_esi(k: usize, session_id: u32, esi: u32) -> Vec<usize> {
    assert!(k >= 1, "k must be a positive integer.");

    sample_symbol_neighbors(k, session_id, esi)
}

/// Encodes one LT symbol from a flat contiguous block buffer (`k * block_size`).
pub fn encode_lt_symbol_flat(
    blocks_flat: &[u8],
    block_size: usize,
    k: usize,
    session_id: u32,
    esi: u32,
) -> LtEncodedSymbol {
    assert!(k >= 1, "Cannot encode LT symbols when k is zero.");
    assert_eq!(
        blocks_flat.len(),
        k * block_size,
        "blocks_flat length must equal k * block_size"
    );

    let blocks: Vec<&[u8]> = (0..k)
        .map(|index| {
            let start = index * block_size;
            &blocks_flat[start..start + block_size]
        })
        .collect();

    encode_lt_symbol(&blocks, session_id, esi, block_size)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn neighbors_match_typescript_golden() {
        let session = 0xdecafbad;
        let expected: [&[usize]; 8] = [
            &[0, 3],
            &[0, 1, 2, 3, 4, 5],
            &[1, 4],
            &[2],
            &[2, 3, 5],
            &[0],
            &[5],
            &[1, 3, 4],
        ];

        for (esi, neighbors) in expected.iter().enumerate() {
            assert_eq!(
                neighbors_for_esi(6, session, esi as u32),
                neighbors.to_vec(),
                "esi {esi}"
            );
        }
    }

    #[test]
    fn cached_cdf_matches_fresh_build_across_k() {
        for k in [1usize, 6, 16, 64] {
            let fresh = build_robust_soliton_cdf(k);
            with_soliton_cdf(k, |cached| {
                assert_eq!(cached, fresh.as_slice(), "k={k}");
            });
            // Second call should hit the cache and still match.
            with_soliton_cdf(k, |cached| {
                assert_eq!(cached, fresh.as_slice(), "k={k} cached");
            });
        }
    }
}
