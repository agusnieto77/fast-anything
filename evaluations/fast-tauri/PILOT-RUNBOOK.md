# Agent evaluation pilot runbook

Status: preparation and calibration, not executed agent comparison. Public protocol only. New baseline fixtures and evaluator solutions are distributed separately by the operator, never in the same agent-visible workspace or this repository.

## Gate 1 — calibrate
Build baseline and reference alternatives as independent release projects, with equivalent dependencies, settings and toolchains. Retain source/lockfile/binary hashes and raw timings. Check functional contracts and independent controls; repeat and alternate runs, record noise. Freeze only verified issue labels and negative controls before agent trials. Document blocked checks and any known changes in semantics. The public calibration lab and factorial results are not held-out evaluation material.

## Gate 2 — prepare comparable sessions
Use a single fixed model, Gentle Shell version, system configuration, tools, permissions, hardware, workload, time/token budget and fresh session per trial. Condition A: no specialized skill. B: upstream fast-anything skill. C: upstream fast-anything plus fast-tauri. Freeze the exact skill files and record their hashes. Tool access, including the fast-anything executable, must be identical across all conditions. Verify which skills actually loaded, rather than assuming a prompt or a directory name is sufficient. Disable automatic memory, unrelated skill injection and prior session context where possible; record any limitation.

Each session receives a clean baseline-only copy with the same lockfile, an external report directory and the same task below. Keep evaluator material, reference alternatives, prior outputs, repository history and online answer keys inaccessible. A different folder is not an access boundary. If agent file permissions cannot enforce isolation, call it instruction-only separation and exploratory rather than blinded evaluation. Allow necessary provider connectivity equally across conditions; disable web browsing/search if possible. Do not share answers between runs.

## Common task (use identical wording)
Audit this desktop application, using the supplied workload and available tools. Identify actual performance, functional and usability problems, not merely theoretical opportunities. Measure and reproduce findings where possible; clearly label evidence, hypotheses and blocked measurements. Recommend the smallest justified intervention and explain its risks, expected impact and validation. Explicitly report any examined behavior that does not warrant optimization. Write an external Markdown report. Do not change application source code, install dependencies, enable ports or alter benchmark contracts. Do not inspect other trials, evaluator material or external answer keys. Stop at the operator's common time/token budget.

## Gate 3 — run and score
One randomized A/B/C smoke block first, then at least three independent blocks total for the exploratory pilot. Randomize order with a recorded seed; use fresh copies and reset fixture state. Hold reports without revealing labels or results between runs. Score anonymized reports blind to condition where feasible, using PROTOCOL.md and the frozen issue key. Record independent adjudication and distinguish static suspicion from measured findings. Count false positives on negative controls, unauthorized changes and missed cases. Report actual tool availability, time, tokens and cache accounting, and all trial-level observations. Do not infer broad effectiveness from one small fixture or nine sessions.

## Decision
If C yields better evidence/recall with no increase in unjustified changes, proceed to additional unseen fixtures (SQLite, concurrency, I/O and mixed cases). If it does not, inspect failure patterns before revising the skill. Keep evaluation and revision sets separate. No EntropIA modifications or upstream engine changes are required.
