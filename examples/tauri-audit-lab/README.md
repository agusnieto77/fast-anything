# Audit lab: headless pilot

Run with Node 22.13+ (node:sqlite is experimental in Node 22):

    node examples/tauri-audit-lab/pilot.mjs > pilot-results.json

No third-party packages, network, real documents, or persistent database. The pilot is a demonstration of the measurement procedure, NOT a Tauri or agent evaluation. It exposes both implementations, so do not give it to agents as a blind benchmark.

## Pilot observed 2026-12-03

Linux x86_64 container, Node 22.16.0, SQLite 3.49.1, 5 logical CPUs reported by nproc, cgroup CPU quota 4 cores, approximately 5.8 GiB visible RAM. Six balanced A1/A2/B rounds and two initial executions per case. Timings include function completion but exclude fixture construction, index creation and correctness assertions. All 80 executions completed with equality checks against the original (the first execution establishes the reference). No independent semantic oracle or edge-case suite yet.

| Case | A median ms | B median ms | A/B | Max A/A difference ms | Median paired gain ms | Verdict |
|---|---:|---:|---:|---:|---:|---|
| Ordered deduplication | 140.384 | 0.891 | 157.489 | 3.357 | 139.524 | Faster |
| SQLite lookup | 71.587 | 8.335 | 8.589 | 12.957 | 64.144 | Faster |
| Event loop | 60.855 | 62.614 | 0.972 | 39.421 | -0.300 | Inconclusive elapsed time |
| Identical wait | 25.254 | 25.272 | 0.999 | 0.599 | 0.023 | Inconclusive |

SQLite plan A: SCAN docs. Plan B: SEARCH docs USING INDEX docs_collection (collection=?). This is an in-memory read-only workload; evaluate index construction, write throughput, storage and realistic selectivity separately.

Event-loop median maximum heartbeat gap: 48.725 ms original, 5.504 ms cooperative. The 5 ms timer is a proxy for Node responsiveness, not a WebView input or frame latency measurement. Both variants include a 12 ms observation wait. No CPU, peak memory, GPU or IPC measurements were made.

Timing verdict is a conservative heuristic (absolute median paired gain greater than maximum observed A/A difference), not a statistical significance test. The intentionally inefficient implementations are synthetic and results cannot be extrapolated to EntropIA or other applications. fast-anything itself was not executed; Rust compiler, Tauri system libraries and outbound GitHub network access were unavailable in the execution container. Agent conditions were not run.

## Next gates

1. Run the pilot on a second host and retain raw JSON outside the repository.
2. Build a real Tauri fixture with native Rust, actual WebView and IPC. Pin dependencies and test release builds. Measure per-journey latency and process-tree resources.
3. Prepare isolated, baseline-only copies for blind agent evaluation; keep candidate solutions and labels outside the agent-accessible filesystem. Do not use this public pilot as a held-out set.
4. Run the preregistered comparative experiment; report raw trials, precision/recall and uncertainty before expanding the skill.
