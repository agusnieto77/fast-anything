//! Deterministic synthetic workloads; no Tauri or third-party dependencies.
use std::hint::black_box;

pub const ELEMENTS: usize = 1 << 20;
pub const PASSES: usize = 8;
pub const MAX_BATCH: usize = 4096;

pub fn checksum(id: u32) -> u32 {
    id.wrapping_mul(1_664_525).wrapping_add(1_013_904_223)
}

pub fn checksums(ids: &[u32]) -> Result<Vec<u32>, &'static str> {
    if ids.len() > MAX_BATCH {
        return Err("batch exceeds 4096 identifiers");
    }
    Ok(ids.iter().copied().map(checksum).collect())
}

pub fn fixture() -> Vec<u32> {
    (0..ELEMENTS as u32).collect()
}

fn sum(data: &[u32]) -> u32 {
    black_box(data).iter().fold(0u32, |acc, &v| acc.wrapping_add(v))
}

/// Same operation and checksum; only the unnecessary copies differ.
/// black_box is a best-effort optimization barrier, not an allocation counter.
pub fn allocation_workload(data: &[u32], passes: usize, copy: bool) -> u32 {
    let mut result = 0u32;
    for _ in 0..passes {
        let value = if copy {
            let owned = black_box(data).to_vec();
            sum(black_box(owned.as_slice()))
        } else {
            sum(data)
        };
        result = result.wrapping_add(black_box(value));
    }
    black_box(result)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn checksum_matches_independent_constants() {
        assert_eq!(checksum(0), 1_013_904_223);
        assert_eq!(checksum(1), 1_015_568_748);
        assert_eq!(checksum(u32::MAX), 1_012_239_698);
    }

    #[test]
    fn batch_order_duplicates_and_empty() {
        assert_eq!(checksums(&[1, 0, 1]).unwrap(),
            vec![1_015_568_748, 1_013_904_223, 1_015_568_748]);
        assert_eq!(checksums(&[]).unwrap(), Vec::<u32>::new());
        assert!(checksums(&vec![0; MAX_BATCH]).is_ok());
        assert!(checksums(&vec![0; MAX_BATCH + 1]).is_err());
    }

    #[test]
    fn allocation_semantics_and_overflow() {
        for copy in [false, true] {
            assert_eq!(allocation_workload(&[], 8, copy), 0);
            assert_eq!(allocation_workload(&[1, 2, 3], 0, copy), 0);
            assert_eq!(allocation_workload(&[1, 2, 3], 8, copy), 48);
            assert_eq!(allocation_workload(&[u32::MAX, 2], 2, copy), 2);
        }
    }

    #[test]
    fn full_fixture_matches_arithmetic_oracle() {
        let data = fixture();
        let n = ELEMENTS as u64;
        let expected = (PASSES as u64 * n * (n - 1) / 2) as u32;
        assert_eq!(expected, 4_290_772_992);
        assert_eq!(allocation_workload(&data, PASSES, true), expected);
        assert_eq!(allocation_workload(&data, PASSES, false), expected);
    }
}
