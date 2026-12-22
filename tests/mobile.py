"""Run from the repository root with Python 3 and Playwright installed."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory='allergy-checker'))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
out = Path('docs')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    context = browser.new_context(viewport={'width':390,'height':844}, locale='en-GB', timezone_id='Europe/London')
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.clock.set_fixed_time('2026-04-15T12:30:00Z')
    page.set_default_timeout(5000)
    page.goto(url)
    page.evaluate('navigator.serviceWorker.ready.then(() => true)')
    page.click('#settingsBtn')
    for item in ['Milk', 'Sesame']:
        page.click(f'[data-add="{item}"]')
    page.click('#backBtn')
    for meal, name, ingredients in [
        ('breakfast','Pear porridge','Oats, pear, water'),
        ('lunch','Sample roll','Flour, whey powder, yeast. May contain sesame.'),
        ('snacks','Rice crackers','Rice. May contain sesame.')]:
        page.click(f'[data-meal="{meal}"]')
        page.click('#addText')
        page.fill('#fName', name)
        page.fill('#fIngr', ingredients)
        if meal == 'lunch':
            assert 'Sesame' in page.inner_text('#fResult')
            assert 'whey' in page.inner_text('#fResult')
        page.click('#fSave')
        page.click('#backBtn')
    page.click('#logItch')
    page.click('[data-v="1"]')
    page.click('#itchSave')
    page.click('#vomNo')
    page.wait_for_selector('#toast', state='hidden')
    def capture(name):
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=str(out / (name+'.png')), animations='disabled')
    capture('diary')
    page.click('.report-cta')
    page.wait_for_selector('#shareBtn')
    capture('report')
    page.wait_for_function("!!navigator.serviceWorker.controller")
    context.set_offline(True)
    page.reload()
    page.wait_for_selector('#shareBtn')
    assert 'Sample roll' in page.inner_text('#view')
    assert 'May contain Sesame' in page.inner_text('#view')
    assert not errors, errors
    browser.close()
server.shutdown()
print('Mobile diary, report and offline reload passed')
