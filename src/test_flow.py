"""End-to-end test of the Mothers First app in Chromium (phone size)."""
import asyncio, json, sys, datetime, http.server, threading, functools, pathlib
from playwright.async_api import async_playwright

OUT = pathlib.Path(__file__).parent / 'out'
SHOTS = pathlib.Path(__file__).parent / 'shots'; SHOTS.mkdir(exist_ok=True)
errors = []

def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(OUT))
    h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

async def click(p, sel, wait=450):
    el = p.locator(sel).first
    await el.scroll_into_view_if_needed()
    await el.click()
    await p.wait_for_timeout(wait)

async def shot(p, name):
    await p.screenshot(path=str(SHOTS / f'{name}.png'))

async def scr(p):
    return await p.evaluate("() => { const s = [...document.querySelectorAll('.scr')].filter(x => !x.classList.contains('leaving')).pop(); return s ? s.getAttribute('aria-label') : null; }")

async def body_check_all_no(p):
    # body map → "I feel fine" path, then answer every question with No and skip optional steps
    await p.wait_for_timeout(500)
    btns = await p.locator('[data-a=mapGo]').all()
    vs = [await b.get_attribute('data-v') for b in btns]
    await click(p, '[data-a=mapGo][data-v="fine"]' if 'fine' in vs else '[data-a=mapGo]')
    for _ in range(14):
        name = await scr(p)
        if await p.locator('[data-a=ans][data-v=no]').count():
            for b in await p.locator('[data-a=ans][data-v=no]').all():
                await b.click(); await p.wait_for_timeout(120)
        if await p.locator('[data-a=stepSkip]').count() and not await p.locator('[data-a=ans]').count():
            await click(p, '[data-a=stepSkip]', 600)
        elif await p.locator('[data-a=stepNext]').count():
            await click(p, '[data-a=stepNext]', 600)
        else:
            break
        if await p.locator('[data-a=resultClose]').count():
            break
    await p.wait_for_timeout(2200)

async def main():
    srv = serve()
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True)
        p = await ctx.new_page()
        p.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
        p.on('console', lambda m: errors.append('CONSOLE ' + m.text) if m.type == 'error' else None)
        await p.goto('http://127.0.0.1:8765/index.html'); await p.wait_for_timeout(900)
        print('start screen:', await scr(p)); await shot(p, '01_splash')
        # ---- onboarding
        await click(p, '[data-a=obStart]')
        await click(p, '[data-a=obNext][data-v="1"]')
        await p.fill('[data-in=obName]', 'Asha'); await p.dispatch_event('[data-in=obName]', 'input')
        d = (datetime.date.today() - datetime.timedelta(days=20)).isoformat()
        await p.fill('[data-in=obDate]', d); await p.dispatch_event('[data-in=obDate]', 'input')
        await click(p, '[data-a=obType][data-v=cs]')
        await shot(p, '02_onb2')
        await click(p, '[data-a=obNext][data-v="2"]')
        await click(p, '[data-a=obWork][data-v=yes]')
        await click(p, '[data-a=obNext][data-v="3"]')
        await click(p, '[data-a=consent]')
        await shot(p, '03_onb4')
        await click(p, '[data-a=obNext][data-v="4"]')
        await click(p, '[data-a=obFinish][data-v=home]', 900)
        print('after onboarding:', await scr(p)); await shot(p, '04_home_new')
        # ---- daily mood
        await click(p, '.starter [data-a=moodPick]')
        await click(p, '[data-a=draftMood][data-v=okay]')
        await click(p, '[data-a=draftSleep][data-v="56"]')
        await click(p, '[data-a=draftTag][data-v=tired]')
        await click(p, '[data-a=saveMood]', 900)
        print('after mood:', await scr(p))
        await click(p, '[data-a=doneHome]', 700)
        # ---- body check
        await click(p, '.starter [data-a=startBody]')
        await body_check_all_no(p)
        print('after body check:', await scr(p)); await shot(p, '05_body_result')
        if await p.locator('[data-a=doneHome]').count(): await click(p, '[data-a=doneHome]', 900)
        else: await click(p, '[data-a=resultClose]', 900)
        await shot(p, '06_home_score')
        score = await p.evaluate("() => { const g = document.querySelector('.hero .gauge'); return g ? g.dataset.to : null; }")
        print('hero score:', score)
        # ---- score screen
        await click(p, '.hero-card', 900); await shot(p, '07_score'); print('score screen:', await scr(p))
        await click(p, '[data-a=back]')
        # ---- reload keeps data
        await p.wait_for_timeout(700)
        await p.reload(); await p.wait_for_timeout(1000)
        print('after reload:', await scr(p), '| greeting:', await p.locator('.greet h1').inner_text())
        # ---- every new screen
        for name in ['me', 'profile', 'reminders', 'careplan', 'asha', 'schemes', 'work', 'plans', 'partners', 'rulesDoc', 'about', 'counsel', 'family', 'doctor', 'nourish', 'rebuild', 'mood', 'body', 'alerts', 'help', 'needHelp', 'familyTalk']:
            await p.evaluate(f"() => {{ const b = document.createElement('button'); b.dataset.a = 'go'; b.dataset.v = '{name}'; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }}")
            await p.wait_for_timeout(500)
            await shot(p, f'10_{name}')
            print('  screen', name, '->', await scr(p))
        # ---- mood check (10 questions)
        await p.evaluate("() => { const b = document.createElement('button'); b.dataset.a = 'go'; b.dataset.v = 'mcIntro'; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }")
        await p.wait_for_timeout(500); await click(p, '[data-a=mcStart]')
        for i in range(10):
            await click(p, '[data-a=mcAns][data-v="1"]' if i < 9 else '[data-a=mcAns][data-v="0"]', 700)
        print('mood check result:', await scr(p)); await shot(p, '11_mood_result')
        # ---- family mode set-up and message sheet
        await p.evaluate("() => { const b = document.createElement('button'); b.dataset.a = 'go'; b.dataset.v = 'family'; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }")
        await p.wait_for_timeout(500)
        await click(p, '[data-a=famAdd]', 600)
        await p.fill('[data-in=fcName]', 'Rohan'); await p.dispatch_event('[data-in=fcName]', 'input')
        await p.fill('[data-in=fcPhone]', '9876543210'); await p.dispatch_event('[data-in=fcPhone]', 'input')
        await click(p, '[data-a=famSave]', 600); await shot(p, '12_family_contacts')
        await click(p, '[data-a=tellFamily][data-v=down]', 700); await shot(p, '13_message')
        href = await p.evaluate("() => [...document.querySelectorAll('.sheet a')].map(a => a.href).find(h => h.includes('wa.me')) || ''")
        print('whatsapp link:', href[:160])
        await click(p, '.sheet [data-a=closeSheet]')
        # ---- call sheet
        await p.evaluate("() => { const b = document.createElement('button'); b.dataset.a = 'call'; b.dataset.v = 'tm'; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }")
        await p.wait_for_timeout(500)
        print('tel link:', await p.locator('a[href^="tel:"]').first.get_attribute('href')); await shot(p, '14_call')
        await click(p, '.sheet [data-a=closeSheet]')
        # ---- Hindi
        await p.evaluate("() => { const b = document.createElement('button'); b.dataset.a = 'langToggle'; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }")
        await p.wait_for_timeout(500)
        await p.evaluate("() => { const b = document.createElement('button'); b.dataset.a = 'tab'; b.dataset.v = 'home'; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }")
        await p.wait_for_timeout(600); await shot(p, '15_home_hindi')
        await p.evaluate("() => { const b = document.createElement('button'); b.dataset.a = 'go'; b.dataset.v = 'schemes'; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }")
        await p.wait_for_timeout(500); await shot(p, '16_schemes_hindi')
        await p.evaluate("() => { const b = document.createElement('button'); b.dataset.a = 'langToggle'; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }")
        await p.wait_for_timeout(400)
        # ---- next day / next week: move the saved day back and reload
        await p.wait_for_timeout(700)
        saved = await p.evaluate("() => JSON.parse(localStorage.getItem('mothersfirst.app.v1'))")
        print('saved: onboarded', saved['onboarded'], 'moods', len(saved['moods']), 'cur', bool(saved['cur']), 'savedDay', saved['savedDay'])
        await p.evaluate("() => { const o = JSON.parse(localStorage.getItem('mothersfirst.app.v1')); o.savedDay -= 8; localStorage.setItem('mothersfirst.app.v1', JSON.stringify(o)); }")
        await p.reload(); await p.wait_for_timeout(1000)
        st = await p.evaluate("() => { const o = JSON.parse(localStorage.getItem('mothersfirst.app.v1')); return { hist: o.scoreHist, weeks: o.scoreWeeks, body: o.bodyHist.length, cur: !!o.cur, moodD: o.moods.map(m => m.d), birth: o.profile.deliveryOff, nut: o.nut.hist.length }; }")
        print('after 8 days:', st); await shot(p, '17_home_week_later')
        await click(p, '.hero-card, .starter [data-a]', 800); await shot(p, '18_score_later')
        # ---- demo mode and back
        await p.evaluate("() => { const b = document.createElement('button'); b.dataset.a = 'tab'; b.dataset.v = 'me'; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }")
        await p.wait_for_timeout(500)
        await click(p, '[data-a=openQT]', 600)
        await click(p, '.sheet [data-a=qt][data-v=br]', 2600)
        print('demo red result:', await scr(p)); await shot(p, '19_demo_red')
        await p.evaluate("() => { const b = document.createElement('button'); b.dataset.a = 'exitDemo'; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }")
        await p.wait_for_timeout(700)
        print('after exit demo greeting:', await p.locator('.greet h1').inner_text())
        # ---- laptop view
        await p.set_viewport_size({'width': 1366, 'height': 820}); await p.wait_for_timeout(600); await shot(p, '20_laptop')
        await b.close()
    srv.shutdown()
    print('\nERRORS:', len(errors))
    for e in errors[:40]: print(' ', e)

asyncio.run(main())
