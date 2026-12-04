# Python/Rust ordered deduplication — controlled comparison (2026-12-04)

## Question

Does porting a hot function to Rust still provide a measurable end-to-end benefit after improving the algorithm in its original language? This is a public synthetic calibration experiment, not a blinded evaluation of agent effectiveness or a benchmark of EntropIA.

## Workload and environment

32 calls on lists of 4,000 synthetic strings, with 2,003 distinct values per call; output retains first-appearance order. Windows 10 x64 build 19045, Python 3.13.0 (conda-forge), fast-anything 1.5.1, Rust/Cargo 1.94.1 (operator reported earlier). Gentle Shell implemented the Rust variants in the generated PyO3 crate. Common runner: factorial-benchmark.py at ba8541f0080b795cbee4fd2d5e406a2f3ae6670e. PYTHONHASHSEED=42; 12 balanced rounds, six process launches per round (A1/A2/B/C1/C2/D), 72 timed observations after warm-up. Process startup, input generation, bindings and output included. Operator supplied the console and JSON results; the authoring agent did not independently run the Windows experiment.

| Variant | Implementation | Expected complexity |
|---|---|---|
| A | Python list membership | Quadratic |
| B | Rust Vec membership, moved strings via PyO3 | Quadratic |
| C | Python set membership plus ordered output list | Linear expected |
| D | Rust HashSet of borrowed str, keep mask, moved strings via PyO3 | Linear expected |

Complexities assume comparable string lengths and ordinary hashing conditions. Implementation details beyond algorithm/language also differ, so this is a comparison of concrete implementations, not a pure causal decomposition.

## Upstream validation and initial benchmarks

Scan identified workload.ordered_unique as 95.9% total, 95.3% self time in the profiled run; 32 calls. Capture: 26 visible and six reserved. Both Rust implementations passed 318/318 checks (26 recorded, six held-out, 86 edge, 200 derived). Initial B: 58.8 vs 10.6 ms per call, 2.04 s vs 466 ms whole program, reported 4.3x whole-program speedup. Initial D: 69.5 ms vs 519.4 microseconds per call, 2.31 s vs 166 ms whole program, reported 14x. These were separate sessions, not the final direct comparison. Independent preliminary C: 2005.923 vs 127.840 ms, 15.69x.

## Invalid first factorial run

The first combined run had identical B and D extension SHA-256 values (5494caa0c7c258c16d793d176db7bdee4e283e73782527bacb80c819542ab386). Exclude its Rust comparisons. Exact cause is unconfirmed; shared build artifacts/copying were hypotheses, not established upstream bugs. The runner was updated to reject identical binaries and check the actual loaded extension path. Rebuilt B and D independently in fresh projects; second run passed those checks.

## Corrected factorial results

| Variant | Median ms | Speedup vs A | Timed samples |
|---|---:|---:|---:|
| A | 1980.461350 | 1.000000 | 24 |
| B | 453.645050 | 4.365663 | 12 |
| C | 125.303050 | 15.805372 | 24 |
| D | 136.011500 | 14.560985 | 12 |

Max A/A difference 117.050300 ms; max C/C difference 28.799200 ms. Paired median gains (positive favors second variant): A to B 1520.667050 ms; A to C 1843.650275 ms; B to D 318.378550 ms; C to D -13.275875 ms. D is 3.3353x faster than B by median ratio. C median is 7.87% lower than D; C round-average is lower in 10/12 rounds. C/D is inconclusive under the predefined C/C noise heuristic (no D/D control; not a statistical significance test).

All variants passed 98 independent ordinary input/output/order checks. Isolated Python surrogate test: A and C pass; B and D raise UnicodeEncodeError. Thus the Rust ports are not semantically equivalent over all Python str inputs despite passing upstream verification. Preserve originals or explicitly constrain/validate input domain before using such a port.

### Timings by round (milliseconds, rounded to 3 decimals)

| Round | A1 | A2 | B | C1 | C2 | D |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 2030.880 | 2086.319 | 454.192 | 134.320 | 125.972 | 137.654 |
| 2 | 2020.231 | 2016.498 | 449.913 | 118.012 | 121.599 | 136.131 |
| 3 | 1980.121 | 1951.195 | 482.566 | 130.313 | 138.601 | 147.021 |
| 4 | 1995.567 | 2042.209 | 461.865 | 126.626 | 120.872 | 137.737 |
| 5 | 1980.970 | 1952.022 | 454.298 | 127.893 | 126.254 | 135.892 |
| 6 | 2051.827 | 2008.259 | 445.602 | 125.139 | 122.037 | 142.238 |
| 7 | 1919.473 | 1947.633 | 454.200 | 120.417 | 118.155 | 135.284 |
| 8 | 1933.013 | 1939.879 | 452.419 | 145.832 | 120.338 | 130.109 |
| 9 | 1945.880 | 1950.500 | 445.932 | 125.467 | 121.174 | 128.069 |
| 10 | 1931.226 | 1980.801 | 453.098 | 120.751 | 117.051 | 134.747 |
| 11 | 1940.060 | 2025.720 | 447.057 | 134.780 | 135.243 | 179.677 |
| 12 | 1962.445 | 2079.495 | 491.834 | 151.243 | 122.444 | 131.190 |

### Provenance (SHA-256)

- app.py all variants: 931989162786625578f01e627e3f76f847cad4838d58e5984206ef3650713327
- A workload.py: 2f82f21dad447d1415d1f97284ee4df55d02345ee6a40eb8286ca364e8d85727
- C workload.py: 9c33fd246943d18d9996e097c797f4d271c3fcf0f02d9ea3420e7f4afb807162
- B and D workload.py (same shim): 10544abfd6919d98937ad4c9adee4b06d76f0a97b9c52bb80b24e0b3f7735534
- B extension: 37584d7de369414636111f4f177dedff2e6d53198bf2c42a2f4e99c190185248
- D extension: 73b9685af802aaca1e875faa9b3ebf78bd44b4f15509a82621b2730a072ec589

## Decision and limitations

Prefer C for this workload: 15.81x speedup over A, no demonstrated additional benefit from D, fewer integration requirements, and no observed surrogate regression. Do not infer that Python is universally faster than Rust or that conversion overhead specifically caused the observed gap; no separate bridge timing was measured here. No peak memory or CPU isolation measurements, only one host and workload size, fixed Python hash seed, no independent blind agent trials. Differing binary hashes establish distinct artifacts, not proof of all build inputs; future experiments should retain source/lockfile/toolchain hashes and build logs. Preserve the invalid run as an audit trail. Next evaluate the skill itself using unseen baseline-only fixtures and matched agents, not these publicly documented solutions.
