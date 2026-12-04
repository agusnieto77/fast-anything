# Windows calibration pilot — 2026-12-03 (local time)

Status: native calibration completed on one Windows host. These are operator-supplied console logs and JSON outputs, not independently observed runs by the authoring agent. This is not an evaluation of agent efficacy or EntropIA performance.

## Environment and provenance

- Source branch feat/fast-tauri-skill; expected branch tip at time of experiment a23367a1150b0fe738c9456b23e714e09db02405; local commit not explicitly printed.
- Windows x64, 12 logical processors reported by Node and WebView, viewport 1391×957.
- Rust/Cargo 1.94.1, Node 24.22.0, SQLite 3.53.4, Tauri 2.13.0, Wry 0.58.2, WebView2 user agent Edge/Chromium 158.
- Four Rust unit tests passed; native release compilation and launch succeeded (reported compile time 4m01s). Dependency lockfile generated locally; exact lockfile hash and hardware/power profile not provided.
- Native IPC/Rust JSON timestamp 2026-12-04T02:56:57.264Z; DOM JSON timestamp 2026-12-04T02:57:24.625Z.
- Six balanced A/A/B rounds; 12 baseline and 6 candidate timed observations per case. Headless pilot also includes two warm-up/equality executions per case (80 total executions across four cases; first execution per case sets reference). Native harness validates checksums or rendered records. No sensitive sources used.
- Report below preserves measurements rounded to 0.1 ms for native journey times and integer microseconds for Rust kernel. Original full precision remains with operator.

## Consolidated results

| Scenario | A median ms | B median ms | A/B | Max A/A difference ms | Median paired gain ms | Verdict |
|---|---:|---:|---:|---:|---:|---|
| Ordered deduplication | 591.482 | 1.465 | 403.88 | 107.238 | 595.916 | Faster |
| SQLite lookup | 120.931 | 8.926 | 13.55 | 14.472 | 111.676 | Faster |
| Event loop elapsed | 70.696 | 75.559 | 0.94 | 440.846 | -0.115 | Inconclusive |
| Identical wait control | 31.099 | 31.410 | 0.99 | 6.310 | -0.355 | Inconclusive |
| IPC sequential vs batch | 187.450 | 2.000 | 93.72 | 16.900 | 187.400 | Faster |
| Rust clone vs borrow (journey) | 13.550 | 3.500 | 3.87 | 9.600 | 10.300 | Faster, close to noise threshold |
| Rust clone vs borrow (kernel) | 11.280 | 1.209 | 9.33 | 9.021 | 10.140 | Faster by same heuristic |
| Initial DOM population | 129.550 | 14.900 | 8.69 | 54.100 | 125.075 | Faster |

Kernel paired gain calculated from integer microseconds, not a separately reported harness verdict. The A/A max vs paired median rule is a heuristic, not statistical significance.

## Native round data

Order in table is A1, A2, B, not the actual execution sequence (see lab.js for balanced orders).

| Round | IPC A1 ms | IPC A2 ms | IPC B ms | Rust A1 ms | Rust A2 ms | Rust B ms | Kernel A1 µs | Kernel A2 µs | Kernel B µs |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 182.5 | 180.6 | 1.9 | 12.5 | 12.6 | 3.6 | 10624 | 10506 | 1267 |
| 2 | 180.7 | 195.4 | 1.6 | 15.7 | 15.3 | 3.7 | 13002 | 12876 | 1278 |
| 3 | 181.6 | 198.5 | 1.7 | 13.3 | 22.9 | 3.4 | 11012 | 20033 | 1148 |
| 4 | 200.6 | 185.7 | 3.3 | 12.7 | 14.8 | 3.7 | 10182 | 12495 | 1465 |
| 5 | 212.3 | 207.4 | 2.9 | 13.8 | 14.1 | 3.4 | 11567 | 11548 | 1151 |
| 6 | 179.1 | 189.2 | 2.1 | 12.9 | 13.2 | 3.3 | 10303 | 10951 | 1122 |

IPC A uses 128 sequential calls; B uses one batch. This is not a universal estimate of IPC overhead; compare realistic payload sizes and bounded concurrent calls, errors, ordering, cancellation and peak resources before recommending batching.

| Round | DOM A1 ms | DOM A2 ms | DOM B ms | Preparation/layout A1 ms | Preparation/layout A2 ms | Preparation/layout B ms |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 172.8 | 127.9 | 17.1 | 145.2 | 97.1 | 6.4 |
| 2 | 125.4 | 179.5 | 13.1 | 88.9 | 143.0 | 10.1 |
| 3 | 153.2 | 124.9 | 11.2 | 126.0 | 97.2 | 6.6 |
| 4 | 108.0 | 144.0 | 16.7 | 81.2 | 114.9 | 6.8 |
| 5 | 156.7 | 122.3 | 17.2 | 126.7 | 96.8 | 1.3 |
| 6 | 121.5 | 131.2 | 10.7 | 92.6 | 106.5 | 5.7 |

A rendered 10000 nodes (scroll height 240000); B rendered 100 nodes (scroll height 2400). All 10000 records accessible through pages, coverage pass. Preparation/layout medians: 101.85 vs 6.50 ms. Metric includes DOM creation, collection of row text, layout read and (for the journey) a frame opportunity; not measured paint or input latency. Pagination changes navigation. Compare fixed-height virtualized scrolling as a distinct experiment.

## Cross-platform calibration

Linux headless pilot (Node 22.16, SQLite 3.49.1): dedup 157.49x, SQLite 8.59x; negative control and event-loop elapsed inconclusive. Chromium/Linux DOM: 158.10 vs 16.65 ms, 9.50x. Windows replicates direction of these effects; environments differ, so ratios are not controlled OS or hardware comparisons.

Windows event-loop median maximum heartbeat gap: 54.46 vs 14.62 ms (Node timer proxy). One late round showed very large stalls (A2 510.24 ms, B 589.47 ms); preserve observations, do not discard them without a predefined reason. Timing inconclusive even though responsiveness proxy improved. SQLite index construction and write/storage costs excluded. Rust test compares unnecessary copies vs borrowing; no allocation profiler, peak RAM or CPU measurements.

## Interpretation and remaining gates

These are intentionally inefficient synthetic baselines and known candidate solutions. They demonstrate the measurement protocol and confirm native compatibility on one Windows host, not that fast-tauri detects bottlenecks independently or improves real applications. No original fast-anything CLI port/verification or blinded agent trial has been run. No native Linux Tauri measurement. Next: test upstream CLI on a disposable compatible workload, compare virtualization and real IPC payload/concurrency, retain lockfile and build identity, then run independent baseline-only fixtures under the three agent conditions in PROTOCOL.md. Never use this public report as a held-out answer key.
