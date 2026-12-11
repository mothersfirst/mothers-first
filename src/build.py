#!/usr/bin/env python3
"""Builds the working Mothers First app from the approved prototype.
Every change is an exact, checked replacement, so the build fails loudly if the base changes."""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).parent
html = (ROOT / 'prototype.html').read_text()
lines = html.split('\n')
head = '\n'.join(lines[:655])          # everything before <script>
js = '\n'.join(lines[655:])            # <script> ... </html>

def rep(old, new, count=1):
    global js
    n = js.count(old)
    if n != count:
        sys.exit(f'Expected {count} match(es), found {n}:\n{old[:160]}')
    js = js.replace(old, new)

def rep_between(start, end, new):
    """Replace from `start` (inclusive) up to `end` (exclusive)."""
    global js
    i = js.find(start); j = js.find(end, i + len(start))
    if i < 0 or j < 0 or js.count(start) != 1:
        sys.exit(f'Block not found: {start[:80]} … {end[:60]}')
    js = js[:i] + new + js[j:]

# ---------------------------------------------------------------- dates, persona, icons
rep("const TODAY = (() => {", "let TODAY = (() => {")
rep("""function t(k, v) {
  let s = raw(k);
  return String(s).replace(/\\{(\\w+)\\}/g, (m, p) => {
    if (v && v[p] != null) return v[p];
    if (PERSONA[p]) return raw(PERSONA[p]);
    return m;
  });
}""", """const PKEY = { p_name: 'name', p_partner: 'partner', p_baby: 'baby', p_hospital: 'hospital', p_doctor: 'doctor', p_city: 'city' };
function t(k, v) {
  if (PKEY[k] && S && !S.demo) return personaVal(PKEY[k]);
  const s = String(raw(k));
  const out = s.replace(/\\{(\\w+)\\}/g, (m, p) => {
    if (v && v[p] != null) return v[p];
    if (PERSONA[p]) return personaVal(p);
    return m;
  });
  if (S && !S.demo && S.lang !== 'hi' && /^\\{(partner|baby|hospital|doctor)\\}/.test(s)) return out.charAt(0).toUpperCase() + out.slice(1);
  return out;
}""")
rep("  sleep: '<path d=\"M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z\"/><path d=\"M14.5 4.5h3.5l-3.5 4h3.5\"/>'\n};",
    "  sleep: '<path d=\"M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z\"/><path d=\"M14.5 4.5h3.5l-3.5 4h3.5\"/>',\n"
    "  sound: '<path d=\"M4.5 9.5h3l4.5-4v13l-4.5-4h-3z\"/><path d=\"M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11\"/>',\n"
    "  briefcase: '<rect x=\"3.5\" y=\"7.5\" width=\"17\" height=\"12\" rx=\"2.5\"/><path d=\"M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M3.5 12.5h17\"/>'\n};")

# ---------------------------------------------------------------- demo seed: mark it and add the new fields
rep("""    lang: S ? S.lang : 'en',
    onboarded: false,
    profile: { delivery: 'cs', deliveryOff: -42, firstBaby: true, diet: 'veg', babyName: '' },""",
"""    lang: S ? S.lang : 'en', demo: true, v: 1,
    onboarded: false,
    profile: { name: '', delivery: 'cs', deliveryOff: -42, firstBaby: true, diet: 'veg', babyName: '', partnerName: '', partnerPhone: '', hospital: '', hospitalPhone: '', doctor: '', working: true, returnOff: 140, plan: 'free', planCode: '', contacts: [] },""")
rep("""    scoreHist: [64, 68, 73, 61, 78],
    lastWeekParts: { mind: 22, body: 33, rest: 9, nutrition: 7, movement: 7 },""",
"""    scoreHist: [64, 68, 73, 61, 78], scoreWeeks: [1, 2, 3, 4, 5], movEver: true,
    lastWeekParts: { mind: 22, body: 33, rest: 9, nutrition: 7, movement: 7 },
    appts: [{ what: 'Postnatal check-up', d: 3, tm: '11:00' }], checkups: { c1: true, c2: true, c3: false, st_suman_card: true, st_ang_reg: true }, ashaVisits: { 3: { d: -39, by: 'Sunita' }, 7: { d: -35, by: 'Sunita' }, 14: { d: -28, by: 'Sunita' }, 21: { d: -21, by: 'Sunita' }, 28: { d: -14, by: 'Sunita' } }, ashaName: 'Sunita', rtw: [],
    remOn: { mood: true, mc: true, body: true, asha: true, schemes: true },""")
rep("function addAlert(o) { S.alerts.unshift(Object.assign({ id: 'n' + (alertSeq++), d: 0, tm: nowHM(), unread: true }, o)); updateTabbar(); }",
    "function addAlert(o) { S.alerts.unshift(Object.assign({ id: 'n' + Date.now().toString(36) + (alertSeq++), d: 0, tm: nowHM(), unread: true }, o)); S.alerts = S.alerts.slice(0, 80); updateTabbar(); }")
rep("const weekNow = () => Math.round(-S.profile.deliveryOff / 7);", "const weekNow = () => weekOf(S);")

# save after every screen change
rep("""  document.documentElement.lang = S.lang;
  kickIdle();
}""", """  document.documentElement.lang = S.lang;
  kickIdle(); save();
}""")
rep("""  if (focusKey) { const f = el.querySelector('[data-fk="' + focusKey + '"]'); if (f) f.focus({ preventScroll: true }); }
  document.documentElement.lang = S.lang;
}""", """  if (focusKey) { const f = el.querySelector('[data-fk="' + focusKey + '"]'); if (f) f.focus({ preventScroll: true }); }
  document.documentElement.lang = S.lang; save();
}""")
# voice tile in every header
rep("""    <div class="grow"><h1>${title}</h1>${opt.sub ? `<p class="sub">${opt.sub}</p>` : ''}</div>${opt.right || ''}</header>`;""",
    """    <div class="grow"><h1>${title}</h1>${opt.sub ? `<p class="sub">${opt.sub}</p>` : ''}</div>${opt.right && opt.right.indexOf('data-a="speak"') >= 0 ? opt.right : speakTile() + (opt.right || '')}</header>`;""")
rep("""    <button class="tile light" data-a="${opt.closeAct || 'leaveFlow'}" aria-label="${t('close')}">${ic('x', 20, 2.6)}</button></header>`;""",
    """    ${speakTile()}<button class="tile light" data-a="${opt.closeAct || 'leaveFlow'}" aria-label="${t('close')}">${ic('x', 20, 2.6)}</button></header>`;""")

# ---------------------------------------------------------------- Recovery Score: real data, missing parts, no tracker
rep("function last7(s) { return s.moods.slice(-7); }", "function last7(s) { return s.moods.filter(m => m.d >= -6 && m.d <= 0); }")
rep_between("function nutritionShare(s) {", "\n/* =====================================================================\n   RECOVERY SCORE", """function nutritionShare(s) {
  const n = s.nut; const todayMeals = Object.values(n.meals).filter(Boolean).length;
  const mT = todayMeals >= 3, wT = n.water >= n.goal;
  const hist = n.hist.slice(-6); const days = s.demo ? 7 : Math.min(7, hist.length + 1);
  const meal = (hist.filter(x => x.m).length + (mT ? 1 : 0)) / days;
  const water = (hist.filter(x => x.w).length + (wT ? 1 : 0)) / days;
  const tracked = !!(s.demo || hist.some(x => x.u) || todayMeals || n.water);
  return { meal, water, todayMeals, mT, wT, tracked };
}
""")
rep_between("const NO_DATA = 0.85;", "function bandOf(n)", """function computeScore(s) {
  const mcs = s.moodChecks.filter(c => c.d >= -28); const mc = mcs[mcs.length - 1] || null;
  const taps = last7(s);
  const moodAvg = taps.length ? sum(taps.map(m => MOODVAL[m.mood])) / taps.length : null;
  const mindPct = mc && moodAvg != null ? 0.6 * (1 - mc.score / 30) + 0.4 * moodAvg / 100 : mc ? 1 - mc.score / 30 : moodAvg != null ? moodAvg / 100 : null;
  const open = openFindings(s); const worst = worstLevel(open);
  const hasBody = !!(s.cur || s.bodyHist.length || open.length);
  const bodyPct = hasBody ? BODY_PCT[worst] : null;
  const sl = taps.filter(m => m.sleep != null).map(m => m.sleep);
  const sAvg = sl.length ? sum(sl) / sl.length : null;
  const restPct = sAvg == null ? null : sAvg >= 7 ? 1 : sAvg >= 5 ? 0.75 : sAvg >= 3 ? 0.5 : 0.3;
  const nut = nutritionShare(s);
  const nutPct = nut.tracked ? 0.7 * nut.meal + 0.3 * nut.water : null;
  const movDone = Object.values(s.mov).filter(Boolean).length;
  const movPct = s.movEver || movDone ? movDone / 4 : null;
  const pct = { mind: mindPct, body: bodyPct, rest: restPct, nutrition: nutPct, movement: movPct };
  const parts = {}; let got = 0, max = 0;
  PARTS.forEach(([k, mx]) => { if (pct[k] == null) { parts[k] = null; return; } parts[k] = Math.round(mx * pct[k]); got += parts[k]; max += mx; });
  const ready = pct.mind != null && pct.body != null;
  const total0 = max ? Math.round(100 * got / max) : 0;
  let cap = null;
  if (worst === 'red') cap = { v: 39, kind: 'red', f: open.find(f => f.level === 'red') };
  else if (worst === 'amberToday' || worst === 'amberWeek') cap = { v: 69, kind: 'amber', f: open.find(f => f.level === worst) };
  else if (mc && mc.score >= 13) cap = { v: 69, kind: 'mood' };
  const capped = !!(cap && total0 > cap.v);
  const total = capped ? cap.v : total0;
  return { parts, pct, total0, total, cap: capped ? cap : null, hidden: !!s.selfHarm, band: bandOf(total), worst, open, moodAvg: moodAvg == null ? 0 : moodAvg, hasTaps: moodAvg != null,
    mc: mc || { score: 0, d: -99, none: true }, sAvg: sAvg == null ? 0 : sAvg, hasSleep: sAvg != null, ready, max, missing: PARTS.filter(([k]) => pct[k] == null).map(([k]) => k),
    sleepM: null, steps: null, vit: null, checkPts: parts.body, vitPts: 0, stepsPts: 0, exPts: parts.movement, nut, movDone };
}
const pv = v => v == null ? '–' : v;
const prevScore = () => S.scoreHist.length ? S.scoreHist[S.scoreHist.length - 1] : null;
""")
rep("""function partStatus(p) { return p >= 0.8 ? 'strong' : p >= 0.55 ? 'okay' : 'low'; }""",
    """function partStatus(p) { return p == null || isNaN(p) ? 'none' : p >= 0.8 ? 'strong' : p >= 0.55 ? 'okay' : 'low'; }""")
rep("""  const order = PARTS.slice().sort((a, b) => (sc.pct[a[0]] - sc.pct[b[0]]) || (b[1] - a[1]));""",
    """  const v = k => sc.pct[k] == null ? -1 : sc.pct[k];
  const order = PARTS.slice().sort((a, b) => (v(a[0]) - v(b[0])) || (b[1] - a[1]));""")
rep("""  if (sc.cap) return t(sc.cap.kind === 'mood' ? 'ins_cap_mood' : 'ins_cap', { f: findingTitle(sc.cap.f) });
  const lw = S.lastWeekParts; const d = PARTS.map(([k]) => [k, sc.parts[k] - lw[k]]);""",
"""  if (!sc.ready) return t('ins_start');
  if (sc.cap) return t(sc.cap.kind === 'mood' ? 'ins_cap_mood' : 'ins_cap', { f: findingTitle(sc.cap.f) });
  const lw = S.lastWeekParts;
  if (!lw || prevScore() == null) return sc.missing.length ? t('ins_missing', { list: sc.missing.map(k => t('pwl_' + k)).join(', ') }) : t('ins_first');
  const d = PARTS.map(([k]) => [k, sc.parts[k] == null || lw[k] == null ? 0 : sc.parts[k] - lw[k]]);""")
rep("function changeText(n) { return n < 0 ?", "function changeText(n) { if (n == null) return t('chg_first'); return n < 0 ?")
rep("const groupPts = (sc, g) => sum(g[1].map(k => sc.parts[k]));",
    "const groupPts = (sc, g) => { const ks = g[1].filter(k => sc.parts[k] != null); return ks.length ? sum(ks.map(k => sc.parts[k])) : null; };\nconst groupMax = (sc, g) => { const mx = { mind: 30, body: 35, rest: 15, nutrition: 10, movement: 10 }; const ks = g[1].filter(k => sc.parts[k] != null); return ks.length ? sum(ks.map(k => mx[k])) : g[2]; };")

rep("""function withScore(mutate, hintFn, opts) {
  const a = computeScore(S); mutate(); const b = computeScore(S);
  const reason = hintFn ? hintFn(a, b) : stripReason(a, b);""", """function withScore(mutate, hintFn, opts) {
  const a = computeScore(S); mutate(); const b = computeScore(S);
  if (!b.ready) { if (opts && opts.store) S.lastStrip = null; return { from: 0, to: 0, reason: '' }; }
  const reason = !a.ready ? t('rs_first') : hintFn ? hintFn(a, b) : stripReason(a, b);
  if (!a.ready) a.total = 0;""")

# ---------------------------------------------------------------- Home
rep("""  const chg = sc.total - S.scoreHist[S.scoreHist.length - 1];
  const tm = todayMood(S); const n = unreadCount();
  const low7 = last7(S).filter(m => LOWMOODS.includes(m.mood)).length;
  const nb = [
    low7 >= 2 ? t('nb_mood_low', { n: low7 }) : t('nb_mood_ok'),
    t('nb_sleep', { h: Math.round(sc.sAvg) }),""",
"""  const chg = prevScore() == null ? null : sc.total - prevScore();
  const tm = todayMood(S); const n = unreadCount();
  const low7 = last7(S).filter(m => LOWMOODS.includes(m.mood)).length;
  const lastB = S.bodyHist[S.bodyHist.length - 1];
  const nb = [
    !sc.hasTaps ? t('nb_mood_none') : low7 >= 2 ? t('nb_mood_low', { n: low7 }) : t('nb_mood_ok'),
    sc.hasSleep ? t('nb_sleep', { h: Math.round(sc.sAvg) }) : t('nb_sleep_none'),""")
rep("""        <button class="pill-help" data-a="go" data-v="needHelp">${ic('phone', 16, 2.2)}<span>${t('help_now')}</span></button>
      </div>
      <div class="greet rise">""", """        ${speakTile()}<button class="pill-help" data-a="go" data-v="needHelp">${ic('phone', 16, 2.2)}<span>${t('help_now')}</span></button>
      </div>
      ${demoBar()}
      <div class="greet rise">""")
rep("""      ${heroHTML(sc, chg)}
      ${trkNudge()}""", """      ${heroHTML(sc, chg)}
      ${dueCard(3, !sc.ready)}""")
rep("""        <button class="linkbtn mt8" data-a="tab" data-v="body"><span class="dot g"></span><u>${t('last_chip', { n: 5, level: t('lvl_green') })}</u>${ic('chevR', 16)}</button>""",
    """        ${lastB ? `<button class="linkbtn mt8" data-a="tab" data-v="body"><span class="dot ${lvClass(lastB.level)}"></span><u>${t('last_chip', { n: lastB.week, level: t('lvl_' + lastB.level) })}</u>${ic('chevR', 16)}</button>` : ''}""")
rep("""        <button class="li" data-a="go" data-v="family"><span class="icon-sq">${ic('users', 22, 1.9)}</span><span class="tx"><b>${t('tile_family')}</b><small>${S.privacy.family ? t('tile_family_sub') : t('tile_family_off')}</small></span>${ic('chevR', 18)}</button>
      </div>""", """        <button class="li" data-a="go" data-v="family"><span class="icon-sq">${ic('users', 22, 1.9)}</span><span class="tx"><b>${t('tile_family')}</b><small>${S.privacy.family ? t('tile_family_sub') : t('tile_family_off')}</small></span>${ic('chevR', 18)}</button>
        <button class="li" data-a="go" data-v="careplan"><span class="icon-sq">${ic('cal', 22, 1.9)}</span><span class="tx"><b>${t('cp_title')}</b><small>${t('tile_care_sub')}</small></span>${ic('chevR', 18)}</button>
        <button class="li" data-a="go" data-v="schemes"><span class="icon-sq">${ic('leaf', 22, 1.9)}</span><span class="tx"><b>${t('sch_title')}</b><small>${t('tile_schemes_sub')}</small></span>${ic('chevR', 18)}</button>
        ${S.profile.working ? `<button class="li" data-a="go" data-v="work"><span class="icon-sq">${ic('briefcase', 22, 1.9)}</span><span class="tx"><b>${t('wk_title')}</b><small>${S.profile.returnOff != null && S.profile.returnOff > 0 ? t('wk_in', { n: S.profile.returnOff }) : t('wk_sub')}</small></span>${ic('chevR', 18)}</button>` : ''}
      </div>""")
rep("""<span class="nm">${t('grp_' + id)}</span><span class="pt">${pts}<small> / ${max}</small></span>""", """<span class="nm">${t('grp_' + id)}</span><span class="pt">${pv(pts)}<small> / ${max}</small></span>""")
# a good mood check never shows a "heavy" message
rep("""    if (lv === 'green') return b.total >= a.total ? t('rs_mc_green') : t('rs_mind_down');""", """    if (lv === 'green') return t('rs_mc_green');""")
# hero: starter card before the first score
rep("""  const open = S.ui.layer || null;
  return `<div class="hero rise d1">""", """  if (!sc.ready) return starterHTML();
  const open = S.ui.layer || null;
  return `<div class="hero rise d1">""")
rep("""<span class="chg">${ic(chg < 0 ? 'arrowDown' : chg > 0 ? 'arrowUp' : 'minus', 14, 2.4)}${changeText(chg)}</span>""",
    """<span class="chg">${ic(chg == null ? 'sparkle' : chg < 0 ? 'arrowDown' : chg > 0 ? 'arrowUp' : 'minus', 14, 2.4)}${changeText(chg)}</span>""")
rep("""  const [id, , max] = g; const pts = groupPts(sc, g); const pid = 'lp-' + id;""",
    """  const [id] = g; const pts = groupPts(sc, g); const max = g[2]; const pid = 'lp-' + id;""")
rep("""    const lc = sc.mc; const low7 = last7(S).filter(m => LOWMOODS.includes(m.mood)).length;
    inner = `<div class="mini"><span>${t('lay_mc')}</span><span class="b"><i data-w="${Math.round(100 * (1 - lc.score / 30))}%" style="width:0"></i></span><span class="v">${lc.score}/30</span></div>
      <div class="mini"><span>${t('lay_taps')}</span><span class="b"><i data-w="${Math.round(sc.moodAvg)}%" style="width:0"></i></span><span class="v">${Math.round(sc.moodAvg)}%</span></div>
      <p class="mt8">${low7 >= 2 ? t('lay_taps_low', { n: low7 }) : t('lay_taps_ok')}</p>""",
"""    const lc = sc.mc; const low7 = last7(S).filter(m => LOWMOODS.includes(m.mood)).length;
    inner = `${lc.none ? '' : `<div class="mini"><span>${t('lay_mc')}</span><span class="b"><i data-w="${Math.round(100 * (1 - lc.score / 30))}%" style="width:0"></i></span><span class="v">${lc.score}/30</span></div>`}
      ${sc.hasTaps ? `<div class="mini"><span>${t('lay_taps')}</span><span class="b"><i data-w="${Math.round(sc.moodAvg)}%" style="width:0"></i></span><span class="v">${Math.round(sc.moodAvg)}%</span></div>` : ''}
      <p class="mt8">${!sc.hasTaps ? t('ps_none_mind') : low7 >= 2 ? t('lay_taps_low', { n: low7 }) : t('lay_taps_ok')}</p>""")
rep("""    inner = `<div class="mini"><span>${t('lay_check')}</span><span class="b"><i data-w="${Math.round(100 * sc.checkPts / 20)}%" style="width:0"></i></span><span class="v">${sc.checkPts}/20</span></div>
      <div class="mini"><span>${t('vit_h')}</span><span class="b"><i data-w="${Math.round(100 * sc.vitPts / 15)}%" style="width:0"></i></span><span class="v">${sc.vitPts}/15</span></div>
      <p class="mt8">${sc.vit ? vitalsLine() : t('ps_vit_none')}</p>
      <button class="linkbtn" data-a="go" data-v="health"><u>${t('lay_open_health')}</u>${ic('chevR', 16)}</button>`;""",
"""    inner = `<div class="mini"><span>${t('lay_check')}</span><span class="b"><i data-w="${Math.round(100 * (sc.parts.body || 0) / 35)}%" style="width:0"></i></span><span class="v">${pv(sc.parts.body)}/35</span></div>
      <p class="mt8">${partSentence('body', sc)}</p>
      <button class="linkbtn" data-a="tab" data-v="body"><u>${t('lay_open_body')}</u>${ic('chevR', 16)}</button>`;""")
rep("""    inner = [['rest', 15, 'lay_rest'], ['nutrition', 10, 'lay_food'], ['movement', 10, 'lay_move']].map(([k, mx, lb]) => `<div class="mini"><span>${t(lb)}</span><span class="b"><i data-w="${Math.round(100 * sc.parts[k] / mx)}%" style="width:0"></i></span><span class="v">${sc.parts[k]}/${mx}</span></div>`).join('')
      + `<p class="mt8">${sc.sleepM || sc.steps ? t('lay_care_trk', { h: fmtVal('sleep', sc.sAvg), s: sc.steps ? fmtVal('steps', sc.steps.v) : '–' }) : partSentence(weakestOf(sc, ['rest', 'nutrition', 'movement']), sc)}</p>""",
"""    inner = [['rest', 15, 'lay_rest'], ['nutrition', 10, 'lay_food'], ['movement', 10, 'lay_move']].map(([k, mx, lb]) => `<div class="mini"><span>${t(lb)}</span><span class="b"><i data-w="${Math.round(100 * (sc.parts[k] || 0) / mx)}%" style="width:0"></i></span><span class="v">${pv(sc.parts[k])}/${mx}</span></div>`).join('')
      + `<p class="mt8">${partSentence(weakestOf(sc, ['rest', 'nutrition', 'movement']), sc)}</p>""")
rep("""function weakestOf(sc, keys) { const mx = { mind: 30, body: 35, rest: 15, nutrition: 10, movement: 10 }; return keys.slice().sort((a, b) => (sc.parts[a] / mx[a]) - (sc.parts[b] / mx[b]) || mx[b] - mx[a])[0]; }""",
    """function weakestOf(sc, keys) { const mx = { mind: 30, body: 35, rest: 15, nutrition: 10, movement: 10 }; const v = k => sc.parts[k] == null ? -1 : sc.parts[k] / mx[k]; return keys.slice().sort((a, b) => v(a) - v(b) || mx[b] - mx[a])[0]; }
function starterHTML() {
  const tm = todayMood(S); const bc = !!(S.cur || S.bodyHist.length);
  const step = (done, k, act, v) => `<button class="st-row ${done ? 'done' : ''}" data-a="${done ? 'go' : act}" data-v="${done ? 'score' : v}">${checkMark(done)}<span class="grow">${t(k)}</span>${done ? '' : ic('chevR', 18)}</button>`;
  return `<section class="card deep rise d1 starter" style="margin-top:22px" aria-label="${t('hero_label')}"><p class="eyebrow" style="color:#F3D9D6">${t('hero_label')}</p>
    <h2 class="h-m mt8" style="color:#fff">${t('st_h')}</h2><p class="small mt8" style="color:#F3D9D6">${t('st_sub')}</p>
    <div class="stack8 mt16">${step(!!tm, 'st_mood', 'moodPick', '')}${step(bc, 'st_body', 'startBody', '')}</div>
    <p class="xs mt12" style="color:#F3D9D6">${t('st_foot')}</p></section>`;
}""")

# ---------------------------------------------------------------- Score screen
rep("""  const chg = sc.total - S.scoreHist[S.scoreHist.length - 1];
  const weak = weakestPart(sc);
  const nx = nextStep(sc, weak);
  const vals = S.scoreHist.concat([sc.total]);
  const sel = Math.min(S.ui.trendSel, vals.length - 1);""",
"""  if (!sc.ready) return { tab: 'home', title: t('sc_title'), html: hdr(t('sc_title')) + `<div class="scr-body">${starterHTML()}<section class="card"><h2 class="h-m">${t('sc_parts_h')}</h2>${PARTS.map(([k, mx]) => `<div class="li"><span class="tx"><b>${t('part_' + k)} · ${mx}</b><small>${partSentence(k, sc)}</small></span><b>${pv(sc.parts[k])}</b></div>`).join('')}</section><div class="center mt12"><button class="linkbtn" data-a="calc"><u>${t('sc_calc')}</u></button></div><p class="xs muted center mt8">${t('sc_footer')}</p></div>` };
  const chg = prevScore() == null ? null : sc.total - prevScore();
  const weak = weakestPart(sc);
  const nx = nextStep(sc, weak);
  const vals = S.scoreHist.slice(-7).concat([sc.total]);
  const wks = S.scoreWeeks.slice(-7).concat([weekNow()]);
  const sel = Math.min(S.ui.trendSel, vals.length - 1);""")
rep("""        ${GROUPS.map(g => { const [id, keys, max] = g; const pts = groupPts(sc, g); const st = partStatus(pts / max);
          const head = `<span class="grp-top"><b>${t('grp_' + id)}</b><span class="st ${st}">${t('status_' + st)}</span><span class="pts">${pts}<small> / ${max}</small></span></span><span class="pbar"><i data-w="${Math.round(100 * pts / max)}%" style="width:0"></i></span>`;
          if (id === 'body') return `<div class="grp">${head}<p>${partSentence('body', sc)}</p>${!S.cur ? `<p class="xs" style="margin-top:4px">${t('sc_last_checkin')}</p>` : ''}
            <button class="sub-row" data-a="partGo" data-v="body"><span>${t('lay_check')}</span><span class="b"><i data-w="${Math.round(100 * sc.checkPts / 20)}%" style="width:0"></i></span><span class="v">${sc.checkPts}/20</span>${ic('chevR', 16)}</button>
            <button class="sub-row" data-a="go" data-v="health"><span>${t('vit_h')}</span><span class="b"><i data-w="${Math.round(100 * sc.vitPts / 15)}%" style="width:0"></i></span><span class="v">${sc.vitPts}/15</span>${ic('chevR', 16)}</button>
            ${sc.vit ? '' : `<button class="linkbtn" data-a="go" data-v="health"><u>${t('sc_add_vitals')}</u>${ic('chevR', 16)}</button>`}</div>`;""",
"""        ${GROUPS.map(g => { const [id] = g; const pts = groupPts(sc, g); const max = g[2]; const st = partStatus(pts == null ? null : pts / groupMax(sc, g));
          const head = `<span class="grp-top"><b>${t('grp_' + id)}</b><span class="st ${st}">${t('status_' + st)}</span><span class="pts">${pv(pts)}<small> / ${max}</small></span></span><span class="pbar"><i data-w="${Math.round(100 * (pts || 0) / max)}%" style="width:0"></i></span>`;
          if (id === 'body') return `<button class="grp card-btn" style="background:none;border:0;border-bottom:1px solid var(--line);border-radius:0;padding:16px 0" data-a="partGo" data-v="body" aria-label="${t('grp_body')}: ${pv(pts)} / ${max}. ${esc(partSentence('body', sc))}">${head}<p>${partSentence('body', sc)}</p>${!S.cur ? `<p class="xs" style="margin-top:4px">${t('sc_last_checkin')}</p>` : ''}</button>`;""")
rep("""          return `<div class="grp">${head}<p>${t('grp_care_d')}</p>${[['rest', 15, 'lay_rest'], ['nutrition', 10, 'lay_food'], ['movement', 10, 'lay_move']].map(([k, mx, lb]) => `<button class="sub-row" data-a="partGo" data-v="${k}" aria-label="${t(lb)}: ${sc.parts[k]} / ${mx}. ${esc(partSentence(k, sc))}"><span>${t(lb)}</span><span class="b"><i data-w="${Math.round(100 * sc.parts[k] / mx)}%" style="width:0"></i></span><span class="v">${sc.parts[k]}/${mx}</span>${ic('chevR', 16)}</button>`).join('')}</div>`; }).join('')}""",
"""          return `<div class="grp">${head}<p>${t('grp_care_d')}</p>${[['rest', 15, 'lay_rest'], ['nutrition', 10, 'lay_food'], ['movement', 10, 'lay_move']].map(([k, mx, lb]) => `<button class="sub-row" data-a="partGo" data-v="${k}" aria-label="${t(lb)}: ${pv(sc.parts[k])} / ${mx}. ${esc(partSentence(k, sc))}"><span>${t(lb)}</span><span class="b"><i data-w="${Math.round(100 * (sc.parts[k] || 0) / mx)}%" style="width:0"></i></span><span class="v">${pv(sc.parts[k])}/${mx}</span>${ic('chevR', 16)}</button>`).join('')}</div>`; }).join('')}""")
rep("""        <div class="total"><b>${t('sc_total')}</b><span>${sc.total}<small> / 100</small></span></div>
      </section>
      <button class="card card-btn" data-a="go" data-v="health"><div class="row"><span class="icon-sq">${ic(S.trk.on ? 'watch' : 'edit', 24, 1.9)}</span><div class="grow"><b class="h-s">${t('sc_src_h')}</b><p class="small muted">${S.trk.on ? t('sc_src_trk', { t: syncAgo() }) : t('sc_src_none')}</p><p class="small mt4">${t('sc_src_cmp', { n: weekNow() })}</p></div>${ic('chevR', 18)}</div></button>""",
"""        <div class="total"><b>${t('sc_total')}</b><span>${sc.total}<small> / 100</small></span></div>
        ${sc.max < 100 ? `<p class="xs muted mt8">${t('sc_scaled', { n: sc.max, list: sc.missing.map(k => t('pwl_' + k)).join(', ') })}</p>` : ''}
      </section>""")
rep("""        ${trendSVG(vals, sel)}
        <div class="wk-detail" aria-live="polite">${trendDetail(vals, sel, sc, weak)}</div></section>""",
    """        ${trendSVG(vals, sel, wks)}
        <div class="wk-detail" aria-live="polite">${trendDetail(vals, sel, sc, weak, wks)}</div></section>""")
rep("""  if (k === 'mind') {
    const lr = lowRun(S);""", """  if (sc.parts && sc.parts[k] === null) return t('ps_none_' + k);
  if (k === 'mind') {
    const lr = lowRun(S);""")
rep("""    else a = t('ps_body_clear', { n: S.cur ? w : 5 });
    return a + ' ' + vitalsSentence(sc);""", """    else { const lb = S.cur || S.bodyHist[S.bodyHist.length - 1]; a = t('ps_body_clear', { n: lb ? lb.week : w }); }
    return a;""")
rep("""  if (k === 'rest') return sc.sleepM ? t('ps_rest_trk', { h: fmtVal('sleep', sc.sAvg), pos: t(sc.sleepM.lab, { n: w }).toLowerCase() }) : t('ps_rest', { h: Math.round(sc.sAvg) });""",
    """  if (k === 'rest') return t('ps_rest', { h: Math.round(sc.sAvg) });""")
rep("""  return sc.steps ? t('ps_movement_trk', { s: fmtVal('steps', sc.steps.v), d: sc.movDone, p: 4 }) : t('ps_movement', { d: sc.movDone, p: 4 });""",
    """  return t('ps_movement', { d: sc.movDone, p: 4 });""")
rep("""  if (sc.total >= 85) return { text: t('nx_good'), btn: t('nx_good_btn'), act: 'tab', v: 'mood' };""",
    """  if (sc.parts[weak] === null) return { text: t('nx_none_' + weak), btn: t('nx_none_' + weak + '_btn'), act: weak === 'rest' || weak === 'mind' ? 'moodPick' : weak === 'body' ? 'startBody' : 'go', v: weak === 'nutrition' ? 'nourish' : weak === 'movement' ? 'rebuild' : '' };
  if (sc.total >= 85) return { text: t('nx_good'), btn: t('nx_good_btn'), act: 'tab', v: 'mood' };""")
rep("""function trendSVG(vals, sel) {
  const W = 340, H = 196, L = 18, Rr = 100, T = 30, B = 40; const n = vals.length; const step = (W - L - Rr) / (n - 1);
  const y = v => T + (100 - v) / 60 * (H - T - B); const x = i => L + i * step;""",
"""function trendSVG(vals, sel, wks) {
  wks = wks || vals.map((v, i) => i + 1);
  const W = 340, H = 196, L = 18, Rr = 100, T = 30, B = 40; const n = vals.length; const step = n > 1 ? (W - L - Rr) / (n - 1) : 0;
  const y = v => T + (100 - v) / 60 * (H - T - B); const x = i => n > 1 ? L + i * step : L + (W - L - Rr) / 2;""")
rep("""    ${vals.map((v, i) => { const b = bandOf(v); const on = i === sel; return `<g class="col" data-a="trendSel" data-v="${i}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${t('week_n', { n: i + 1 })}: ${v}, ${t('band_' + b)}">
      <rect class="hit" x="${x(i) - step / 2}" y="0" width="${step}" height="${H}" fill="${on ? 'rgba(255,255,255,.5)' : 'transparent'}" rx="10"/>
      ${i === 3 ? `""", """    ${vals.map((v, i) => { const b = bandOf(v); const on = i === sel; const hw = Math.max(step, 56); return `<g class="col" data-a="trendSel" data-v="${i}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${t('week_n', { n: wks[i] })}: ${v}, ${t('band_' + b)}">
      <rect class="hit" x="${x(i) - hw / 2}" y="0" width="${hw}" height="${H}" fill="${on ? 'rgba(255,255,255,.5)' : 'transparent'}" rx="10"/>
      ${S.demo && i === 3 ? `""")
rep("""      <text x="${x(i)}" y="${H - 12}" text-anchor="middle" font-size="13" fill="${on ? 'var(--ink)' : 'var(--ink-2)'}" style="font-family:var(--sans);font-weight:${on ? 800 : 600}">${t('wk_short', { n: i + 1 })}</text></g>`; }).join('')}""",
    """      <text x="${x(i)}" y="${H - 12}" text-anchor="middle" font-size="13" fill="${on ? 'var(--ink)' : 'var(--ink-2)'}" style="font-family:var(--sans);font-weight:${on ? 800 : 600}">${t('wk_short', { n: wks[i] })}</text></g>`; }).join('')}""")
rep("""function trendDetail(vals, sel, sc, weak) {
  const v = vals[sel]; const b = bandOf(v);
  const f = sel < 5 ? t('wf' + (sel + 1)) : t('wf6', { f: t('part_' + weak) + ' · ' + partSentence(weak, sc) });
  return `<div class="row" style="gap:8px;flex-wrap:wrap"><b>${t('week_n', { n: sel + 1 })}: ${v}</b>${bandChip(b)}</div><p class="mt4">${f}</p>`;""",
"""function trendDetail(vals, sel, sc, weak, wks) {
  wks = wks || vals.map((v, i) => i + 1);
  const v = vals[sel]; const b = bandOf(v); const last = sel === vals.length - 1;
  const f = last ? t('wf6', { f: t('part_' + weak) + ' · ' + partSentence(weak, sc) }) : S.demo && sel < 5 ? t('wf' + (sel + 1)) : t('wf_gen');
  return `<div class="row" style="gap:8px;flex-wrap:wrap"><b>${t('week_n', { n: wks[sel] })}: ${v}</b>${bandChip(b)}</div><p class="mt4">${f}</p>${vals.length < 2 ? `<p class="xs muted mt4">${t('sc_trend_first')}</p>` : ''}`;""")
rep("""    ${[['mind', ['calc_mind']], ['body', ['calc_body', 'calc_vitals']], ['care', ['calc_rest', 'calc_nutrition', 'calc_movement']]].map(([g, ks]) => `<h3 class="h-m mt20">${t('grp_' + g)} <span class="small muted" style="font-family:var(--sans)">· ${t('calc_pts', { n: g === 'mind' ? 30 : 35 })}</span></h3>${ks.map(k => `<p class="mt8">${t(k)}</p>`).join('')}`).join('')}
    <h3 class="h-m mt24">${t('calc_ref_h')}</h3><p class="mt8">${t('calc_ref')}</p><p class="mt8">${t('calc_ref2')}</p><p class="xs muted mt8">${t('hd_demo')}</p>""",
"""    ${[['mind', ['calc_mind']], ['body', ['calc_body', 'calc_vitals']], ['care', ['calc_rest', 'calc_nutrition', 'calc_movement']]].map(([g, ks]) => `<h3 class="h-m mt20">${t('grp_' + g)} <span class="small muted" style="font-family:var(--sans)">· ${t('calc_pts', { n: g === 'mind' ? 30 : 35 })}</span></h3>${ks.map(k => `<p class="mt8">${t(k)}</p>`).join('')}`).join('')}
    <h3 class="h-m mt24">${t('calc_ref_h')}</h3><p class="mt8">${t('calc_ref')}</p>
    <h3 class="h-m mt24">${t('calc_missing_h')}</h3><p class="mt8">${t('calc_missing')}</p>""")

# tracker: back on in v2 (hand entry + demo data, postpartum references in parts/v2.js)

# ---------------------------------------------------------------- Splash and onboarding
rep("""    <div style="padding:calc(var(--top) + 8px) 20px 0;display:flex;justify-content:flex-end">${langChip()}</div>""",
    """    <div style="padding:calc(var(--top) + 8px) 20px 0;display:flex;justify-content:flex-end;gap:8px;align-items:center">${S.demo ? `<button class="chip" data-a="exitDemo">${ic('x', 16)}${t('demo_exit')}</button>` : ''}${langChip()}</div>""")
rep("""  if (st === 2) body = `<h2 class="h-l">${t('ob2_title')}</h2>
    <label class="field mt20"><span>${t('ob2_date')}</span>""", """  if (st === 2) body = `<h2 class="h-l">${t('ob2_title')}</h2>
    <label class="field mt20"><span>${t('ob2_name')}</span><input class="inp" type="text" data-in="obName" value="${esc(pr.name || '')}" maxlength="30" autocomplete="given-name" placeholder="${t('ob2_name_ph')}"></label>
    <label class="field mt20"><span>${t('ob2_date')}</span>""")
rep("""max="${isoDay(dayDate(-1))}" min="${isoDay(dayDate(-364))}"></label>
    <div class="field mt20"><span id="ob-type">""", """max="${isoDay(TODAY)}" min="${isoDay(dayDate(-364))}"></label>
    <div class="field mt20"><span id="ob-type">""")
rep("""<p class="small muted mt8">${t('ob3_note')}</p></div>`;""",
    """<p class="small muted mt8">${t('ob3_note')}</p></div>
    <div class="field mt24"><span>${t('ob3_work')}</span>${seg([['yes', t('yes')], ['no', t('no')]], pr.working ? 'yes' : 'no', 'obWork', t('ob3_work'))}<p class="small muted mt8">${t('ob3_work_note')}</p></div>`;""")
rep("""    <div class="card" style="padding:4px 18px">${sw(S.privacy.hospital, 'privHosp', t('ob4_t_hosp'))}${sw(S.privacy.family, 'privFam', t('ob4_t_fam'))}</div>""",
    """    <div class="card" style="padding:4px 18px">${sw(S.privacy.family, 'privFam', t('ob4_t_fam'), t('ob4_t_fam_sub'))}</div>""")
rep("""    ${!S.consent && p.tried ? `<p class="err" role="alert">${ic('info', 18)}${t('ob4_need')}</p>` : ''}`;""",
    """    ${!S.consent && p.tried ? `<p class="err" role="alert">${ic('info', 18)}${t('ob4_need')}</p>` : ''}
    <p class="xs muted mt12">${t('ob4_test')}</p>`;""")
rep("""<button class="btn sec block mt8" data-a="obFinish" data-v="connect">${t('ob5_connect')}</button>""",
    """<button class="btn sec block mt8" data-a="obFinish" data-v="connect">${t('ob5_rem')}</button>""")
rep("""  demo: () => { S.onboarded = true; S.consent = true; tab('home'); },""",
    """  demo: () => { enterDemo(); S.onboarded = true; S.consent = true; tab('home'); },""")
rep("""  obFinish: v => { S.onboarded = true; R.stack = [{ name: 'home', p: {} }]; if (v === 'mood') go('moodTap', {}, { anim: 'up' }); else if (v === 'connect') { S.conn = null; go('connect', { step: 1 }, { anim: 'up' }); } else render('fade'); },""",
    """  obFinish: v => { S.onboarded = true; S.consent = true; if (!S.demo) { S.alerts = []; addAlert({ k: 'al_welcome', ico: 'sparkle', go: ['careplan'] }); save(true); } R.stack = [{ name: 'home', p: {} }]; if (v === 'mood') go('moodTap', {}, { anim: 'up' }); else if (v === 'connect') go('reminders', {}, { anim: 'up' }); else render('fade'); },
  obWork: v => { S.profile.working = v === 'yes'; refresh(); },""")
rep("""  obDate: v => { if (!v) return; const p = v.split('-'); const d = new Date(+p[0], +p[1] - 1, +p[2]); const off = Math.round((d - TODAY) / 864e5); if (off <= -1 && off >= -364) S.profile.deliveryOff = off; },""",
    """  obDate: v => { if (!v) return; const p = v.split('-'); const d = new Date(+p[0], +p[1] - 1, +p[2]); const off = Math.round((d - TODAY) / 864e5); if (off <= 0 && off >= -364) S.profile.deliveryOff = off; },
  obName: v => { S.profile.name = v.trim(); },""")

# ---------------------------------------------------------------- MoodPulse: honest empty states, family instead of a pretend chat group
rep("""  const summary = low7 >= 2 && tc7.length >= 2 ? t('md_summary', { n: low7, h: Math.round(sAvg), a: t('tag_' + tc7[0][0]), b: t('tag_' + tc7[1][0]) }) : t('md_summary_good', { h: Math.round(sAvg) });""",
    """  const hasSl = l7.some(m => m.sleep != null);
  const summary = !l7.length ? t('md_summary_none') : low7 >= 2 && tc7.length >= 2 ? t('md_summary', { n: low7, h: Math.round(sAvg), a: t('tag_' + tc7[0][0]), b: t('tag_' + tc7[1][0]) }) : hasSl ? t('md_summary_good', { h: Math.round(sAvg) }) : t('md_summary_nosleep');""")
rep("""  const lc = lastMoodCheck(S); const due = lc.d <= -14;""", """  const lc = lastMoodCheck(S); const due = !lc || lc.d <= -14;""")
rep("""        : `<section class="card"><div class="row"><span class="icon-sq soft">${ic('cal')}</span><div class="grow"><b>${t('md_check_next', { n: 14 + lc.d })}</b>""",
    """        : `<section class="card"><div class="row"><span class="icon-sq soft">${ic('cal')}</span><div class="grow"><b>${t('md_check_next', { n: 14 + lc.d })}</b>""")
rep("""        <div class="mt8">${tc14.map(([g, c]) => `<div class="hbar">""", """        <div class="mt8">${tc14.length ? '' : `<p class="small">${t('md_tags_none')}</p>`}${tc14.map(([g, c]) => `<div class="hbar">""")
rep("""        ${S.moodChecks.slice().reverse().map(c => {""", """        ${S.moodChecks.length ? '' : `<p class="small mt8">${t('md_past_none')}</p>`}${S.moodChecks.slice().reverse().map(c => {""")
rep("""        ${[['breathe', 'wind', 'md_s_breathe', 'md_s_breathe_sub'], ['circle', 'users', 'md_s_circle', 'md_s_circle_sub'], ['counsel', 'chat', 'md_s_counsel', 'md_s_counsel_sub']]""",
    """        ${[['breathe', 'wind', 'md_s_breathe', 'md_s_breathe_sub'], ['familyTalk', 'users', 'hh_family', 'hh_family_sub'], ['counsel', 'chat', 'md_s_counsel', 'md_s_counsel_sub']]""")
rep("""    <section class="card paper">${[['breathe', 'wind', 'hh_breathe', 'md_s_breathe_sub'], ['circle', 'users', 'hh_circle', 'md_s_circle_sub'], ['counsel', 'chat', 'hh_counsel', 'md_s_counsel_sub'], ['familyTalk', 'heart', 'hh_family', 'hh_family_sub']]""",
    """    <section class="card paper">${[['breathe', 'wind', 'hh_breathe', 'md_s_breathe_sub'], ['counsel', 'chat', 'hh_counsel', 'md_s_counsel_sub'], ['familyTalk', 'heart', 'hh_family', 'hh_family_sub'], ['family', 'users', 'me_family', 'me_family_sub']]""")
rep("""        <button class="li" data-a="go" data-v="circle"><span class="icon-sq sm">${ic('users', 18)}</span><span class="tx"><b>${t('sug_circle')}</b></span>${ic('chevR', 18)}</button>""",
    """        <button class="li" data-a="go" data-v="familyTalk"><span class="icon-sq sm">${ic('users', 18)}</span><span class="tx"><b>${t('sug_circle')}</b></span>${ic('chevR', 18)}</button>""")
rep("""A.sendRahulMood = () => { addAlert(""", """A.sendRahulMood = () => { if (!S.demo) { S.ui.rahulMood = false; A.compose('hard'); return; } addAlert(""")
rep("""A.ftSend = () => { toast(t('ft_sent'));""", """A.ftSend = () => { if (!S.demo) { msgSheet(plain(S.ui.ftMsg != null ? S.ui.ftMsg : t('ft_msg_default')), t('ft_msg_h')); return; } toast(t('ft_sent'));""")

# ---------------------------------------------------------------- RedFlag Radar: a real photo, real hospital and family links
rep("""    : `<div class="cam" role="img" aria-label="${t('wp_cam')}">""",
    """    : !S.demo ? `<div class="card paper center" style="padding:26px 16px"><span class="icon-sq" style="margin:0 auto;width:64px;height:64px">${ic('camera', 30)}</span><p class="mt12">${t('wp_hint')}</p>
        <input type="file" id="photo-in" accept="image/*" capture="environment" hidden><button class="btn block lg mt16" data-a="pickPhoto">${ic('camera', 20)}${t('wp_take')}</button></div><p class="xs muted mt8 center">${t('wp_privacy')}</p>`
    : `<div class="cam" role="img" aria-label="${t('wp_cam')}">""")
rep("""    ${ph ? `<div class="card paper rise"><div class="row top"><span class="thumb" role="img" aria-label="${t('wp_thumb')}"></span>""",
    """    ${ph ? `<div class="card paper rise"><div class="row top">${S.bflow.photoData ? `<img class="thumb" src="${S.bflow.photoData}" alt="${t('wp_thumb')}" style="object-fit:cover">` : `<span class="thumb" role="img" aria-label="${t('wp_thumb')}"></span>`}""")
rep("""A.retake = () => { S.bflow.photo = false; refresh(); };""", """A.retake = () => { S.bflow.photo = false; S.bflow.photoData = null; refresh(); };""")
rep("""    S.cur = { week, d: 0, level, findings: found.map(x => Object.assign({}, x, { resolved: false })), answers: Object.assign({}, a), photo: f.photo,""",
    """    S.cur = { week, d: 0, level, findings: found.map(x => Object.assign({}, x, { resolved: false })), answers: Object.assign({}, a), photo: f.photo, photoData: f.photoData || null,""")
rep("""  alertRahul: v => sheet(`""", """  alertRahul: v => !S.demo ? A.compose(v === 'red' ? 'red' : 'hard') : sheet(`""")
rep("""          <button class="big-call" data-a="alertRahul" data-v="red"><span class="icon-sq">${ic('users')}</span><span class="grow"><b>${S.ui.alertSent ? t('fa_sent') : t('res_red_alert')}</b><small>${t('fa_only')}</small></span>${S.ui.alertSent ? ic('check', 22, 3) : ''}</button>""",
    """          ${S.demo || S.privacy.alerts ? `<button class="big-call" data-a="alertRahul" data-v="red"><span class="icon-sq">${ic('users')}</span><span class="grow"><b>${S.ui.alertSent ? t('fa_sent') : t('res_red_alert')}</b><small>${t('fa_only')}</small></span>${S.ui.alertSent ? ic('check', 22, 3) : ''}</button>` : ''}""")
rep("""          <button class="btn sec block" data-a="remind2">""", """          <button class="btn sec block" data-a="hospital">${ic('pin', 18)}${t('hosp_title')}</button>
          <button class="btn sec block" data-a="remind2">""")
# the old simulated booking is replaced by openBooking() in screens.js
rep_between("/* Booking a doctor (simulated) */\nfunction openBooking() {", "Object.assign(A, {\n  bkDay:", "/* Booking a doctor: see openBooking() in the real-app screens */\n")
rep("""  bkConfirm: () => {
    const b = S.docBk;""", """  bkConfirm: () => {
    const b = S.docBk; if (!b) return;""")

# ---------------------------------------------------------------- Old screens renamed where the real version replaces them
rep("SCREENS.family = p => {", "const familyDemo = p => {")
rep("""  compose: v => sheet(`${sheetHead(t('msg_title'), 'send')}""", """  composeDemo: v => sheet(`${sheetHead(t('msg_title'), 'send')}""")
rep("""  msgSend: () => { closeOverlays(true); S.ui.msgDraft = null;""", """  msgSend: () => { if (!S.demo) return; closeOverlays(true); S.ui.msgDraft = null;""")

# ---------------------------------------------------------------- Nourish and Rebuild: plan content
rep("""      <p class="xs muted center mt16">${t('nr_foot')}</p>""",
    """      <section class="card"><div class="row top"><span class="icon-sq soft">${ic('leaf')}</span><div><b class="h-s">${t('nr_scheme_h')}</b><p class="mt4">${t('nr_scheme')} ${srcTag(17)}</p><div class="btn-row mt12" style="flex-wrap:wrap">${extLink(mapsHref(t('sch_ang_q')), ic('pin', 16) + t('sch_find_ang'), 'btn sm')}<button class="btn sm sec" data-a="go" data-v="schemes">${t('sch_title')}</button></div>
        <button class="li mt8" data-a="ckT" data-v="st_ang_reg" aria-pressed="${!!S.checkups.st_ang_reg}">${checkMark(S.checkups.st_ang_reg)}<span class="tx"><b>${t('st_ang_reg')}</b></span></button></div></div></section>
      <section class="card paper"><div class="row top"><span class="icon-sq soft">${ic('heart')}</span><div><b class="h-s">${t('nr_maa_h')}</b><p class="mt4">${t('nr_maa')}</p></div></div></section>
      <p class="xs muted center mt16">${t('nr_foot')}</p>""")
rep("""  meal: v => {
    const before = nutritionShare(S).todayMeals;""", """  meal: v => {
    const before = nutritionShare(S).todayMeals;""")
rep("""  ex: v => { withScore(() => { S.mov[v] = !S.mov[v]; },""", """  ex: v => { withScore(() => { S.mov[v] = !S.mov[v]; S.movEver = true; },""")
rep("""      ${[[7, 8, 'rb_lock1'], [9, 12, 'rb_lock2']].map(([a, b, k]) => `<button class="card card-btn" style="opacity:.75" data-a="locked" data-v="${a}"><div class="row"><span class="icon-sq soft">${ic('lock')}</span><div class="grow"><b>${t('rb_locked', { a, b, name: t(k) })}</b><p class="small muted">${t('rb_unlock', { n: a })}</p></div></div></button>`).join('')}""",
    """      ${[[7, 8, 'rb_lock1'], [9, 12, 'rb_lock2']].map(([a, b, k]) => w >= a ? `<section class="card"><div class="row"><span class="icon-sq">${ic('walk')}</span><div class="grow"><b>${t('rb_locked', { a, b, name: t(k) })}</b><p class="small muted">${t('rb_open')}</p></div></div></section>` : `<button class="card card-btn" style="opacity:.75" data-a="locked" data-v="${a}"><div class="row"><span class="icon-sq soft">${ic('lock')}</span><div class="grow"><b>${t('rb_locked', { a, b, name: t(k) })}</b><p class="small muted">${t('rb_unlock', { n: a })}</p></div></div></button>`).join('')}
      <section class="card paper"><div class="row top"><span class="icon-sq soft">${ic('user')}</span><div><b class="h-s">${t('rb_physio_h')}</b><p class="mt4">${t('rb_physio')} ${srcTag(28)}</p><button class="btn sm sec mt12" data-a="go" data-v="plans">${t('pl_title')}</button></div></div></section>""")

# ---------------------------------------------------------------- Alerts tab
rep("""      <section class="card" style="padding:6px 16px 6px 22px">
      ${S.alerts.map(a => {""", """      ${dueList().length ? `<section class="card"><h2 class="h-m">${t('due_h')}</h2>${dueList().map(x => `<button class="li" data-a="${x.act}" data-v="${x.v || ''}"><span class="icon-sq sm">${ic(x.ico, 18)}</span><span class="tx"><b>${t(x.k, x.v2)}</b></span>${ic('chevR', 18)}</button>`).join('')}</section>` : ''}
      <section class="card" style="padding:6px 16px 6px 22px">
      ${S.alerts.length ? '' : `<p class="small" style="padding:14px 0">${t('al_none')}</p>`}${S.alerts.map(a => {""")
rep("""      <button class="btn ghost block mt12" data-a="sampleNotif">${ic('bell', 18)}${t('al_preview')}</button>""",
    """      ${S.demo ? `<button class="btn ghost block mt12" data-a="sampleNotif">${ic('bell', 18)}${t('al_preview')}</button>` : `<button class="btn ghost block mt12" data-a="go" data-v="reminders">${ic('bell', 18)}${t('rm_title')}</button>`}""")
rep("""  if (name === 'body' || name === 'mood' || name === 'alerts' || name === 'me' || name === 'home') { tab(name); return; }""",
    """  if (name === 'body' || name === 'mood' || name === 'alerts' || name === 'me' || name === 'home') { tab(name); return; }
  if (!SCREENS[name]) { refresh(); return; }""")

# ---------------------------------------------------------------- Presenter panel: scenarios always use the demo, never real data
rep("""    <p class="small mt12">${t('qt_intro')}</p>""", """    <p class="small mt12">${t('qt_intro')}</p>
    <div class="qt-g">${S.demo ? `<button class="qt-b" data-a="exitDemo">${ic('x', 18)}<span class="grow">${t('qt_exit')}</span>${ic('chevR', 16)}</button>` : `<p class="xs muted">${t('qt_demo_note')}</p>`}</div>""")
rep("""    <div class="qt-g"><h3>${t('qt_g_data')}</h3>${b('connect', 'qt_connect')}${b('health', 'qt_health')}${b('rhr', 'qt_rhr', 'a')}</div>\n""", "")
rep("""function baseline() {
  const lang = S.lang, auto = S.ui.autoReset;""", """function baseline() {
  if (!S.demo) REAL = S;
  const lang = S.lang, auto = S.ui.autoReset;""")
rep("""  begin: () => { const lang = S.lang, auto = S.ui.autoReset; S = freshState();""", """  begin: () => { if (!S.demo) REAL = S; const lang = S.lang, auto = S.ui.autoReset; S = freshState();""")
rep("""  reset: () => { const auto = S.ui.autoReset; S = null; S = freshState();""", """  reset: () => { if (!S.demo) REAL = S; const auto = S.ui.autoReset; S = null; S = freshState();""")
rep("""  sampleNotif: () => {
    if (!S.onboarded) {""", """  sampleNotif: () => {
    if (!S.demo) enterDemo();
    if (!S.onboarded) {""")

# ---------------------------------------------------------------- The three schemes inside the core flows
# MoodPulse: Tele-MANAS on any mood check that is not Green
rep("""      <section class="card rise d2"><h2 class="h-m">${t('mr_suggest')}</h2><div class="mt12">${sug}</div></section>""",
    """      ${lv !== 'green' ? teleManasNote() : ''}
      <section class="card rise d2"><h2 class="h-m">${t('mr_suggest')}</h2><div class="mt12">${sug}</div></section>""")
# RedFlag Radar Red: SUMAN line under the red result
rep("""        <p class="small center mt20" style="font-weight:700;color:#fff">${t('res_red_line')}</p>""",
    """        <p class="small center mt20" style="font-weight:700;color:#fff">${t('res_red_line')}</p>
        <p class="small center mt8" style="color:#fff">${t('res_red_suman')}</p>
        <button class="btn block mt12" style="background:#fff;color:#A91523" data-a="sendHosp" data-v="red">${ic('send', 18)}${t('cm_coming', { h: hospName() })}</button>""")
# RedFlag Radar Amber: SUMAN card before the not-a-diagnosis note
rep("""        ${tips.length ? `<section class="card"><h2 class="h-m">${t('res_wait')}</h2>${tips.map(x => `<div class="tip"><span class="icon-sq soft">${ic('leaf', 18)}</span><span>${x}</span></div>`).join('')}</section>` : ''}
        ${notDx}""", """        ${tips.length ? `<section class="card"><h2 class="h-m">${t('res_wait')}</h2>${tips.map(x => `<div class="tip"><span class="icon-sq soft">${ic('leaf', 18)}</span><span>${x}</span></div>`).join('')}</section>` : ''}
        ${sumanNote()}
        ${notDx}""")

# ---------------------------------------------------------------- New code, strings and boot
parts = ROOT / 'parts'
new_code = '\n'.join((parts / f).read_text() for f in ['core.js', 'screens.js', 'strings.js', 'v2.js', 'strings2.js', 'v3.js', 'strings3.js', 'v4.js', 'strings4.js', 'v5.js'])
rep("/* ---------- Boot ---------- */", new_code + "\n/* ---------- Boot ---------- */")
rep("""  host = $('#host'); phone = $('#phone'); layer = $('#layer'); tabbarEl = $('#tabbar');
  S = freshState();""", """  host = $('#host'); phone = $('#phone'); layer = $('#layer'); tabbarEl = $('#tabbar');
  S = loadLocal() || realState();
  famFromLink();
  if (!S.onboarded) { try { const nl = (navigator.language || '').toLowerCase(); if (nl.startsWith('hi') && !S.lang) S.lang = 'hi'; } catch (e) { /* ignore */ } }
  document.addEventListener('change', e => { if (e.target && e.target.id === 'photo-in') onPhoto(e); });
  document.addEventListener('click', onSentLink);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); else checkNewDay(); });
  window.addEventListener('pagehide', () => flush());
  setInterval(checkNewDay, 60000);""")
rep("""  R.stack = [{ name: 'splash', p: {} }];
  render('none'); renderPanel();
}
boot();""", """  R.stack = [{ name: S.onboarded ? 'home' : 'splash', p: {} }];
  render('none'); renderPanel();
  connectAccount();
}
boot();""")

# ---------------------------------------------------------------- CSS and page text
css = (ROOT / 'parts' / 'extra.css').read_text()
head = head.replace('</style>\n</head>', css + '\n</style>\n</head>', 1)
head = head.replace('<title>Mothers First</title>', '<title>Mothers First</title>\n<meta name="claude:search" content="A postpartum wellness app for the mother in the 12 months after birth. She logs a daily mood, does a 2-minute weekly body check that shows Green, Amber or Red, and follows a Recovery Score from 0 to 100, in a dusty-rose phone-style interface. Also includes reminders, a doctor summary, government schemes, Family Mode and Hindi. Similar to a health tracker or maternal care companion.">', 1)
head = head.replace('content="Mothers First: an interactive prototype of a health app for the mother in the year after birth."',
                    'content="Mothers First: a postpartum wellness app that checks on the mother\'s mind and body for the 12 months after birth."')
js = js.replace('Mothers First needs JavaScript to run this prototype.', 'Mothers First needs JavaScript to run.')
out = head + '\n' + js
(ROOT / 'out').mkdir(exist_ok=True)
(ROOT / 'out' / 'index.html').write_text(out)
# a copy of the script alone, for syntax checks
script = out[out.find('<script>') + 8: out.rfind('</script>')]
(ROOT / 'out' / 'app.js').write_text(script)
print('ok', len(out))
