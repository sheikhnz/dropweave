//! Deterministic PRNG helpers matching the TypeScript mulberry32 path.

/// Mixes a session id and ESI into a 32-bit seed for deterministic neighbor
/// selection on both encode and decode paths.
pub fn mix_seed(session_id: u32, esi: u32) -> u32 {
    let mut seed = session_id ^ esi.wrapping_mul(0x9e37_79b9);
    seed = (seed ^ (seed >> 16)).wrapping_mul(0x85eb_ca6b);
    seed = (seed ^ (seed >> 13)).wrapping_mul(0xc2b2_ae35);
    seed ^ (seed >> 16)
}

/// Mulberry32 PRNG that yields floats in `[0, 1)`.
pub struct Mulberry32 {
    state: u32,
}

impl Mulberry32 {
    pub fn new(seed: u32) -> Self {
        Self { state: seed }
    }

    pub fn next_f64(&mut self) -> f64 {
        self.state = self.state.wrapping_add(0x6d2b_79f5);
        let mut next = self.state;
        next = (next ^ (next >> 15)).wrapping_mul(next | 1);
        let addend = (next ^ (next >> 7)).wrapping_mul(next | 61);
        next ^= next.wrapping_add(addend);
        f64::from(next ^ (next >> 14)) / 4_294_967_296.0
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn mix_seed_matches_known_vector() {
        // Golden from the TypeScript mixSeed implementation.
        assert_eq!(mix_seed(0xdecafbad, 0), 0xb7bd_7bf7);
        assert_eq!(mix_seed(0xdecafbad, 1), 0xe785_f628);
    }

    #[test]
    fn mulberry32_matches_typescript_stream() {
        let mut rng = Mulberry32::new(mix_seed(0xdecafbad, 0));
        let expected = [
            0.7953006303869188,
            0.08728885254822671,
            0.5267677120864391,
            0.9850661400705576,
            0.5527107005473226,
        ];

        for value in expected {
            assert!((rng.next_f64() - value).abs() < 1e-12);
        }
    }

    #[test]
    fn mulberry32_is_deterministic() {
        let mut a = Mulberry32::new(0x1234_5678);
        let mut b = Mulberry32::new(0x1234_5678);
        for _ in 0..64 {
            assert_eq!(a.next_f64().to_bits(), b.next_f64().to_bits());
        }
    }
}
