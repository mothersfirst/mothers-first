"""Checks the three-scheme integration: Schemes screen, call sheets, steps, MoodPulse and RedFlag hooks."""
import asyncio, pathlib, http.server, threading, functools
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).parent / 'out'; SHOTS = pathlib.Path(__file__).parent / 'shots'; SHOTS.mkdir(exist_ok=True)
errors = []
def act(a, v=''):
    return f"() => {{ const b = document.createElement('button'); b.dataset.a = '{a}'; b.dataset.v = '{v}'; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }}"
def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(OUT)); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8767), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv
async def main():
    srv = serve()
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        p = await ctx.new_page()
        p.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
        p.on('console', lambda m: errors.append('CONSOLE ' + m.text) if m.type == 'error' else None)
        await p.goto('http://127.0.0.1:8767/index.html'); await p.wait_for_timeout(900)
        await p.evaluate(act('qt', 'home')); await p.wait_for_timeout(900); await p.evaluate(act('go', 'schemes')); await p.wait_for_timeout(900)
        txt = await p.locator('.scr').last.inner_text()
        for must in ['SUMAN', 'Tele-MANAS', '1800-180-1104', 'Why these two', 'bundled with RedFlag Radar']:
            if must not in txt: errors.append('missing on schemes: ' + must)
        for bad in ['PMMVY', 'JSSK', 'eSanjeevani', 'ABHA', 'JSY', 'myScheme', 'POSHAN', 'Anganwadi']:
            if bad in txt: errors.append('should be gone: ' + bad)
        print('scheme cards:', await p.locator('.scr [id^=sch-]').count())
        await p.screenshot(path=str(SHOTS / 'sch_01_top.png'))
        for i, id_ in enumerate(['suman', 'tm']):
            await p.locator(f'#sch-{id_}').scroll_into_view_if_needed(); await p.wait_for_timeout(250)
            await p.locator(f'#sch-{id_}').screenshot(path=str(SHOTS / f'sch_card_{id_}.png'))
        # tick a step and check the count updates
        await p.locator('[data-a=ckT][data-v=st_tm_saved]').first.click(); await p.wait_for_timeout(400)
        print('tm saved pressed:', await p.locator('[data-a=ckT][data-v=st_tm_saved]').first.get_attribute('aria-pressed'))
        # call sheets show the number and a real tel: link
        for v, num in [('102', '102'), ('suman', '18001801104'), ('tm2', '18008914416')]:
            await p.evaluate(act('call', v)); await p.wait_for_timeout(500)
            href = await p.locator('.sheet a[href^="tel:"]').first.get_attribute('href')
            print('call', v, href)
            if href != 'tel:' + num: errors.append(f'bad tel for {v}: {href}')
            await p.keyboard.press('Escape'); await p.wait_for_timeout(300)
        # Hindi
        await p.evaluate(act('langToggle')); await p.wait_for_timeout(600)
        hi = await p.locator('.scr').last.inner_text()
        print('hindi has सुमन:', 'सुमन' in hi, '| टेली-मानस:', 'टेली-मानस' in hi, '| पोषण 2.0 gone:', 'पोषण 2.0' not in hi)
        if 'पोषण 2.0' in hi: errors.append('POSHAN still in Hindi schemes')
        await p.evaluate("() => window.scrollTo(0,0)"); await p.screenshot(path=str(SHOTS / 'sch_02_hindi.png'))
        await p.evaluate(act('langToggle')); await p.wait_for_timeout(300)
        # MoodPulse: amber mood check result shows Tele-MANAS card
        await p.evaluate(act('qt', 'ma')); await p.wait_for_timeout(2600)
        mt = await p.locator('.scr').last.inner_text(); print('mood result has Tele-MANAS card:', 'Talk to Tele-MANAS' in mt)
        if 'Talk to Tele-MANAS' not in mt: errors.append('no Tele-MANAS on amber mood result')
        await p.screenshot(path=str(SHOTS / 'sch_03_mood.png'))
        # Reminders list shows the take-home ration reminder, not PMMVY
        await p.evaluate(act('go', 'reminders')); await p.wait_for_timeout(700)
        rt = await p.locator('.scr').last.inner_text(); print('reminders: THR gone', 'take-home ration' not in rt, '| PMMVY gone', 'PMMVY' not in rt)
        if 'take-home ration' in rt: errors.append('ration reminder still listed')
        # Nourish shows Find my Anganwadi
        await p.evaluate(act('go', 'nourish')); await p.wait_for_timeout(700)
        nt = await p.locator('.scr').last.inner_text(); print('nourish: no Anganwadi/ASHA', 'Anganwadi' not in nt and 'ASHA' not in nt)
        if 'Anganwadi' in nt or 'ASHA' in nt: errors.append('Nourish still mentions Anganwadi/ASHA')
        # Counsel has toll-free Tele-MANAS and no eSanjeevani
        await p.evaluate(act('go', 'counsel')); await p.wait_for_timeout(700)
        ct = await p.locator('.scr').last.inner_text(); print('counsel: tm2', '1-800-891-4416' in ct, '| eSanjeevani gone', 'eSanjeevani' not in ct)
        # Amber body result shows the SUMAN card
        await p.evaluate(act('qt', 'ba')); await p.wait_for_timeout(3500)
        bt = await p.locator('.scr').last.inner_text(); print('amber body result: hospital card', 'Send my check to' in bt, '| SUMAN', 'SUMAN' in bt)
        if 'Send my check to' not in bt: errors.append('no hospital communicator on amber result')
        await p.screenshot(path=str(SHOTS / 'sch_04_amber.png'), full_page=False)
        await p.evaluate(act('qt', 'br')); await p.wait_for_timeout(3500)
        rt2 = await p.locator('.scr').last.inner_text(); print('red result: SUMAN line', 'SUMAN makes this care free' in rt2, "| I'm coming", "I'm coming" in rt2)
        if "I'm coming" not in rt2: errors.append('no hospital button on red result')
        await b.close()
    srv.shutdown()
    print('\nERRORS:', len(errors)); [print(' ', e) for e in errors]
asyncio.run(main())
