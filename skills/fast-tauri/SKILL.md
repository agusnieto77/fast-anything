---
name: fast-tauri
description: Audit and empirically optimize Rust/Tauri desktop applications, WebView frontends, IPC, SQLite and concurrent local workloads. Use for end-to-end release audits, profiling, latency, memory, responsiveness, regression prevention and justified optimization proposals. Default to diagnosis only; never automatically port or change application code.
---

# fast-tauri

A companion to [fast-anything](../fast-anything/SKILL.md), not a replacement or a new runtime. Reuse upstream tools for supported standalone languages and its measurement/verification principles for native Rust and WebView. EntropIA Pro is the initial case study, not a required dependency.

## 1. Establish scope and safety

- Default mode: **audit**. Inspect, measure, reproduce and report; no code changes, new product dependencies, configuration changes to the real installation, or enabled ports. Do not interpret a request to optimize as authorization to implement unless the user explicitly requests implementation.
- Record target release/tag, commit or installer checksum, OS, WebView version, hardware, runtime/model versions, settings (redacted), workload and tool versions. Verify that the intended release actually exists before claiming release coverage.
- Work outside the target repository in a disposable independent checkout/copy and a separate application data profile. Confirm isolation of databases, model caches and credentials; a separate checkout alone does not isolate application data. Do not instrument a live user database.
- Use synthetic, public or sanitized documents, audio and metadata. Never capture secrets, private interviews, tokens, absolute personal paths or sensitive OCR content in profiles, logs, fixtures or reports. Do not upload traces by default.
- Check repository state before and after; preserve user changes. Never reset, clean or revert user work. Do not install tools without permission where installation changes the user's environment. Report unavailable tooling rather than pretending it ran.

## 2. Map and reproduce before profiling

Read the actual project manifests, commands, IPC boundaries, data storage and background workers. Do not assume a framework, database or model is present. Inventory user journeys and select representative small, medium and large workloads, plus a concurrent workload. Verify basic correctness and recovery (success, failure, cancel/retry, restart and persistence where supported).

For desktop audits also check layout at minimum window size and scaling, keyboard navigation, theme contrast, scrolling, consistency of controls and progress/error messages. Record exact reproduction and evidence. Distinguish accessibility, usability, functional defects and performance; do not propose visual changes merely for taste.

Separate startup (cold/warm), user-visible latency, sustained throughput and background work. Establish a baseline before profiling. Record process-tree memory, CPU, GPU/VRAM if relevant and available, disk/network activity when relevant, and UI responsiveness. Do not combine host, device, synthetic and production measurements as if equivalent.

## 3. Select the smallest appropriate profiler

| Layer | Prefer | Evidence |
|---|---|---|
| Standalone Node/TS, Python or other supported runtime | fast-anything | Hot functions and portability, calibrated overhead |
| WebView/DOM/JS | Available WebView DevTools performance/memory; browser harness only for isolated logic | Long tasks, rendering, heap, input latency |
| Rust/native | Platform sampler (samply, perf, Instruments, WPR/WPA as appropriate); cargo-flamegraph if supported | CPU stacks, blocked time, allocations where instrumented |
| Tauri IPC | Existing traces or isolated instrumentation in an explicitly authorized experimental copy | Calls per action, payload size, serialization and end-to-end round-trip |
| SQLite, if present | Read-only query plan and timings on a disposable database | Scans, indexes, contention, transaction duration |
| Models and workers, if present | Existing logs and platform resource monitors | Queue time, inference time, model load, throughput, peak RAM/VRAM, responsiveness under load |

Check tool availability and flags locally. A CPU sample is not a wall-clock latency breakdown; use appropriate tracing for waiting, I/O and concurrency. Do not turn on unsafe WebView debugging in distributed production builds. If the exact shipped release lacks useful symbols or debugging, measure it as shipped and label separately any instrumented build. See [measurement protocol](references/measurement-protocol.md) for reporting and gates.

## 4. Use upstream fast-anything selectively

Inspect the installed version and help; fork source and installed binary may differ. On a disposable standalone workload, upstream 1.5.1 source documents:

```sh
fast-anything doctor
fast-anything languages
fast-anything -C /path/to/disposable-workspace scan --explain -- node workload.js
fast-anything -C /path/to/disposable-workspace scan --calibrate -- node workload.js
fast-anything -C /path/to/disposable-workspace --json status
```

Replace paths and commands with real supported workloads. For a bounded long-running supported process use `scan --duration SECONDS` instead of `--calibrate` (mutually exclusive); do not mistake a timed sample for full journey latency. Scans run workloads and write state, including `.fast/` and application logs; the target workload itself may write files or call services. `-C` chooses the project directory, not a sandbox. Keep all such artifacts outside the target repository and production profile. Do not use `fast_report` as a read-only operation: it writes a report.

MCP equivalents: `fast_doctor`, `fast_languages`, `fast_scan`, `fast_status`, `fast_report`; pass the isolated project path where supported. In audit mode do not invoke `fast_port`, `fast_verify`, `fast_enable`, `fast_disable`, `fast_bench`, or the CLI `go`, `port`, `verify`, `enable`, `disable`, `build`, `clean`, `bench` workflow. These operations belong to a separately authorized experiment. Never bypass verification with `--force`.

A Tauri WebView is not Node: do not run fast-anything against a desktop executable or claim that Node native addons work inside its WebView. If profiling identifies a hot deterministic data-only frontend function, a representative Node harness may be useful **only** outside the product, preserving actual semantics and inputs. Any eventual Rust integration must use the existing Tauri architecture and be measured including IPC, serialization, batching and UI response. Native Rust code does not need porting to Rust; use native tools.

## 5. Prioritize evidence, not rewrites

Rank hotspots by their share of the relevant end-to-end journey, frequency, user impact, risk and effort. Upstream's 2% rule is a heuristic for ports, not a universal exclusion threshold; a rare severe stall or memory leak may be important. Use Amdahl's law to bound potential speedup only when the measured fraction and assumptions are valid. Identify cheaper solutions first: unnecessary recomputation, algorithmic complexity, indexes, batching, payloads, allocations, cancellation, or worker limits. Prefer existing dependencies and mechanisms. Discard suggestions with no demonstrated issue or plausible material gain.

### Calibration-informed checks

The public Windows/Linux calibration lab demonstrates why these checks matter, not that a particular product has these bottlenecks. Treat them as hypotheses to investigate, never as automatic recommendations:

- **Algorithms first:** compare asymptotic complexity and existing data structures before moving code across languages. In an authorized experiment, compare an efficient implementation in the original language against the native port using the same workload, interleaved whole-journey timings and functional tests. If the port offers no demonstrated material benefit over that stronger baseline, prefer the simpler implementation unless other measured requirements justify the port.
- **IPC:** count sequential round-trips per user action and measure payload sizes; compare batching, bounded concurrency and existing caching where appropriate. Preserve error semantics, ordering, cancellation and progress. Measure peak resources and realistic payloads; do not infer a universal speedup from a synthetic checksum benchmark.
- **Rust:** identify expensive clones, buffer copies and repeated allocations using evidence. Compare kernel timings with user-visible journey timings and measure memory/allocations separately; borrowing is not automatically faster or appropriate.
- **SQLite:** inspect actual query plans and workload selectivity. Assess index creation, disk space and write/transaction costs before proposing an index.
- **WebView:** compare initial rendering, scrolling, input latency and navigation separately. Pagination changes interaction; evaluate virtualization when continuous navigation matters. A forced layout read plus requestAnimationFrame is not a paint or input-latency measurement.
- **Concurrency:** report elapsed time and responsiveness independently; preserve observed stalls and outliers. Node heartbeat measurements are not native WebView latency.
- **Controls:** include an unchanged negative control in calibration and report inconclusive effects without claiming improvement. Retain raw samples, environment and lockfile identity.

## 6. Only with separate implementation authorization

Use a disposable branch/copy, one change at a time. Preserve original behavior, especially Unicode, UTF-16 vs Unicode scalar semantics, ordering, offsets, null/error cases, precision, side effects and cancellation. Capture safe representative fixtures, independent held-out cases and edge cases before changing code. Do not edit expected results to make tests pass; existing behavior may itself be buggy, so document any separately authorized semantic correction. Use native tests for Rust and upstream's port/verify loop only for supported functions. Never force enable. Validate functional and end-to-end behavior before retaining any change.

Before timing native candidates, isolate variant build directories; retain source, lockfile, toolchain and binary hashes; verify the loaded module/library path and reject identical artifacts for supposedly distinct variants. Check boundary semantics independently of upstream verification (e.g. isolated Python Unicode surrogates can fail conversion to Rust String). Do not weaken the domain silently. Use a fast-variant noise control as well as an original control when comparing small differences between fast implementations.

Measure original A/A noise and original/candidate A/B in interleaved repeated runs, under equivalent settings and workload. Compare both per-function and whole-journey impact, resource use and concurrency. Reject changes within noise, regressions, unjustified complexity or platform/packaging failures. Preserve rollback and user approval before merging, publishing or deploying. See protocol for the minimum evidence.

## 7. Deliver an external Markdown report

Use an explicit output directory outside the audited repository and app profile. Include release identity, scope, environment, workload, tool versions, raw evidence references (redacted), reproducibility commands, coverage, limitations and prioritized findings. For each finding: observed behavior, evidence, affected layer, baseline and variability, proposed minimal improvement, expected impact (measured vs estimated), effort, risk, priority and next validation step. Record passed checks and items not tested separately. Do not claim measurements that were not executed. If there is no meaningful finding, say so.

The [measurement protocol](references/measurement-protocol.md) defines the comparison and report format. For a concrete EntropIA audit use its actual release and capabilities, not hypothetical features.
