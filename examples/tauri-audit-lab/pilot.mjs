import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';
import os from 'node:os';
import { setTimeout as sleep, setImmediate as yieldNow } from 'node:timers/promises';

const values = Array.from({ length: 16000 }, (_, i) => `entity-${(i * 7919) % 12007}`);
function dedupA() { const out = []; for (const v of values) if (!out.includes(v)) out.push(v); return out; }
function dedupB() { return [...new Set(values)]; }
function database(indexed) {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE docs(id INTEGER PRIMARY KEY, collection INTEGER, text TEXT); BEGIN');
  const insert = db.prepare('INSERT INTO docs VALUES(?,?,?)');
  for (let i = 0; i < 40000; i++) insert.run(i, i % 251, `text-${i}`);
  db.exec('COMMIT');
  if (indexed) db.exec('CREATE INDEX docs_collection ON docs(collection)');
  const query = db.prepare('SELECT id,text FROM docs WHERE collection=? ORDER BY id');
  return { db, plan: db.prepare('EXPLAIN QUERY PLAN SELECT id,text FROM docs WHERE collection=? ORDER BY id').all(0), run: () => Array.from({length: 60}, (_, i) => query.all((i * 19) % 251)) };
}
function chunk(seed) { let x = seed; for (let j = 0; j < 350000; j++) x = (Math.imul(x, 1664525) + 1013904223) | 0; return x; }
async function concurrent(cooperative) {
  let previous = performance.now(), maxGap = 0, ticks = 0;
  const timer = setInterval(() => { const now = performance.now(); maxGap = Math.max(maxGap, now - previous); previous = now; ticks++; }, 5);
  let result = 1;
  try {
    for (let i = 0; i < 120; i++) { result = chunk(result); if (cooperative) await yieldNow(); }
    await sleep(12); // give heartbeat a chance to observe the blocked interval
    return { result, maxGap, ticks };
  } finally { clearInterval(timer); }
}
const median = xs => { const a = [...xs].sort((x,y) => x-y); return (a[Math.floor((a.length-1)/2)] + a[Math.ceil((a.length-1)/2)]) / 2; };
const orders = [['A1','A2','B'],['A2','B','A1'],['B','A1','A2'],['A2','A1','B'],['B','A2','A1'],['A1','B','A2']];
async function measure(fn) { const t = performance.now(); const value = await fn(); return { ms: performance.now()-t, value }; }
async function bench(name, a, b, normalize = x => x, extras = () => ({})) {
  const expected = normalize((await measure(a)).value);
  assert.deepEqual(normalize((await measure(b)).value), expected);
  const rounds = [];
  for (const order of orders) {
    const row = {};
    for (const label of order) {
      const {ms,value} = await measure(label === 'B' ? b : a);
      assert.deepEqual(normalize(value), expected);
      row[label] = { ms, ...extras(value) };
    }
    rounds.push(row);
  }
  const base = median(rounds.flatMap(r => [r.A1.ms, r.A2.ms]));
  const candidate = median(rounds.map(r => r.B.ms));
  const noise = rounds.map(r => Math.abs(r.A1.ms-r.A2.ms));
  const gain = median(rounds.map(r => (r.A1.ms+r.A2.ms)/2-r.B.ms));
  return { name, correctness: 'pass (20 executions)', baseline_ms: base, candidate_ms: candidate, speedup: base/candidate, aa_median_abs_ms: median(noise), aa_max_abs_ms: Math.max(...noise), paired_median_gain_ms: gain, timing_signal: Math.abs(gain) > Math.max(...noise) ? (gain > 0 ? 'faster' : 'slower') : 'inconclusive', rounds };
}
const a = database(false), b = database(true);
try {
  const results = [];
  results.push(await bench('ordered_dedup', dedupA, dedupB));
  results.push(await bench('sqlite_lookup', a.run, b.run));
  results.push(await bench('event_loop', () => concurrent(false), () => concurrent(true), x => x.result, x => ({heartbeat_max_gap_ms:x.maxGap, heartbeat_ticks:x.ticks})));
  const control = async () => { await sleep(25); return 42; };
  results.push(await bench('identical_wait_control', control, control));
  console.log(JSON.stringify({ node:process.version, sqlite:a.db.prepare('select sqlite_version() as version').get().version, platform:process.platform, arch:process.arch, available_parallelism:os.availableParallelism(), rounds:orders.length, sqlite_plans:{A:a.plan,B:b.plan}, results }, null, 2));
} finally { a.db.close(); b.db.close(); }
