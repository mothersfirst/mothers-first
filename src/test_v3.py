"""Version 3 checks: mood diary screen, the doctor PDF (real PDF bytes, page images), Hindi,
survey card/pill/code/switch, opt-in anonymous sharing (consent sheet, what is posted)."""
import asyncio, pathlib, http.server, threading, functools, json, base64, re, sys
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).parent / 'out'; SHOTS = pathlib.Path(__file__).parent / 'shots' / 'v3'; SHOTS.mkdir(parents=True, exist_ok=True)
errors = []
def act(a, v=''):
    return f"() => {{ const b = document.createElement('button'); b.dataset.a = '{a}'; b.dataset.v = '{v}'; document.querySelector('#host').appendChild(b); b.click(); b.remove(); }}"
def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(OUT)); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8773), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv
def need(cond, msg):
    if not cond: errors.append(msg)
async def text(p): return await p.locator('.scr').last.inner_text()
async def shot(p, name): await p.screenshot(path=str(SHOTS / f'{name}.png'))
async def full(p, name):
    h = await p.evaluate("() => { const s = [...document.querySelectorAll('.scr')].pop(); const b = s && s.querySelector('.scr-body'); return b ? b.scrollHeight + 160 : 844; }")
    await p.set_viewport_size({'width': 390, 'height': min(max(844, h), 5200)}); await p.wait_for_timeout(500)
    await shot(p, name); await p.set_viewport_size({'width': 390, 'height': 844}); await p.wait_for_timeout(200)

PDF_JS = """async () => { const blob = await window.__mfTest3.diaryPdf(); const buf = new Uint8Array(await blob.arrayBuffer());
  let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); return btoa(s); }"""

async def get_pdf(p, name):
    b64 = await p.evaluate(PDF_JS); data = base64.b64decode(b64); path = SHOTS / name; path.write_bytes(data); return path, data

async def main():
    srv = serve()
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        # ---------------- demo mother
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, accept_downloads=True); p = await ctx.new_page()
        p.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
        p.on('console', lambda m: errors.append('CONSOLE ' + m.text) if m.type == 'error' else None)
        await p.goto('http://127.0.0.1:8773/index.html'); await p.wait_for_timeout(900)
        await p.click('[data-a=demo]'); await p.wait_for_timeout(1200)
        t = await text(p); need('Survey · 40% off' not in t, 'survey shows in demo / with no URL')
        await p.evaluate(act('go', 'mood')); await p.wait_for_timeout(800)
        t = await text(p); print('mood has diary entry:', 'My mood diary' in t); need('My mood diary' in t, 'no diary entry on MoodPulse')
        await full(p, '01_moodpulse_demo')
        await p.click('[data-a=go][data-v=moodDiary]'); await p.wait_for_timeout(800)
        t = await text(p); print('diary:', 'Calendar' in t, 'Mood checks' in t, 'Download PDF' in t)
        need('Calendar' in t and 'Download PDF' in t and 'Score 10 / 30' in t, 'diary content missing')
        await full(p, '02_diary_30')
        dd = await p.evaluate("() => { const d = window.__mfTest3.diaryData(30); return { n: d.moods.length, c: d.checks.length, good: d.good, low: d.low, sleep: d.sleep, from: d.from }; }")
        print('diary data 30:', dd)
        await p.click('[data-a=dyRange][data-v="0"]'); await p.wait_for_timeout(500)
        dda = await p.evaluate("() => { const d = window.__mfTest3.diaryData(0); return { n: d.moods.length, c: d.checks.length, from: d.from }; }"); print('diary all:', dda)
        need(dda['from'] == -42, 'all range should start at birth')
        await full(p, '03_diary_all')
        # tap a day in the calendar
        await p.locator('svg g[data-a=moodDay]').nth(10).click(); await p.wait_for_timeout(600); await shot(p, '04_day_sheet')
        await p.keyboard.press('Escape'); await p.wait_for_timeout(500)
        # PDF
        path, data = await get_pdf(p, 'diary_demo_all.pdf')
        print('pdf bytes:', len(data), data[:8], data[-6:])
        need(data.startswith(b'%PDF-1.4') and data.rstrip().endswith(b'%%EOF'), 'pdf header/trailer wrong')
        # the download button path
        async with p.expect_download() as dl:
            await p.click('[data-a=dyPdf]')
        d = await dl.value; print('download name:', d.suggested_filename); need(d.suggested_filename.endswith('.pdf'), 'download not a pdf')
        # notes on
        await p.click('[data-a=dyNotes]'); await p.wait_for_timeout(300)
        await get_pdf(p, 'diary_demo_notes.pdf')
        # Hindi
        await p.evaluate("() => { const T = window.__mfTest; T.S.lang = 'hi'; T.render(); }"); await p.wait_for_timeout(600)
        t = await text(p); need('मेरी मूड डायरी' in t, 'hindi diary title missing'); await full(p, '05_diary_hi')
        await p.click('[data-a=dyRange][data-v="30"]'); await p.wait_for_timeout(300)
        await get_pdf(p, 'diary_demo_hi.pdf')
        await p.evaluate("() => { const T = window.__mfTest; T.S.lang = 'en'; T.render(); }"); await p.wait_for_timeout(400)
        # Me in demo: diary row and sharing switch (says coming soon / demo)
        await p.evaluate(act('go', 'me')); await p.wait_for_timeout(700)
        t = await text(p); need('My mood diary' in t and 'Share my mood anonymously' in t, 'Me rows missing'); await full(p, '06_me_demo')
        await p.click('[data-a=shareT]'); await p.wait_for_timeout(600); await shot(p, '07_share_sheet')
        await p.click('[data-a=shareYes]'); await p.wait_for_timeout(500)
        on = await p.evaluate("() => window.__mfTest.S.share.on"); need(on is False, 'sharing turned on in demo')

        # ---------------- a real new mother, with the survey and sharing switched on for the test
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2); p = await ctx.new_page()
        p.on('pageerror', lambda e: errors.append('PAGEERROR ' + str(e)))
        p.on('console', lambda m: errors.append('CONSOLE ' + m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
        posts = []
        async def route(r):
            posts.append(r.request.post_data); await r.fulfill(status=200, body='ok')
        await p.route('https://docs.google.com/forms/**', route)
        html = (OUT / 'index.html').read_text()
        html = html.replace("const SURVEY_URL = '';", "const SURVEY_URL = 'https://forms.gle/TEST';")
        html = html.replace("const MOOD_FORM = { url: '', f: {} };", "const MOOD_FORM = { url: 'https://docs.google.com/forms/d/e/TEST/formResponse', f: { id: 'entry.1', date: 'entry.2', week: 'entry.3', type: 'entry.4', mood: 'entry.5', sleep: 'entry.6', band: 'entry.7', del: 'entry.8', lang: 'entry.9', v: 'entry.10' } };")
        assert 'forms.gle/TEST' in html and 'entry.10' in html
        (OUT / 'test_v3_live.html').write_text(html)
        await p.goto('http://127.0.0.1:8773/test_v3_live.html'); await p.wait_for_timeout(900)
        await p.evaluate("""() => { const T = window.__mfTest, S = T.S; S.onboarded = true; S.consent = true; S.role = 'mother'; S.profile.name = 'Asha'; S.profile.deliveryOff = -20; S.profile.delivery = 'normal'; T.R.stack = [{ name: 'home', p: {} }]; T.render(); }""")
        await p.wait_for_timeout(800)
        t = await text(p); print('real home survey card:', 'Take our survey' in t, '| pill:', await p.locator('.sv-float').count())
        need('Take our survey' in t, 'survey card missing'); need(await p.locator('.sv-float').count() == 0, 'pill duplicates the card on home')
        await p.click('[data-a=svLater]'); await p.wait_for_timeout(400); need(await p.locator('.sv-float').count() == 1, 'pill missing after Later')
        await shot(p, '09_home_pill_after_later')
        await p.evaluate(act('go', 'mood')); await p.wait_for_timeout(600); need(await p.locator('.sv-float').count() == 1, 'pill missing on mood'); await shot(p, '09b_mood_pill')
        await p.evaluate("() => { const T = window.__mfTest; T.S.ui.svHide = false; T.R.stack = [{ name: 'home', p: {} }]; T.render(); }"); await p.wait_for_timeout(500)
        await shot(p, '10_home_real_survey'); await full(p, '11_home_real_full')
        # wrong code, then the right code
        await p.click('section [data-a=svCode]'); await p.wait_for_timeout(500); await shot(p, '12_code_sheet')
        await p.fill('[data-in=svCodeIn]', 'nope'); await p.dispatch_event('[data-in=svCodeIn]', 'input'); await p.click('[data-a=svRedeem]'); await p.wait_for_timeout(300)
        need(not await p.evaluate("() => window.__mfTest.S.survey.done"), 'wrong code accepted')
        await p.fill('[data-in=svCodeIn]', 'mfthanks40'); await p.dispatch_event('[data-in=svCodeIn]', 'input'); await p.click('[data-a=svRedeem]'); await p.wait_for_timeout(600)
        sv = await p.evaluate("() => window.__mfTest.S.survey"); print('survey state:', sv); need(sv['done'] and sv['code'] == 'MFTHANKS40', 'code not redeemed')
        need(await p.locator('.sv-float').count() == 0, 'pill still shows after done')
        await p.evaluate(act('go', 'me')); await p.wait_for_timeout(700); t = await text(p)
        need('40% off Premium for 3 months' in t, 'reward not in Me'); await full(p, '13_me_reward')
        await p.evaluate(act('go', 'plans')); await p.wait_for_timeout(700); await shot(p, '14_plans_reward')
        # the switch hides the invitation (fresh state)
        await p.evaluate("() => { const S = window.__mfTest.S; S.survey.done = false; S.survey.code = ''; }")
        await p.evaluate(act('go', 'me')); await p.wait_for_timeout(500)
        await p.click('[data-a=svToggle]'); await p.wait_for_timeout(300)
        await p.evaluate("() => { const T = window.__mfTest; T.R.stack = [{ name: 'home', p: {} }]; T.render(); }"); await p.wait_for_timeout(500)
        t = await text(p); need('Take our survey' not in t and await p.locator('.sv-float').count() == 0, 'switch did not hide survey')
        # sharing: consent sheet, then a mood is logged → one post with no name
        await p.evaluate(act('go', 'me')); await p.wait_for_timeout(500)
        await p.click('[data-a=shareT]'); await p.wait_for_timeout(500); t = await p.locator('.sheet').last.inner_text()
        need('What is never sent' in t, 'consent sheet missing'); await shot(p, '15_share_consent_real')
        await p.click('[data-a=shareYes]'); await p.wait_for_timeout(400)
        need(await p.evaluate("() => window.__mfTest.S.share.on"), 'sharing not on')
        await p.evaluate("() => { const T = window.__mfTest, S = T.S; S.moods.push({ d: 0, mood: 'low', tags: ['tired'], sleep: 3, nk: '', note: 'my secret note' }); window.__mfTest3.save(true); }")
        await p.wait_for_timeout(1200)
        print('posts:', posts)
        need(len(posts) == 1, f'expected 1 post, got {len(posts)}')
        if posts:
            body = posts[0] or ''
            need('Asha' not in body and 'secret' not in body and 'tired' not in body, 'identifying data sent')
            need('entry.5=low' in body and 'entry.3=2' in body and 'entry.4=Daily+mood' in body, 'post fields wrong: ' + body)
        # saving again does not resend
        await p.evaluate("() => window.__mfTest3.save(true)"); await p.wait_for_timeout(800); need(len(posts) == 1, 'resent the same mood')
        # turning it off stops sending
        await p.click('[data-a=shareT]'); await p.wait_for_timeout(300)
        await p.evaluate("() => { const T = window.__mfTest, S = T.S; S.moods.find(m => m.d === 0).mood = 'okay'; window.__mfTest3.save(true); }"); await p.wait_for_timeout(800)
        need(len(posts) == 1, 'sent after turning off')
        # a real user's PDF with few entries
        await p.evaluate(act('go', 'moodDiary')); await p.wait_for_timeout(600); await full(p, '16_diary_real')
        await get_pdf(p, 'diary_real.pdf')
        await b.close()
    srv.shutdown(); (OUT / 'test_v3_live.html').unlink(missing_ok=True)
    print('\nERRORS:' if errors else '\nALL GOOD'); [print(' -', e) for e in errors]
    sys.exit(1 if errors else 0)

asyncio.run(main())
