# Native Tauri audit lab (experimental)

This is an independent Tauri 2 application. No EntropIA code or original fast-anything runtime changes. Synthetic fixtures only. This is a public calibration lab, not a blind agent-evaluation fixture.

## Run on Windows or Linux

Prerequisites: current stable Rust/Cargo, Node 22 (only for generating icons), and the [official Tauri platform prerequisites](https://v2.tauri.app/start/prerequisites/). Windows requires MSVC C++ Build Tools and WebView2. Linux requires the matching WebKitGTK 4.1 development libraries and desktop environment. From this directory:

```sh
node prepare-icons.mjs
cargo test --manifest-path core/Cargo.toml --release
cargo generate-lockfile --manifest-path src-tauri/Cargo.toml
cargo run --manifest-path src-tauri/Cargo.toml --release --features custom-protocol --locked
```

The first native build needs registry access. The manifest currently selects compatible Tauri 2 versions, not an already-tested locked dependency graph: save the generated Cargo.lock and its SHA-256 alongside raw results, do not regenerate for comparisons. Capture rustc -Vv, cargo -V, OS, WebView, hardware, power profile and commit. Do not present this recipe as a verified successful build until it has run. Packaging is disabled; no installer required.

In the window, select **Run native IPC and Rust experiments**, wait until Complete and copy the JSON to an external report directory. Then select **Run DOM experiment**, and save that separate JSON. Do not combine reports from different machines. Re-run with other tasks idle, and repeat on another OS/host if available. No automatic file writes from the application itself. Do not interpret the mock contract test as a native result.

## Experiments and metrics

- IPC: 128 sequential invokes vs one invoke with 128 identifiers. Both compute the same wrapping 32-bit checksum. Compare elapsed journey time, including serialization, transport and return. This tests batching vs sequential calls, not all possible async strategies; do not infer generic IPC overhead from it.
- Rust: one immutable 4 MiB fixture; eight passes, each cloning then summing vs borrowing then summing. Each command returns checksum and internal kernel duration in microseconds. Fixture setup excluded. Both use wrapping arithmetic; expected result 4290772992 checked independently. Black-box barriers are best effort, not a direct count of allocations. Compare kernel and end-to-end timings separately; memory and allocation counts still require a profiler.
- DOM: 10,000 initial rows vs 100-row pages. Layout read plus frame opportunity, not paint or input latency. Pagination changes navigation. Verify all records are accessible. Virtualization remains a separate experiment.

Each comparison uses six balanced A1/A2/B rounds and one warmup per variant. The A/A max and paired median are conservative noise heuristics, not significance tests. No direct GPU, memory, energy or native input latency measurements yet.

## Optional frontend contract test

With Python and Playwright installed, run `python verify-ui.py` (install Playwright Chromium separately if needed; optionally set CHROMIUM_PATH to a system Chromium binary). It loads local HTML and JS, injects a deliberately fake invoke implementation, checks all round counts, call counts, bad-result rejection and error recovery. It does not test native IPC, packaging, security configuration, or measure performance. Discard all simulated timing results.

## Status (2026-12-03)

- Chromium 144.0.7559.96: optional frontend contract test passed all four assertions/groups (browser-only button disabled, expected contracts and call counts, wrong checksum rejected, invocation failure recovery).
- Rust source and unit tests authored; no Rust compiler or WebKitGTK 4.1 libraries available in authoring environment. No successful Cargo build, native run or real IPC benchmark has been established.
- Native configuration uses local assets, one local window capability, no plugins, no remote URLs. Actual runtime compatibility and CSP/ACL behavior must be checked in a native build.
- No blind agent trials or fast-anything CLI runs in this phase. No inference about EntropIA performance or skill effectiveness.
