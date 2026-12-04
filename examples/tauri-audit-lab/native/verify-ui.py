"""Optional Playwright contract test. All native calls here are mocked; no timings are evidence."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

UI = Path(__file__).resolve().parent / 'ui'
MOCK = '''window.calls={one:0,batch:0,alloc:0};
window.__TAURI__={core:{invoke:async (name,args)=>{
const checksum=x=>(Math.imul(x,1664525)+1013904223)>>>0;
if(name==='checksum_one'){calls.one++;return checksum(args.id);}
if(name==='checksum_batch'){calls.batch++;return args.ids.map(checksum);}
if(name==='allocation_workload'){calls.alloc++;return [4290772992,1];}
throw Error('unknown command');}}};'''

with sync_playwright() as pw:
    options = {'headless': True}
    if os.environ.get('CHROMIUM_PATH'):
        options['executable_path'] = os.environ['CHROMIUM_PATH']
    browser = pw.chromium.launch(**options)
    print('Chromium:', browser.version)
    def page_for(mock=None):
        page = browser.new_page()
        html = (UI / 'index.html').read_text(encoding='utf-8')
        page.set_content(html.replace('<script src="lab.js" defer></script>', ''))
        if mock:
            page.evaluate(mock)
        page.add_script_tag(content=(UI / 'lab.js').read_text(encoding='utf-8'))
        return page
    page = page_for()
    assert page.locator('#run-native').is_disabled()
    print('PASS browser-only native button disabled')
    page.close()
    page = page_for(MOCK)
    page.locator('#run-native').click()
    page.wait_for_function("document.querySelector('#status').textContent === 'Complete'", timeout=20000)
    result = json.loads(page.locator('#output').input_value())
    assert [r['name'] for r in result['results']] == ['IPC_sequential_vs_batch', 'Rust_clone_vs_borrow']
    assert all(len(r['rounds']) == 6 for r in result['results'])
    assert page.evaluate('calls') == {'one':1664,'batch':7,'alloc':20}
    print('PASS mock invocation names, argument and response contracts, six rounds and expected call counts')
    page.close()
    page = page_for(MOCK.replace('4290772992','0'))
    page.locator('#run-native').click()
    page.wait_for_function("document.querySelector('#status').textContent.startsWith('Failed:')")
    assert page.locator('#output').input_value() == ''
    assert page.locator('#run-native').is_enabled()
    print('PASS incorrect checksum rejected and controls restored')
    page.close()
    page = page_for("window.__TAURI__={core:{invoke:async()=>{throw Error('intentional mock failure')}}}")
    page.locator('#run-native').click()
    page.wait_for_function("document.querySelector('#status').textContent.startsWith('Failed:')")
    assert page.locator('#output').input_value() == ''
    assert page.locator('#run-native').is_enabled()
    print('PASS rejected invocation and UI recovery')
    browser.close()
print('No native backend or IPC timing was measured.')
