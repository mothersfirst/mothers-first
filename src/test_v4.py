"""Version 4: watch connection demo. Home card, My watch, picker (iPhone/Android), animated connect,
alerts, family message, wrist mood + SOS, Hindi, and the real-user note."""
import asyncio, pathlib, http.server, threading, functools, sys
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).parent / 'out'; SHOTS = pathlib.Path(__file__).parent / 'shots' / 'v4'; SHOTS.mkdir(parents=True, exist_ok=True)
errors = []
def act(a, v=''):
    return f"() => {{ const b = document.createElement('button'); b.dataset.a = '{a}'; b.dataset.v = '{v}'; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }}"
def need(c, m):
    if not c: errors.append(m)
async def text(p): return await p.locator('.scr').last.inner_text()
async def full(p, name):
    h = await p.evaluate("() => { const s = [...document.querySelectorAll('.scr')].pop(); const b = s && s.querySelector('.scr-body'); return b ? b.scrollHeight + 160 : 844; }")
    await p.set_viewport_size({'width': 390, 'height': min(max(844, h), 5200)}); await p.wait_for_timeout(500)
    await p.screenshot(path=str(SHOTS / f'{name}.png')); await p.set_viewport_size({'width': 390, 'height': 844}); await p.wait_for_timeout(200)
async def main():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(OUT)); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8774), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2); p = await ctx.new_page()
        p.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
        p.on('console', lambda m: errors.append('CONSOLE ' + m.text) if m.type == 'error' else None)
        await p.goto('http://127.0.0.1:8774/index.html'); await p.wait_for_timeout(900)
        await p.click('[data-a=demo]'); await p.wait_for_timeout(1200)
        t = await text(p); need('woke 4 times' in t, 'home watch card missing'); await full(p, '01_home')
        await p.click('[data-a=go][data-v=watch]'); await p.wait_for_timeout(900)
        t = await text(p); print('watch screen:', 'Last night' in t, 'Watch alerts' in t, 'On her wrist' in t)
        need('Apple Watch' in t and 'Last night' in t and 'Feeds your Recovery Score' in t, 'watch screen content'); await full(p, '02_watch')
        await p.screenshot(path=str(SHOTS / '02b_watch_top.png'))
        # alerts
        for k in ('fever', 'sleep', 'fast'):
            await p.click(f'[data-a=wTry][data-v={k}]'); await p.wait_for_timeout(600); await p.screenshot(path=str(SHOTS / f'03_alert_{k}.png'))
            if k == 'sleep':
                await p.click('[data-a=wAskFamily]'); await p.wait_for_timeout(600); await p.screenshot(path=str(SHOTS / '04_family_msg.png'))
                await p.click('[data-a=wSent]'); await p.wait_for_timeout(400)
            elif k == 'fever':
                await p.click('[data-a=wBody]'); await p.wait_for_timeout(700); t = await text(p); top = await p.evaluate("() => window.__mfTest.R.stack.slice(-1)[0].name"); print('after body:', top, t[:120].replace(chr(10),' | ')); need(top == 'body', 'body check did not open')
                await p.evaluate(act('go', 'watch')); await p.wait_for_timeout(600)
            else:
                await p.click('.sheet [data-a=closeSheet]'); await p.wait_for_timeout(400)
        # wrist
        await p.locator('[data-a=wFace][data-v=great]').click(); await p.wait_for_timeout(400)
        m = await p.evaluate("() => (window.__mfTest4.S.moods.find(x => x.d === 0) || {}).mood"); need(m == 'great', f'wrist mood not logged: {m}')
        await p.locator('[data-a=wSOS]').click(); await p.wait_for_timeout(600); await p.screenshot(path=str(SHOTS / '05_sos.png'))
        await p.click('.sheet [data-a=closeSheet]'); await p.wait_for_timeout(400)
        # picker: iPhone then Android, connect a WHOOP
        await p.click('[data-a=go][data-v=wPick]'); await p.wait_for_timeout(700); await full(p, '06_pick_iphone')
        await p.click('[data-a=wOs][data-v=android]'); await p.wait_for_timeout(400); t = await text(p)
        need('Health Connect' in t and 'Samsung' in t and 'Apple Watch' not in t, 'android list wrong'); await full(p, '07_pick_android')
        await p.click('[data-a=wDev][data-v=whoop]'); await p.wait_for_timeout(900); await p.screenshot(path=str(SHOTS / '08_sync_mid.png'))
        await p.wait_for_timeout(3200); await p.screenshot(path=str(SHOTS / '09_sync_done.png'))
        need(await p.locator('[data-a=wDone]').count() == 1, 'sync did not finish')
        await p.click('[data-a=wDone]'); await p.wait_for_timeout(800); t = await text(p)
        need('WHOOP' in t and 'via Health Connect' in t, 'device not switched'); await p.screenshot(path=str(SHOTS / '10_watch_whoop.png'))
        stack = await p.evaluate("() => window.__mfTest.R.stack.map(x => x.name)"); print('stack after connect:', stack); need('wSync' not in stack and 'wPick' not in stack, 'picker left in back stack')
        # leaving mid-sync stops the timer
        await p.click('[data-a=go][data-v=wPick]'); await p.wait_for_timeout(500); await p.click('[data-a=wDev][data-v=garmin]'); await p.wait_for_timeout(300)
        await p.evaluate(act('back')); await p.wait_for_timeout(2600)
        top = await p.evaluate("() => window.__mfTest.R.stack.slice(-1)[0].name"); print('after back mid-sync:', top)
        # health screen + Me rows
        await p.evaluate(act('go', 'health')); await p.wait_for_timeout(700); t = await text(p); need('My watch' in t, 'health entry missing')
        await p.evaluate(act('go', 'me')); await p.wait_for_timeout(700); t = await text(p); need('Watch and health apps' in t, 'me row missing')
        # Hindi
        await p.evaluate("() => { const T = window.__mfTest; T.S.lang = 'hi'; T.R.stack = [{ name: 'home', p: {} }]; T.render(); }"); await p.wait_for_timeout(500)
        await p.evaluate(act('go', 'watch')); await p.wait_for_timeout(800); t = await text(p); need('कल रात' in t, 'hindi missing'); await full(p, '11_watch_hi')
        # a real user: picker reachable from health, watch shows the "coming" note
        ctx2 = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2); q = await ctx2.new_page()
        q.on('pageerror', lambda e: errors.append('PAGEERROR2 ' + str(e)))
        await q.goto('http://127.0.0.1:8774/index.html'); await q.wait_for_timeout(800)
        await q.evaluate("""() => { const T = window.__mfTest, S = T.S; S.onboarded = true; S.consent = true; S.role = 'mother'; S.profile.name = 'Asha'; S.profile.deliveryOff = -20; T.R.stack = [{ name: 'home', p: {} }]; T.render(); }""")
        await q.wait_for_timeout(600); t = await q.locator('.scr').last.inner_text(); need('woke 4 times' not in t, 'watch card shows for a real user')
        await q.evaluate(act('go', 'health')); await q.wait_for_timeout(600); await q.click('[data-a=go][data-v=wPick]'); await q.wait_for_timeout(500)
        await q.click('[data-a=wDev][data-v=apple]'); await q.wait_for_timeout(4200); await q.click('[data-a=wDone]'); await q.wait_for_timeout(700)
        t = await q.locator('.scr').last.inner_text(); need('Coming in the phone app' in t, 'real-user note missing'); await q.screenshot(path=str(SHOTS / '12_real_user.png'))
        await b.close()
    srv.shutdown()
    print('\nERRORS:' if errors else '\nALL GOOD'); [print(' -', e) for e in errors]; sys.exit(1 if errors else 0)
asyncio.run(main())
