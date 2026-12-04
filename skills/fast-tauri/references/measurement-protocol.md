# Measurement and acceptance protocol

Use this reference with fast-tauri. It is a procedure, not an automated profiler or a claim of existing Tauri support in the upstream CLI.

## Evidence collection

1. Identify the exact binary/tag and commit where available. Record OS, architecture, CPU cores, RAM, GPU, driver, WebView, power mode, storage, tool versions and relevant app settings. Record whether a release or instrumented build was used.
2. Make a disposable application profile; verify data and cache paths and ensure no live credentials or databases are reachable. Use a public or synthetic fixture with known size, checksum and expected outcomes. Avoid network unless specifically part of the test; if used, separate provider latency and record variability.
3. Define start/end events for each journey. Use monotonic timing, distinguish cold and warm runs, and keep those populations separate. For long jobs include completion, cancellation and recovery. Measure actual elapsed time rather than inferring it from CPU samples.
4. Run an uninstrumented baseline. For short stable workloads start with at least five measured repetitions after warm-up; increase when noisy. For costly workloads use feasible repetitions and explicitly state limitations. Record all samples and failures. Record median and spread (IQR or range); only report tail percentiles with sufficient observations and state sample size. Do not silently remove outliers.
5. Profile separately, measure tool overhead where feasible, identify the relevant process/thread and timestamp interval. For a multi-process Tauri application distinguish native backend, WebView renderer, GPU and child model processes. Do not sum shared memory twice; report the memory metric and scope. Separate VRAM from RAM.
6. Check UI responsiveness under realistic load: interaction delay, stalls, scrolling, progress updates, cancellation latency. Use observed timings or recordings, not a generic FPS target alone. Check correctness of resulting artifacts and database state.
7. Store raw evidence in the external workspace, with commands, versions and fixture identifiers. Sanitize before sharing; redact content, credentials and personal paths. Mark unsupported, skipped, blocked and failed tests explicitly.

## Comparison for authorized experiments

- Keep binary build options, platform, data, concurrency limits and provider/model settings equivalent except for the intervention. Use equivalent reset/seed procedures. Warm each side; keep cold runs separate.
- For a standalone upstream port use the verified upstream bench command in the disposable copy. For native Rust or WebView changes use an appropriate external harness, not the upstream bench as if it supported Rust-to-Rust.
- Interleave original A1, original A2 and candidate B in balanced orders across rounds, e.g. A1/A2/B, A2/B/A1, B/A1/A2. Report A/A noise as observed differences, not a formal significance test. Report per-round paired differences and median/spread of each variant. Increase repetitions or mark inconclusive if variability overlaps the effect.
- Compute speedup as baseline median / candidate median and time saved as (baseline median - candidate median) / baseline median. For a measured fraction f and local speedup s, Amdahl's bound under unchanged remainder is 1/(1-f+f/s); IPC and changed contention may invalidate the assumption. Do not extrapolate a microbenchmark as a measured whole-app result.
- Validate independent fixtures and edge cases (empty, null/error, Unicode, UTF-16 offsets, numerical precision, ordering, large inputs, cancellation, persistence). Protect held-out expected results from the implementation agent where feasible; don't claim a security boundary if the agent can read them. Tests are empirical evidence, not proof of all possible behavior.
- Require no unexplained functional differences, meaningful improvement beyond measured variability, no unacceptable resource or UX regressions, bounded complexity, and rollback. A 10% journey improvement can be a useful initial prioritization heuristic, not a hard requirement: absolute latency, frequency, accessibility and severe stalls matter. Label untested platforms. Do not merge or deploy without approval.

## External report template

```markdown
# Performance and end-to-end audit — PRODUCT / RELEASE
- Date, OS, exact build identity, hardware, tools:
- Mode: audit / authorized experiment
- Source repository and clean-state checks:
- Isolated data profile and fixture identifiers:
- Scope, exclusions, limitations:
- External evidence directory:

## Coverage
| Journey | Fixture | Status (pass/fail/blocked/not tested) | Evidence |
|---|---|---|---|

## Findings
### F-001 — Short factual title
- Layer/category:
- Reproduction and expected vs observed:
- Evidence and tool/command:
- Baseline (units, sample count, median, spread, cold/warm):
- User impact and frequency:
- Candidate improvement (minimal intervention):
- Impact: measured / estimated / unknown:
- Risk, cost, compatibility:
- Priority: critical / high / medium / low:
- Validation and rollback plan:

## Experiments (only when authorized)
| Journey | A1/A2 noise | A baseline | B candidate | Change | Correctness | Resources | Verdict |
|---|---|---|---|---|---|---|---|

## Passed checks and unresolved coverage
## Recommendations in priority order
## Repository integrity and privacy checks
```

## EntropIA case study (adapt to the actual release)

Use disposable collections and model caches. Candidate journeys to confirm against the shipped build: cold/warm launch, collection/item/asset import, PDF and image viewing, manual/batch OCR, audio transcription, entity and relation extraction, embeddings and corpus chat, graph exploration, export, backup/restore, local/remote switching and simultaneous background tasks. Include failure/cancel/retry and restart recovery where supported. Check dark/light modes and minimum window sizing. Measure separately local CPU, local GPU and remote workflows where available; never expose real API keys. Compare modest hardware and workstation profiles if accessible; otherwise report only the measured hardware. No application code changes in an audit.
