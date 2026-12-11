"""Second pass: Amber, Red and crisis paths in the real app, the scar photo, downloads, profile and delete."""
import asyncio, datetime, http.server, threading, functools, pathlib, struct, zlib
from playwright.async_api import async_playwright

OUT = pathlib.Path(__file__).parent / 'out'
SHOTS = pathlib.Path(__file__).parent / 'shots'
errors = []

def png_bytes(w=60, h=40):
    raw = b''.join(b'\x00' + bytes([200, 120, 120]) * w for _ in range(h))
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw)) + chunk(b'IEND', b'')

def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(OUT)); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8766), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv

async def act(p, a, v=None, extra=None):
    await p.evaluate("([a, v, pj]) => { const b = document.createElement('button'); b.dataset.a = a; if (v != null) b.dataset.v = v; if (pj) b.dataset.p = pj; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }", [a, v, extra])
    await p.wait_for_timeout(500)

async def scr(p):
    return await p.evaluate("() => { const s = [...document.querySelectorAll('.scr')].filter(x => !x.classList.contains('leaving')).pop(); return s ? s.getAttribute('aria-label') : null; }")

async def click(p, sel, wait=450):
    el = p.locator(sel).first; await el.scroll_into_view_if_needed(); await el.click(); await p.wait_for_timeout(wait)

async def body_check(p, yes=(), cs_photo=False):
    await act(p, 'startBody'); await p.wait_for_timeout(300)
    await click(p, '[data-a=mapGo][data-v="all"]')
    for _ in range(20):
        if await p.locator('[data-a=resultClose]').count() or await scr(p) in ('Please get medical care now.',):
            break
        for kind in ('pad', 'clots'):
            if await p.locator(f'[data-a=ansN][data-k={kind}]').count():
                await click(p, f'[data-a=ansN][data-k={kind}][data-v="0"]', 150)
        for _pass in range(3):
            qs = await p.locator('[data-a=ans]').all()
            keys = []
            for q in qs:
                k = await q.get_attribute('data-k')
                if k not in keys: keys.append(k)
            for k in keys:
                v = 'yes' if k in yes else 'no'
                loc = p.locator(f'[data-a=ans][data-k={k}][data-v={v}]')
                if await loc.count() and await loc.first.get_attribute('aria-pressed') != 'true': await loc.first.click(); await p.wait_for_timeout(150)
        if cs_photo and await p.locator('[data-a=pickPhoto]').count():
            await p.set_input_files('#photo-in', files=[{'name': 'scar.png', 'mimeType': 'image/png', 'buffer': png_bytes()}])
            await p.wait_for_timeout(700); cs_photo = False
            print('  photo preview shown:', await p.locator('img.thumb').count() > 0)
        if await p.locator('[data-a=stepNext]:not([disabled])').count():
            await click(p, '[data-a=stepNext]', 500)
        elif await p.locator('[data-a=stepSkip]').count():
            await click(p, '[data-a=stepSkip]', 500)
        else:
            break
    await p.wait_for_timeout(2200)

async def main():
    srv = serve()
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, accept_downloads=True)
        p = await ctx.new_page()
        p.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
        p.on('console', lambda m: errors.append('CONSOLE ' + m.text) if m.type == 'error' else None)
        await p.goto('http://127.0.0.1:8766/index.html'); await p.wait_for_timeout(800)
        # quick onboarding: C-section, 45 days ago, skip most steps
        await click(p, '[data-a=obStart]'); await click(p, '[data-a=obNext][data-v="1"]')
        await p.fill('[data-in=obName]', 'Meena'); await p.dispatch_event('[data-in=obName]', 'input')
        d = (datetime.date.today() - datetime.timedelta(days=45)).isoformat()
        await p.fill('[data-in=obDate]', d); await p.dispatch_event('[data-in=obDate]', 'input')
        await click(p, '[data-a=obType][data-v=cs]'); await click(p, '[data-a=obNext][data-v="2"]'); await click(p, '[data-a=obSkip][data-v="3"]')
        await click(p, '[data-a=consent]'); await click(p, '[data-a=obNext][data-v="4"]'); await click(p, '[data-a=obFinish][data-v=home]', 800)
        # AMBER: a bulge near the scar, with a scar photo
        await body_check(p, yes=('bulge',), cs_photo=True)
        print('amber result:', await scr(p)); await p.screenshot(path=str(SHOTS / '30_amber.png'))
        await click(p, '[data-a=bookDoc]', 600); await p.screenshot(path=str(SHOTS / '31_booking.png'))
        print('booking sheet links:', await p.locator('.sheet a[href*="esanjeevani"]').count(), 'esanjeevani')
        await click(p, '.sheet [data-a=closeSheet]')
        await click(p, '[data-a=addSummary]'); await click(p, '[data-a=remind2]')
        await click(p, '[data-a=hospital]', 600)
        print('maps link:', await p.locator('.sheet a[href*="google.com/maps"]').first.get_attribute('href'))
        await click(p, '.sheet [data-a=closeSheet]')
        # score is capped at 69 with an open Amber finding
        await act(p, 'tab', 'home'); sc = await p.evaluate("() => { const g = document.querySelector('.gauge[data-to]'); return g && g.dataset.to; }")
        print('home score with amber (needs a mood log first, so may be starter):', sc)
        await act(p, 'moodPick', 'great'); await click(p, '[data-a=saveMood]', 800); await act(p, 'doneHome')
        sc = await p.evaluate("() => { const g = document.querySelector('.hero .gauge[data-to]'); return g && g.dataset.to; }")
        print('score after mood with amber open (cap 69):', sc)
        # doctor summary includes the finding and the photo; download it
        await act(p, 'go', 'doctor'); await p.screenshot(path=str(SHOTS / '32_doctor.png'))
        print('summary has photo:', await p.locator('.report img').count(), '| findings:', await p.locator('.report b').count())
        async with p.expect_download() as dl: await click(p, '[data-a=pdf]')
        f = await dl.value; print('summary download:', f.suggested_filename)
        # RED: chest pain
        await body_check(p, yes=('chestPain',))
        print('red result:', await scr(p)); await p.screenshot(path=str(SHOTS / '33_red.png'))
        await click(p, '[data-a=call][data-v="108"]', 500); print('108 link:', await p.locator('.sheet a[href="tel:108"]').count()); await click(p, '.sheet [data-a=closeSheet]')
        await click(p, '[data-a=alertRahul]', 600); await p.screenshot(path=str(SHOTS / '34_red_alert_family.png'))
        print('alert family without phone →', await scr(p))
        await act(p, 'tab', 'home')
        sc = await p.evaluate("() => { const g = document.querySelector('.hero .gauge[data-to]'); return g && g.dataset.to; }")
        print('score with red open (cap 39):', sc)
        # CRISIS: mood check question 10
        await act(p, 'go', 'mcIntro'); await click(p, '[data-a=mcStart]')
        for i in range(10): await click(p, '[data-a=mcAns][data-v="2"]' if i == 9 else '[data-a=mcAns][data-v="1"]', 700)
        print('crisis screen:', await scr(p)); await p.screenshot(path=str(SHOTS / '35_crisis.png'))
        await click(p, '[data-a=call][data-v=tm]', 500); print('14416 link:', await p.locator('.sheet a[href="tel:14416"]').count()); await click(p, '.sheet [data-a=closeSheet]')
        await click(p, '[data-a=call][data-v=partner]', 500); print('partner without number opens:', await p.locator('.sheet h2').first.inner_text()); await click(p, '.sheet [data-a=closeSheet]')
        await act(p, 'crisisClose'); await act(p, 'tab', 'home'); await p.screenshot(path=str(SHOTS / '36_home_paused.png'))
        print('home shows paused score:', await p.locator('.gauge:not([data-to])').count() > 0)
        # reminders calendar file
        await act(p, 'go', 'reminders')
        async with p.expect_download() as dl: await click(p, '[data-a=icsAll]')
        f = await dl.value; path = await f.path(); ics = open(path).read()
        print('calendar file:', f.suggested_filename, '| events:', ics.count('BEGIN:VEVENT'), '| has RRULE:', 'RRULE' in ics)
        # appointment
        await act(p, 'go', 'careplan'); await click(p, '[data-a=apAdd]')
        await p.fill('[data-in=apF][data-k=what]', 'Postnatal check-up'); await p.dispatch_event('[data-in=apF][data-k=what]', 'input')
        await click(p, '[data-a=apSave]', 600); print('appointments listed:', await p.locator('a[aria-label="Add to Google Calendar"]').count())
        # ASHA visit
        await act(p, 'go', 'asha', '{"n":42}'); await p.fill('[data-in=avBy]', 'Sunita'); await p.dispatch_event('[data-in=avBy]', 'input')
        await click(p, '[data-a=avT][data-v=signs]'); await click(p, '[data-a=avSave]', 600)
        await act(p, 'go', 'careplan'); await p.screenshot(path=str(SHOTS / '37_careplan.png'))
        # employer code
        await act(p, 'go', 'plans'); await p.fill('[data-in=plCode]', 'mf-plus-test'); await p.dispatch_event('[data-in=plCode]', 'input')
        await click(p, '[data-a=plApply]', 600); print('plan now:', await p.locator('.card.deep h2').first.inner_text())
        # profile: change delivery date, then data export and delete
        await act(p, 'go', 'profile')
        d2 = (datetime.date.today() - datetime.timedelta(days=60)).isoformat()
        await p.fill('[data-in=pfDate]', d2); await p.dispatch_event('[data-in=pfDate]', 'input'); await click(p, '[data-a=pfDone]', 600)
        await act(p, 'tab', 'me'); print('me header:', await p.locator('.card .muted').first.inner_text())
        async with p.expect_download() as dl: await click(p, '[data-a=dl]')
        f = await dl.value; print('data export:', f.suggested_filename)
        await click(p, '[data-a=del]'); await click(p, '[data-a=delNow]', 900)
        print('after delete:', await scr(p), '| stored:', await p.evaluate("() => localStorage.getItem('mothersfirst.app.v1')"))
        await b.close()
    srv.shutdown()
    print('\nERRORS:', len(errors))
    for e in errors[:30]: print(' ', e)

asyncio.run(main())
