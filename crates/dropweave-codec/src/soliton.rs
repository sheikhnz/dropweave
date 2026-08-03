//! Robust soliton degree distribution matching the TypeScript implementation.

use crate::prng::Mulberry32;

const SOLITON_C: f64 = 0.1;
const SOLITON_DELTA: f64 = 0.05;

/// Builds the cumulative distribution for the robust soliton degree law over
/// degrees `1..k`.
pub fn build_robust_soliton_cdf(k: usize) -> Vec<f64> {
    build_robust_soliton_cdf_with_params(k, SOLITON_C, SOLITON_DELTA)
}

pub fn build_robust_soliton_cdf_with_params(k: usize, c: f64, delta: f64) -> Vec<f64> {
    assert!(k >= 1, "k must be a positive integer");

    let mut ideal = vec![0.0; k + 1];
    ideal[1] = 1.0 / k as f64;

    for degree in 2..=k {
        ideal[degree] = 1.0 / (degree as f64 * (degree as f64 - 1.0));
    }

    // Match JS: `Math.max(1, (c * Math.log(k / delta) * Math.sqrt(k)) | 0)`
    let r_raw = c * (k as f64 / delta).ln() * (k as f64).sqrt();
    let r = (r_raw as i32).max(1) as usize;

    let mut tau = vec![0.0; k + 1];
    let r_over_k = r as f64 / k as f64;

    for degree in 1..=k {
        if degree < r {
            tau[degree] = r_over_k / degree as f64;
        } else if degree == r {
            tau[degree] = r_over_k * (k as f64 / delta).ln();
        }
    }

    let mut total = 0.0;
    for degree in 1..=k {
        total += ideal[degree] + tau[degree];
    }

    let mut cdf = vec![0.0; k];
    let mut cumulative = 0.0;

    for degree in 1..=k {
        cumulative += (ideal[degree] + tau[degree]) / total;
        cdf[degree - 1] = cumulative;
    }

    if let Some(last) = cdf.last_mut() {
        *last = 1.0;
    }

    cdf
}

/// Samples a degree in `[1, k]` from a precomputed robust soliton CDF.
pub fn sample_degree(cdf: &[f64], rng: &mut Mulberry32) -> usize {
    let sample = rng.next_f64();

    for (index, &threshold) in cdf.iter().enumerate() {
        if sample <= threshold {
            return index + 1;
        }
    }

    cdf.len()
}

/// Samples `degree` distinct neighbor indices uniformly from `[0, k)`.
pub fn sample_neighbors(k: usize, degree: usize, rng: &mut Mulberry32) -> Vec<usize> {
    assert!(degree <= k, "degree cannot exceed k");

    if degree == k {
        return (0..k).collect();
    }

    let mut neighbors = Vec::with_capacity(degree);
    let mut chosen = vec![false; k];

    while neighbors.len() < degree {
        let candidate = (rng.next_f64() * k as f64).floor() as usize;

        if candidate >= k || chosen[candidate] {
            continue;
        }

        chosen[candidate] = true;
        neighbors.push(candidate);
    }

    neighbors.sort_unstable();
    neighbors
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::prng::Mulberry32;

    #[test]
    fn degrees_stay_in_range() {
        let k = 16;
        let cdf = build_robust_soliton_cdf(k);
        let mut rng = Mulberry32::new(0x1234_5678);

        for _ in 0..64 {
            let degree = sample_degree(&cdf, &mut rng);
            assert!((1..=k).contains(&degree));
        }
    }
}
