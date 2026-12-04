'use strict';
const $ = id => document.getElementById(id);
const ids = Array.from({length:128}, (_, i) => i * 7919);
const records = Array.from({length:10000}, (_, i) => `Record ${i}: synthetic document ${i % 317}`);
const pageSize = 100;
const median = xs => { const s = [...xs].sort((a,b)=>a-b); return (s[Math.floor((s.length-1)/2)]+s[Math.ceil((s.length-1)/2)])/2; };
const orders = [['A1','A2','B'],['A2','B','A1'],['B','A1','A2'],['A2','A1','B'],['B','A2','A1'],['A1','B','A2']];
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
const equal = (a,b) => { if(JSON.stringify(a)!==JSON.stringify(b)) throw Error('Result mismatch'); };
const native = window.__TAURI__?.core?.invoke;
let page=0, paged=false, busy=false;
function render(usePages, index=0) {
  paged=usePages; page=index;
  const start=usePages ? index*pageSize : 0;
  const end=usePages ? Math.min(start+pageSize,records.length) : records.length;
  const frag=document.createDocumentFragment();
  for(let i=start;i<end;i++){const el=document.createElement('div');el.textContent=records[i];frag.append(el);}
  $('rows').replaceChildren(frag); $('rows').scrollTop=0;
  $('page').textContent=`${start+1}–${end} of ${records.length}`;
  $('prev').disabled=busy||!usePages||index===0; $('next').disabled=busy||!usePages||end===records.length;
  return [...$('rows').children].map(el=>el.textContent);
}
$('prev').onclick=()=>render(true,page-1); $('next').onclick=()=>render(true,page+1);
async function measure(fn){const start=performance.now();const result=await fn();return {ms:performance.now()-start,...result};}
async function bench(name,a,b,check){
  for(const f of [a,b])check(await f());
  const rounds=[];
  for(const order of orders){const row={};for(const label of order){await frame();const r=await measure(label==='B'?b:a);check(r);const {value,...metrics}=r;row[label]=metrics;}rounds.push(row);}
  const base=median(rounds.flatMap(r=>[r.A1.ms,r.A2.ms])), candidate=median(rounds.map(r=>r.B.ms));
  const noise=Math.max(...rounds.map(r=>Math.abs(r.A1.ms-r.A2.ms)));
  const gain=median(rounds.map(r=>(r.A1.ms+r.A2.ms)/2-r.B.ms));
  return {name,baseline_ms:base,candidate_ms:candidate,speedup:base/candidate,aa_max_abs_ms:noise,paired_median_gain_ms:gain,signal:Math.abs(gain)>noise?(gain>0?'faster':'slower'):'inconclusive',rounds};
}
async function domCase(usePages){
  const start=performance.now();const value=render(usePages);
  // Force a layout read, then wait for a frame opportunity. Not a paint or input-latency metric.
  const height=$('rows').scrollHeight;const layout_ms=performance.now()-start;
  await frame();return {value,layout_ms,rendered_nodes:value.length,scroll_height:height,paged:usePages};
}
async function domSuite(){
  const result=await bench('initial_DOM_population',()=>domCase(false),()=>domCase(true),r=>equal(r.value,r.paged?records.slice(0,pageSize):records));
  const visited=[];for(let i=0;i<Math.ceil(records.length/pageSize);i++)visited.push(...render(true,i));equal(visited,records);render(true,0);
  return [result,{name:'page_coverage',records:visited.length,status:'pass',note:'Pagination changes navigation; first-page latency is not whole-list rendering.'}];
}
const expected=ids.map(id=>(Math.imul(id,1664525)+1013904223)>>>0);
async function nativeSuite(){
  if(!native)throw Error('Native Tauri IPC not available');
  const ipc=await bench('IPC_sequential_vs_batch',async()=>{const value=[];for(const id of ids)value.push(await native('checksum_one',{id}));return {value,calls:ids.length};},async()=>({value:await native('checksum_batch',{ids}),calls:1}),r=>equal(r.value,expected));
  const reference=4290772992; // independent arithmetic oracle: 8 * sum(0..1048575) mod 2^32
  const run=async copy=>{const [value,kernel_us]=await native('allocation_workload',{copy});if(!Number.isSafeInteger(kernel_us)||kernel_us<0)throw Error('Invalid kernel timing');return {value,kernel_us};};
  const alloc=await bench('Rust_clone_vs_borrow',()=>run(true),()=>run(false),r=>equal(r.value,reference));
  return [ipc,alloc];
}
async function execute(suite){if(busy)return;busy=true;for(const id of ['run-dom','run-native','prev','next'])$(id).disabled=true;$('status').textContent='Running';try{const results=await suite();$('output').value=JSON.stringify({runtime:native?'tauri':'browser-only',user_agent:navigator.userAgent,hardware_concurrency:navigator.hardwareConcurrency,viewport:[innerWidth,innerHeight],timestamp:new Date().toISOString(),results},null,2);$('status').textContent='Complete';}catch(err){$('output').value='';$('status').textContent='Failed: '+err.message;}finally{busy=false;$('run-dom').disabled=false;$('run-native').disabled=!native;$('prev').disabled=!paged||page===0;$('next').disabled=!paged||(page+1)*pageSize>=records.length;}}
$('mode').textContent=native?'Native Tauri mode':'Browser-only mode — IPC and Rust disabled';$('run-native').disabled=!native;$('run-dom').onclick=()=>execute(domSuite);$('run-native').onclick=()=>execute(nativeSuite);render(true,0);
