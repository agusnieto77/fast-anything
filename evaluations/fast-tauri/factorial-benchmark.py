"""Compare prepared A/B/C/D workloads with common process-level timings.

Run on the operator's Windows lab after staging the verified variants in
A, B, C, D directories (each with app.py and workload.py; B/D include the
verified native extension and upstream shim). No modifications to sources.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import platform
import statistics as st
import subprocess
import sys
import time

p = argparse.ArgumentParser()
p.add_argument("root", type=Path)
args = p.parse_args()
root = args.root.resolve()
env = os.environ.copy()
env.pop("FAST_ANYTHING_DISABLE", None)
env["PYTHONHASHSEED"] = "42"
env["PYTHONIOENCODING"] = "utf-8"
env["PYTHONDONTWRITEBYTECODE"] = "1"

# Check exact values/order on the original workload plus independent edge cases.
# Explicitly verify native loading; the upstream shim can fall back silently.
check = r"""
import json, random, workload
f = workload.ordered_unique
native = f.__module__ == 'fa_workload_ordered_unique'
if native:
    import sys
    from pathlib import Path
    actual = Path(sys.modules[f.__module__].__file__).resolve()
    expected = Path(".fast/lib/fa_workload_ordered_unique.pyd").resolve()
    assert actual == expected, (str(actual), str(expected))
assert native == EXPECT_NATIVE, (f.__module__, EXPECT_NATIVE)
def oracle(xs):
    out=[]
    for x in xs:
        if x not in out:
            out.append(x)
    return out
cases=[[],[''],['a','b','a'],['é','e\u0301','é','😀','漢字','\x00'],
       ['x']*4000, [str(i) for i in range(4000)]]
rng=random.Random(8123)
for _ in range(60):
    cases.append([str(rng.randrange(100)) for _ in range(rng.randrange(500))])
for j in range(32):
    cases.append([f'entity-{(i*7919+j)%2003}' for i in range(4000)])
for i,xs in enumerate(cases):
    assert f(xs)==oracle(xs), i
# Isolated Python surrogates are valid Python str but not Rust String.
try:
    surrogate_ok = f(['\ud800','\ud800','x']) == ['\ud800','x']
    surrogate_error = None
except Exception as e:
    surrogate_ok = False
    surrogate_error = type(e).__name__
print(json.dumps({'module':f.__module__,'cases_passed':len(cases),
                  'surrogate_ok':surrogate_ok,'surrogate_error':surrogate_error}))
"""
def run(folder, argv):
    return subprocess.run([sys.executable,*argv], cwd=folder, env=env,
                          capture_output=True, text=True, encoding="utf-8", check=True)
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

folders = {k:root/k for k in "ABCD"}
provenance = {}
for k,folder in folders.items():
    app = folder/"app.py"
    source = folder/"workload.py"
    data = json.loads(run(folder,["-c",check.replace("EXPECT_NATIVE",str(k in "BD"))]).stdout)
    native_files = sorted(folder.glob(".fast/lib/*.pyd"))
    if k in "BD" and len(native_files)!=1:
        raise RuntimeError(f"Expected exactly one native extension in {folder}")
    provenance[k] = {"app_sha256":digest(app),"workload_sha256":digest(source),
                     "native_sha256":{x.name:digest(x) for x in native_files},
                     "validation":data}
    print(k,data,flush=True)
if len({v["app_sha256"] for v in provenance.values()}) != 1:
    raise RuntimeError("app.py differs across variants")

if provenance["B"]["native_sha256"] == provenance["D"]["native_sha256"]:
    raise RuntimeError("B and D have identical native binaries; rebuild in independent fresh project directories before timing")
if (root/"factorial-results.json").exists():
    raise FileExistsError(root/"factorial-results.json")

def measure(label):
    folder=folders[label[0]]
    start=time.perf_counter()
    result=run(folder,["app.py"])
    elapsed=(time.perf_counter()-start)*1000
    if result.stdout.strip()!="OK":
        raise RuntimeError(f"{label}: {result.stdout!r} {result.stderr!r}")
    return elapsed

# Every variant is warm-started once as a separate process; process startup is timed.
for k in "ABCD": measure(k)
labels=["A1","A2","B","C1","C2","D"]
orders=[labels[i:]+labels[:i] for i in range(len(labels))]
orders += [list(reversed(order)) for order in orders]
rounds=[]
for i,order in enumerate(orders,1):
    times={label:measure(label) for label in order}
    rounds.append({"order":order,"ms":times})
    print(f"Round {i}: {times}",flush=True)

rows=[r["ms"] for r in rounds]
def med(*keys):
    return st.median([r[k] for r in rows for k in keys])
def pair(left,right):
    return st.median([st.mean([r[k] for k in left])-st.mean([r[k] for k in right]) for r in rows])
a,b,c,d=med("A1","A2"),med("B"),med("C1","C2"),med("D")
noise_a=max(abs(r["A1"]-r["A2"]) for r in rows)
noise_c=max(abs(r["C1"]-r["C2"]) for r in rows)
gain_cd=pair(["C1","C2"],["D"])
out={"python":sys.version,"platform":platform.platform(),
     "pythonhashseed":env["PYTHONHASHSEED"],"provenance":provenance,
     "median_ms":{"A":a,"B":b,"C":c,"D":d},
     "speedup_vs_A":{"B":a/b,"C":a/c,"D":a/d},
     "noise_max_ms":{"A_A":noise_a,"C_C":noise_c},
     "paired_gain_ms":{"A_to_B":pair(["A1","A2"],["B"]),
                       "A_to_C":pair(["A1","A2"],["C1","C2"]),
                       "B_to_D":pair(["B"],["D"]),"C_to_D":gain_cd},
     "C_to_D_signal_relative_to_C_noise_only": (
        "D faster" if gain_cd>noise_c else "C faster" if gain_cd<-noise_c else "inconclusive"),
     "rounds":rounds,
     "limitations":"Process launch, Python input generation and bridge included. C/C noise is a heuristic, not a D/D control or significance test; rerun close results. Surrogate support reported separately. No memory/CPU isolation measurements."}
dest=root/"factorial-results.json"
if dest.exists(): raise FileExistsError(dest)
dest.write_text(json.dumps(out,indent=2),encoding="utf-8")
print(json.dumps(out,indent=2))
