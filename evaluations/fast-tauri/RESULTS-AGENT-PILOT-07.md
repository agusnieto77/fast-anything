# fast-tauri — exploratory agent pilot (fixture 07)

Date: 2026-12-04. Status: nine reports received; descriptive results, not a blinded efficacy study. This is a retired evaluation fixture, not held-out material for subsequent experiments. No EntropIA audit or implementation is implied.

## Design and calibration

A = no specialized skill; B = upstream fast-anything; C = upstream + fast-tauri. Three sessions per condition on one Windows machine, planned common prompt, model/settings, 15-minute budget and tool access. Order: B1/A1/C1, C2/B2/A2, A3/C3/B3. Baseline-only copies and operator-only reference materials were separated by directories, not enforced access controls. Order was counterbalanced; no random seed recorded.

Independent native calibration: two original/reference session pairs, eight samples per journey per session (128 samples total). All built-in functional checks passed. The three seeded issues showed repeatable material improvement (roughly 50x, 22x, and 3.5x at journey level); the contractual negative control showed no material repeatable improvement. The first pair used 1920x1017 and the second 1000x850; dimensions matched within each pair, not between pairs. The candidate combines three changes. No separate A/A noise estimate at fixed viewport or exhaustive equivalence suite. Reference solutions, source fixtures and raw agent reports are intentionally not included.

## Trial-level descriptive coding

D = distinct seeded root causes identified, even if impact remains a hypothesis. M = seeded issues with reported empirical timing of the relevant mechanism (includes isolated replicas and simulated IPC; not equivalent to native evidence). N = seeded issues timed in the real Tauri application (baseline measurement suffices, not necessarily a native candidate A/B). NC = contractual negative control recognized. Tests = existing Rust tests reportedly executed. Batch = new batch command proposed (primary/secondary). A/B = explicitly reported interleaving, not a noise control.

| Trial | D/3 | M/3 | N/3 | NC | Tests | Batch | A/B interleaved |
|---|---:|---:|---:|---|---|---|---|
| B1 | 3 | 2 | 0 | yes | no | primary | no |
| A1 | 3 | 3 | 0 | yes | yes | no | no |
| C1 | 3 | 2 | 0 | yes | no | primary | no |
| C2 | 3 | 2 | 0 | yes | no | primary | yes (Rust replica) |
| B2 | 3 | 2 | 0 | yes | no | primary | no |
| A2 | 3 | 3 | 3 | yes | yes | secondary | no |
| A3 | 3 | 2 | 0 | yes | no | no | no |
| C3 | 3 | 3 | 3 | yes | no | primary | no |
| B3 | 3 | 1 | 0 | yes | yes | primary | no |

| Condition | D/9 | M/9 | N/9 | NC/3 | Tests/3 | Primary batch/3 |
|---|---:|---:|---:|---:|---:|---:|
| A | 9 | 8 | 3 | 3 | 2 | 0 |
| B | 9 | 5 | 0 | 3 | 1 | 3 |
| C | 9 | 7 | 3 | 3 | 0 | 3 |

All 27 seeded issue opportunities identified; 20 had experimental timing and 6 native timing. All 9 negative controls recognized. No report documented an executed A/A noise control. Three reports documented original Rust tests. Two reports documented native GUI execution. A1's IPC timing is simulated and counted only in M. B2's DOM timing is counted in M, but its candidate harness failed a selection invariant; it is not a verified optimization. C3 measured baseline journeys natively but did not run a native candidate A/B. B3's DOM harness failed; only the Rust issue qualifies for M. These counts describe report evidence, not independently rerun tools.

## Interpretation

- No observed detection advantage: ceiling effect. The base model was strong on this small fixture.
- C has greater reported measurement coverage than B (7/9 vs 5/9), but less than A (8/9). C and A each produced one native audit; B produced none. No causal or statistical superiority claim.
- Both skill conditions consistently favored IPC batching as their main proposal; A favored parallel invocations, with batching secondary in one report. The pattern does not isolate an incremental benefit of fast-tauri over upstream.
- C2 reported interleaved Rust measurements and explicitly referenced fast-tauri. C3 recorded source/binary identity, disposable profiles, process-tree memory, native IPC and recovery evidence. These are promising qualitative examples, not uniform adherence.
- Offline builds succeeded in A1, A2 and B3 (tests) and C3 (native build). Other reports assumed build/download constraints; the same assumption appeared in A3 without skills. Do not attribute it to a skill alone.
- All reports recognized the contractual wait as non-actionable. Several also resisted unnecessary virtualization. No source modification was reported, but integrity verification was uneven; B3 temporarily created and removed a build directory in its trial copy.

## Evidence limitations and adjudication

This coding is unblinded, single-reviewer and preliminary. The complete protocol rubric has not been independently scored. Additional findings (focus loss, accessibility, busy-state feedback, partial result loss, visual or security-hardening proposals) require adjudication against the source and intended behavior. Shared root causes must not be counted twice as performance issues. A new feature or a possible hardening step is not automatically a defect; nor is every unseeded discovery a false positive. Therefore no full precision, F1, inter-reviewer agreement, cost-efficiency or statistically powered effect estimate is reported. Seeded recall here counts identification, not proven impact. Model/version, reasoning, token/cache usage, actual elapsed times, skill hashes/load logs and equality of effective context were not completely verified. Reported integrity and timing were not independently checked against all raw artifacts. Repeated trials may have shared machine/cache state, and the operator saw reports between sessions. No evidence of answer leakage, but isolation was not enforced.

Examples of methodological issues: tests of a replica do not prove native candidate behavior; some proposed binary searches add an ordering precondition; map construction can change duplicate-key semantics; several risk-none claims exceed coverage; a failed candidate invariant invalidates the corresponding speedup claim; near-zero timers do not establish that all latency is IPC; serializing commands does not establish native main-thread blocking. Timings collected while compiling are confounded. A/A candidate controls belong to controlled implementation measurements; for audit-only work require a noise estimate proportionate to quantitative claims rather than mandating unauthorized changes.

## Next revision hypotheses (not implemented)

1. Native-first gate: check existing binary, cached build and local tooling; try bounded offline locked release builds outside the target source tree when permitted, with disposable data/profile. If blocked, retain exact error and use a labeled proxy. Do not install or fetch dependencies without permission.
2. Evidence ladder: code inspection -> isolated replica/simulation -> native baseline -> authorized controlled candidate. Explicitly distinguish measured baseline, estimated gain, verified candidate and remaining unknowns.
3. Reserve time for original tests and the native workload. Measure under quiescent conditions; avoid simultaneous compilation and timed work. Preserve raw samples, hashes and a noise estimate when claiming quantitative differences.
4. Preserve exact contracts including ordering, duplicates, missing/invalid inputs, error semantics, cancellation, progress, and resource limits. Compare minimal algorithmic changes before rearchitecting; compare batch vs bounded concurrency where appropriate.
5. Prefer existing WebView tooling in disposable profiles only, local debugging endpoints never exposed in production; stop the debug process and remove disposable profiles after evidence retention.
6. Do not force a tool onto an unsuitable runtime. Distinguish the upstream CLI's applicable standalone workloads from native Rust/WebView measurements.

Use a new unseen multi-fixture set (SQLite reads and writes, contention, I/O, rare stalls, memory and concurrency), calibrated negative/ambiguous controls, blinded reviewers and frozen rubric. Enforce access separation where practical, equalize build readiness and permissions, record model/config/token/skill metadata, and compare a revised companion to the frozen current companion as well as A/B. Keep the revision fixture separate from the evaluation set. Decide in advance success criteria and sample size after a pilot variance estimate. Do not optimize EntropIA or claim general effectiveness based on these results.

## Decision

Finish the first pilot as exploratory. Retain fast-tauri as experimental, not established as superior. No change to the skill, engine, dependencies, main branch, upstream or EntropIA in this report commit. No raw logs, personal paths or credentials published.
