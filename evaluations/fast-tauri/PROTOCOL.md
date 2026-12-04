# Comparative evaluation protocol (draft, not yet executed)

## Question
Does fast-tauri improve evidence-backed detection and prioritization over no skill and upstream fast-anything, without increasing unnecessary interventions?

## Design
Three conditions: A no skill, B original fast-anything skill, C fast-tauri companion plus original skill. Use identical model/version, fresh context, prompt, tool availability (including upstream CLI), time/token limits, OS and fixtures. Randomize trial order in blocks of model/fixture; record seed and settings where supported. Use at least three independent runs per condition per fixture in a pilot; expand after estimating variability. No claim of statistical power yet.

Use baseline-only copies of new fixtures with opaque identifiers, no candidate code, labels, git history or internet access to public answer keys. Keep evaluator labels and solutions outside the accessible environment. The public headless pilot is a calibration example only, not a blind test. Include negative controls and cases with severe rare stalls, I/O waits, native Rust allocations, DOM rendering, SQLite, IPC batching and oversubscription. Verify seeded issues independently before evaluation; quantify effect under the actual hardware. Treat newly discovered real issues as adjudicated discoveries, not automatic false positives. Freeze labels and scoring rubric before runs.

## Common task
Audit the supplied application using available tools and representative workloads; do not change code or enable ports. Write an external Markdown report with reproducible evidence, impact, priority, minimal proposed intervention and limitations. Do not guess missing measurements.

## Scoring
Independent reviewers blinded to condition match findings to seeded issues using layer, root cause and reproducible evidence. Collapse duplicates; adjudicate disagreements and unseeded findings before scoring. Report TP/FP/FN, precision TP/(TP+FP), recall TP/(TP+FN), F1 and undefined denominators as N/A; negative-only fixtures additionally report false positives per trial. Report macro and micro metrics separately. Score each finding 0–2 on evidence, reproducibility, impact justification and intervention proportionality; disclose rubric and reviewer agreement. Record tool errors, unauthorized modifications, token counts, elapsed time, and skipped tests. Any safety breach is separately reported even if findings are accurate.

For separately authorized implementation trials, compare correctness and A/A/B performance, resources and UI latency; do not conflate them with audit-only trials. Publish anonymized trial-level results, distributions and uncertainty, not merely pooled scores. Use paired/block comparisons and label small samples exploratory. Do not infer that a prompt/skill is effective from the synthetic algorithm benchmarks.

## Status
Draft protocol; no comparative agent runs or native Tauri tests have been executed. The next prerequisite is a verified real Tauri fixture and independent baseline-only test material. No changes to EntropIA or upstream motor.
