/* =====================================================================
   VERSION 4 · 11 December 2026 · Watch connection (DEMO)
   Shows how the phone app will read Apple Health (iPhone) and Health Connect (Android):
   pick a watch, allow data, see last night's sleep, readings and watch alerts,
   plus mood logging and SOS from the wrist. Demo data only: nothing is read or sent.
   ===================================================================== */
IC.watch = '<rect x="6" y="6" width="12" height="12" rx="3.5"/><path d="M9 6l.8-3.2h4.4L15 6M9 18l.8 3.2h4.4L15 18M12 9.5V12l1.6 1.2"/>';

const W_DEVICES = [
  { id: 'apple', name: 'Apple Watch', via: 'ah' },
  { id: 'whoop', name: 'WHOOP', via: 'both' },
  { id: 'fitbit', name: 'Fitbit or Pixel Watch', via: 'hc' },
  { id: 'samsung', name: 'Samsung Galaxy Watch', via: 'hc' },
  { id: 'bands', name: 'Noise, boAt, Fire-Boltt, Amazfit', via: 'hc', budget: true },
  { id: 'garmin', name: 'Garmin', via: 'both' },
  { id: 'phone', name: '', via: 'phone' }
];
const wDev = () => W_DEVICES.find(d => d.id === (S.ui.wDev || 'apple')) || W_DEVICES[0];
const wDevName = d => d.id === 'phone' ? t('w_phone') : d.name;
const wVia = d => t('w_via_' + (d.via === 'both' ? (S.ui.wOs === 'android' ? 'hc' : 'ah') : d.via));

/* last night, minute by minute from 11:00 pm: 0 awake, 1 REM, 2 light, 3 deep */
const W_NIGHT_START = 23 * 60;
const W_CHUNKS = [[0, 15, 'w'], [15, 85, 's'], [85, 125, 'w'], [125, 220, 's'], [220, 260, 'w'], [260, 310, 's'], [310, 350, 'w'], [350, 375, 's'], [375, 420, 'w']];
function wNight() {
  const seg = [];
  W_CHUNKS.forEach(([a, b, k]) => {
    if (k === 'w') { seg.push([a, b, 0]); return; }
    const L = b - a; const p = [[0, .28, 2], [.28, .52, L > 45 ? 3 : 2], [.52, .74, 2], [.74, 1, 1]];
    p.forEach(([x, y, lv]) => seg.push([a + Math.round(L * x), a + Math.round(L * y), lv]));
  });
  return seg;
}
const W_SUM = { asleep: 240, wakes: 4, longest: 95, nap: 25 };
const hm = m => t('w_hm', { h: Math.floor(m / 60), m: m % 60 });
const clockAt = m => { const d = new Date(2026, 0, 1, 0, 0); d.setMinutes(W_NIGHT_START + m); return d.toLocaleTimeString(S.lang === 'hi' ? 'hi-IN' : 'en-IN', { hour: 'numeric', minute: '2-digit' }); };

function wHypno() {
  const seg = wNight(); const Wd = 340, Ht = 150, L = 46, R = 6, T = 10, rowH = 30, span = 420;
  const x = m => L + (Wd - L - R) * m / span; const y = lv => T + [0, 1, 2, 3][lv] * rowH;
  const col = ['#E58F96', '#9B7BC0', '#C9A2C0', '#5E3A86'];
  let s = `<svg viewBox="0 0 ${Wd} ${Ht}" style="width:100%" role="img" aria-label="${esc(t('w_hyp_aria'))}">`;
  ['w_st_awake', 'w_st_rem', 'w_st_light', 'w_st_deep'].forEach((k, i) => { s += `<text x="${L - 6}" y="${y(i) + 13}" text-anchor="end" font-size="9.5" fill="var(--ink-3)" style="font-family:var(--sans);font-weight:600">${esc(t(k))}</text><line x1="${L}" x2="${Wd - R}" y1="${y(i) + 9}" y2="${y(i) + 9}" stroke="rgba(108,35,35,.08)"/>`; });
  seg.forEach(([a, b, lv]) => { s += `<rect x="${x(a)}" y="${y(lv)}" width="${Math.max(1.5, x(b) - x(a) - .6)}" height="18" rx="3" fill="${col[lv]}"/>`; });
  W_CHUNKS.filter(c => c[2] === 'w' && c[0] > 0 && c[1] < span).forEach(c => { const cx = x((c[0] + c[1]) / 2); s += `<g transform="translate(${cx - 7} ${Ht - 32})" fill="none" stroke="#A0304A" stroke-width="1.6" stroke-linecap="round"><circle cx="7" cy="5" r="3.2"/><path d="M2 14c.8-3 2.6-4.5 5-4.5s4.2 1.5 5 4.5"/></g>`; });
  [0, 120, 240, 360].forEach(m => { s += `<text x="${x(m)}" y="${Ht - 2}" text-anchor="middle" font-size="9.5" fill="var(--ink-3)" style="font-family:var(--sans)">${esc(clockAt(m))}</text>`; });
  return s + '</svg>';
}
function wSpark(arr, color) {
  const w = 84, h = 26, mn = Math.min(...arr), mx = Math.max(...arr), r = mx - mn || 1;
  const pts = arr.map((v, i) => `${(i * (w - 6) / (arr.length - 1) + 3).toFixed(1)},${(h - 4 - (v - mn) / r * (h - 8)).toFixed(1)}`);
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${pts[pts.length - 1].split(',')[0]}" cy="${pts[pts.length - 1].split(',')[1]}" r="3" fill="${color}"/></svg>`;
}
function wWrist() {
  // a plain, unbranded watch: her quick mood and SOS
  const f = (m, cx) => `<g class="col" data-a="wFace" data-v="${m}" role="button" tabindex="0" aria-label="${esc(t('mood_' + m))}" transform="translate(${cx - 19} 70)"><circle cx="19" cy="19" r="19" fill="${MOOD_HEX[m]}"/>${m === 'great' ? '<path d="M11 21c2 5 14 5 16 0" stroke="#3B1F1F" stroke-width="2.4" fill="none" stroke-linecap="round"/>' : m === 'okay' ? '<path d="M12 24h14" stroke="#3B1F1F" stroke-width="2.4" stroke-linecap="round"/>' : '<path d="M11 27c2-5 14-5 16 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>'}<circle cx="13" cy="14" r="2" fill="${m === 'low' ? '#fff' : '#3B1F1F'}"/><circle cx="25" cy="14" r="2" fill="${m === 'low' ? '#fff' : '#3B1F1F'}"/></g>`;
  return `<svg viewBox="0 0 220 250" style="width:min(220px,62%);display:block;margin:6px auto 0" role="group" aria-label="${esc(t('w_wrist_aria'))}">
    <rect x="62" y="0" width="96" height="40" rx="12" fill="#3B2A2D"/><rect x="62" y="210" width="96" height="40" rx="12" fill="#3B2A2D"/>
    <rect x="30" y="22" width="160" height="206" rx="44" fill="#1E1316"/><rect x="40" y="32" width="140" height="186" rx="36" fill="#0B0708"/>
    <rect x="188" y="88" width="8" height="34" rx="3" fill="#3B2A2D"/>
    <text x="110" y="56" text-anchor="middle" font-size="13" fill="#F3D9D6" style="font-family:var(--sans);font-weight:700">${esc(t('w_wrist_q'))}</text>
    ${f('great', 66)}${f('okay', 110)}${f('low', 154)}
    <g class="col" data-a="wSOS" role="button" tabindex="0" aria-label="${esc(t('w_sos_aria'))}"><rect x="58" y="136" width="104" height="34" rx="17" fill="#C21F2F"/><text x="110" y="158" text-anchor="middle" font-size="13" fill="#fff" style="font-family:var(--sans);font-weight:800">${esc(t('w_sos'))}</text></g>
    <text x="110" y="196" text-anchor="middle" font-size="10.5" fill="#B9A0A0" style="font-family:var(--sans)">${esc(t('w_wrist_hold'))}</text></svg>`;
}

/* ---------- My watch ---------- */
SCREENS.watch = () => {
  const d = wDev(); const T = TRK_DEMO; const last = a => a[a.length - 1];
  const tile = (icon, lab, val, note, arr, color) => `<div class="card flat" style="margin:0;padding:12px;background:var(--paper)"><div class="row" style="gap:6px;color:var(--ink-3)">${ic(icon, 15)}<span class="xs" style="font-weight:700">${lab}</span></div>
    <b style="display:block;font-size:22px;margin-top:4px;color:#6C2323">${val}</b><p class="xs muted">${note}</p>${arr ? `<div class="mt4">${wSpark(arr, color)}</div>` : ''}</div>`;
  const realNote = S.demo ? '' : `<div class="note mt12"><span class="icon-sq sm">${ic('info', 18)}</span><div><b>${t('w_real_h')}</b><p class="small">${t('w_real')}</p></div></div>`;
  return {
    tab: 'body', title: t('w_title'),
    html: hdr(t('w_title'), { sub: t('w_sub') }) + `<div class="scr-body">${realNote}
      <section class="card rise" style="background:#2B1A1D;color:#fff"><div class="row"><span class="icon-sq" style="background:rgba(255,255,255,.12);color:#fff">${ic(d.id === 'phone' ? 'phone' : 'watch')}</span>
        <div class="grow"><b class="h-s" style="color:#fff">${esc(wDevName(d))}</b><p class="xs" style="color:#E9C9C6">${wVia(d)} · ${t('w_synced')}</p></div>
        <button class="btn sm" style="background:rgba(255,255,255,.14);color:#fff" data-a="go" data-v="wPick">${t('w_change')}</button></div>
        <p class="xs mt8" style="color:#E9C9C6">${ic('lock', 12)} ${t('w_private')}</p></section>
      ${d.id === 'phone' ? `<section class="card"><h2 class="h-m">${t('w_phone_h')}</h2><p class="small mt4">${t('w_phone_p')}</p></section>` : `
      <section class="card rise d1"><div class="row" style="align-items:baseline"><h2 class="h-m grow">${t('w_night_h')}</h2><span class="xs muted">${t('w_night_from', { a: esc(clockAt(0)), b: esc(clockAt(420)) })}</span></div>
        <div class="mt8" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center">
          <div><b style="font-size:21px;color:#6C2323">${hm(W_SUM.asleep)}</b><p class="xs muted">${t('w_asleep')}</p></div>
          <div><b style="font-size:21px;color:#6C2323">${W_SUM.wakes}</b><p class="xs muted">${t('w_wakes')}</p></div>
          <div><b style="font-size:21px;color:#6C2323">${hm(W_SUM.longest)}</b><p class="xs muted">${t('w_longest')}</p></div></div>
        <div class="mt8">${wHypno()}</div>
        <p class="small mt8">${t('w_night_note', { nap: hm(W_SUM.nap), wk: weekNow(), ref: ppSleep(weekNow()) })}</p></section>
      <section class="card rise d2"><h2 class="h-m">${t('w_today_h')}</h2>
        <div class="mt8" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          ${tile('heart', t('w_rhr'), last(T.rhr) + ' ' + t('w_bpm'), t('w_rhr_n'), T.rhr, '#A0304A')}
          ${tile('pulse', t('w_hrv'), last(T.hrv) + ' ms', t('w_hrv_n'), T.hrv, '#5B5BD6')}
          ${tile('drop', t('w_spo2'), last(T.spo2) + '%', t('w_spo2_n'), T.spo2, '#009489')}
          ${tile('walk', t('w_steps'), last(T.steps).toLocaleString('en-IN'), t('w_steps_n'), T.steps.slice(0, -1).concat([last(T.steps)]), '#BF6F00')}
          ${tile('thermo', t('w_temp'), '+0.1 °C', t('w_temp_n'), null)}
          ${tile('moon', t('w_sleep24'), hm(W_SUM.asleep + W_SUM.nap), t('w_sleep24_n'), T.sleep, '#7B679B')}
        </div>
        <div class="note mt12"><span class="icon-sq sm">${ic('gauge', 18)}</span><div><b>${t('w_score_h')}</b><p class="small">${t('w_score_p')}</p></div></div>
        <button class="btn sec block mt8" data-a="go" data-v="score">${t('w_score_btn')}</button></section>`}
      <section class="card"><h2 class="h-m">${t('w_alerts_h')}</h2><p class="small muted mt4">${t('w_alerts_sub')}</p>
        ${['fever', 'sleep', 'fast'].map(k => `<button class="li" data-a="wTry" data-v="${k}"><span class="icon-sq sm">${ic(k === 'fever' ? 'thermo' : k === 'sleep' ? 'moon' : 'heart', 18)}</span><span class="tx"><b>${t('w_al_' + k)}</b><small>${t('w_al_' + k + '_when')}</small></span>${ic('chevR', 16)}</button>`).join('')}</section>
      <section class="card"><h2 class="h-m">${t('w_wrist_h')}</h2><p class="small muted mt4">${t('w_wrist_sub')}</p>${wWrist()}</section>
      <p class="xs muted" style="text-align:center;margin:6px 10px 18px">${t('w_demo_foot')}</p>
    </div>`
  };
};

/* ---------- Pick a watch ---------- */
SCREENS.wPick = () => {
  const os = S.ui.wOs || 'iphone';
  const list = W_DEVICES.filter(d => os === 'iphone' ? d.via !== 'hc' : d.via !== 'ah');
  return {
    tab: 'body', title: t('w_pick_title'),
    html: hdr(t('w_pick_title'), { sub: t('w_pick_sub') }) + `<div class="scr-body">
      <div class="row" style="gap:6px" role="group" aria-label="${t('w_os')}">${['iphone', 'android'].map(o => `<button class="chip" data-a="wOs" data-v="${o}" aria-pressed="${o === os}">${t('w_os_' + o)}</button>`).join('')}</div>
      <section class="card mt12" style="background:var(--blush)"><div class="row top"><span class="icon-sq">${ic(os === 'iphone' ? 'heart' : 'shield')}</span><div class="grow"><b class="h-s">${t('w_hub_' + os)}</b><p class="small mt4">${t('w_hub_' + os + '_p')}</p></div></div></section>
      <section class="card">${list.map(d => `<button class="li" data-a="wDev" data-v="${d.id}"><span class="icon-sq sm">${ic(d.id === 'phone' ? 'phone' : 'watch', 18)}</span><span class="tx"><b>${esc(wDevName(d))}${d.budget ? ` <span class="pill" style="font-size:11px;margin-left:4px">${t('w_budget')}</span>` : ''}</b><small>${d.via === 'phone' ? t('w_via_phone') : t('w_via_' + (os === 'iphone' ? 'ah' : 'hc'))}</small></span>${ic('chevR', 16)}</button>`).join('')}</section>
      <p class="xs muted mt8">${t('w_pick_note')}</p>
    </div>`
  };
};

/* ---------- Connecting (animated) ---------- */
const W_STEPS = ['w_s1', 'w_s2', 'w_s3', 'w_s4'];
SCREENS.wSync = () => {
  const d = wDev(); const n = S.ui.wStep || 0; const os = S.ui.wOs || 'iphone';
  const hub = t(d.via === 'phone' ? 'w_via_phone' : os === 'iphone' ? 'w_hub_iphone' : 'w_hub_android');
  return {
    tab: 'body', title: t('w_sync_title'),
    html: hdr(t('w_sync_title'), {}) + `<div class="scr-body">
      <div style="text-align:center;margin:18px 0 8px"><span class="icon-sq" style="width:84px;height:84px;border-radius:26px;background:#6C2323;color:#fff;margin:auto">${ic(d.id === 'phone' ? 'phone' : 'watch', 44)}</span>
        <h2 class="h-m mt12">${esc(wDevName(d))}</h2><p class="small muted">${hub}</p></div>
      <section class="card">${W_STEPS.map((k, i) => `<div class="li" style="opacity:${i <= n ? 1 : .4}"><span class="icon-sq sm" style="${i < n ? 'background:#2E7D5B;color:#fff' : ''}">${i < n ? ic('check', 16) : i === n ? `<span class="w-spin"></span>` : ic('clock', 16)}</span><span class="tx"><b>${t(k, { hub: plain(hub) })}</b>${k === 'w_s2' ? `<small>${t('w_s2_list')}</small>` : ''}</span></div>`).join('')}</section>
      ${n >= W_STEPS.length ? `<button class="btn block lg" data-a="wDone">${t('w_see')}</button>` : `<p class="xs muted" style="text-align:center">${t('w_sync_wait')}</p>`}
    </div>`
  };
};
let wTimer = null;
function wRun() {
  clearTimeout(wTimer);
  wTimer = setTimeout(function step() {
    const top = R.stack[R.stack.length - 1]; if (!top || top.name !== 'wSync') return;
    S.ui.wStep = (S.ui.wStep || 0) + 1; refresh();
    if (S.ui.wStep < W_STEPS.length) wTimer = setTimeout(step, 750);
  }, 700);
}

/* ---------- actions ---------- */
Object.assign(A, {
  wOs: v => { S.ui.wOs = v; refresh(); },
  wDev: v => { S.ui.wDev = v; S.ui.wStep = 0; go('wSync'); wRun(); },
  wDone: () => { S.ui.wConnected = true; toast(t('w_connected', { d: plain(wDevName(wDev())) }), 'check'); R.stack = R.stack.filter(x => x.name !== 'wSync' && x.name !== 'wPick'); if (R.stack[R.stack.length - 1].name !== 'watch') go('watch'); else refresh(); },
  wTry: k => {
    const body = { fever: 'w_al_fever_p', sleep: 'w_al_sleep_p', fast: 'w_al_fast_p' }[k];
    const btns = k === 'sleep'
      ? `<button class="btn block lg mt16" data-a="wAskFamily">${ic('users', 18)}${t('w_ask_family')}</button>`
      : `<button class="btn block lg mt16" data-a="wBody">${t('w_do_check')}</button>${k === 'fast' ? `<a class="btn red block mt8" href="tel:108">${ic('phone', 18)}${t('w_call108')}</a>` : ''}`;
    sheet(`${sheetHead(t('w_al_' + k), k === 'fever' ? 'thermo' : k === 'sleep' ? 'moon' : 'heart')}
      <p class="xs muted">${t('w_from_watch', { d: esc(wDevName(wDev())) })}</p><p class="mt8">${t(body)}</p>${btns}
      <button class="btn ghost block mt8" data-a="closeSheet">${t('w_not_now')}</button><p class="xs muted mt8">${t('w_screen_note')}</p>`, { label: t('w_al_' + k) });
  },
  wBody: () => { closeOverlays(true); tab('body'); },
  wAskFamily: () => {
    closeOverlays(true);
    sheet(`${sheetHead(t('w_fam_h'), 'users')}<div class="card paper flat mt8" style="padding:12px 14px"><p class="small">${t('w_fam_msg', { name: esc(motherName()) })}</p></div>
      <button class="btn block lg mt16" data-a="wSent">${t('w_send_wa')}</button><p class="xs muted mt8">${t('w_demo_send')}</p>`, { label: t('w_fam_h') });
  },
  wSent: () => { closeOverlays(true); toast(t('w_demo_sent'), 'info'); },
  wFace: m => {
    if (S.demo) { const ex = S.moods.find(x => x.d === 0); if (ex) ex.mood = m; else S.moods.push({ d: 0, mood: m, tags: [], sleep: 4, nk: '', note: '' }); }
    toast(t('w_logged', { m: plain(t('mood_' + m)) }), 'check'); refresh();
  },
  wSOS: () => sheet(`${sheetHead(t('w_sos_h'), 'alert')}<p>${t('w_sos_p')}</p>
      <div class="card paper flat mt12" style="padding:12px 14px"><p class="small">${t('w_sos_msg', { name: esc(motherName()) })}</p></div>
      <button class="btn red block lg mt16" data-a="wSent">${t('w_sos_test')}</button><button class="btn ghost block mt8" data-a="closeSheet">${t('w_not_now')}</button>`, { label: t('w_sos_h') })
});

/* ---------- ways in ---------- */
(() => { const st = document.createElement('style'); st.textContent = `.w-spin{width:16px;height:16px;border-radius:50%;border:2.5px solid rgba(108,35,35,.25);border-top-color:#6C2323;animation:wspin .8s linear infinite;display:inline-block}@keyframes wspin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.w-spin{animation:none}}`; document.head.appendChild(st); })();
function wHomeCard() {
  const d = wDev(); const T = TRK_DEMO;
  return `<button class="card card-btn rise" data-a="go" data-v="watch" style="background:#2B1A1D;color:#fff;text-align:left"><div class="row"><span class="icon-sq" style="background:rgba(255,255,255,.12);color:#fff">${ic(d.id === 'phone' ? 'phone' : 'watch')}</span>
    <div class="grow"><p class="xs" style="color:#E9C9C6;font-weight:700;letter-spacing:.04em;text-transform:uppercase">${t('w_home_eyebrow', { d: esc(wDevName(d)) })}</p>
    <b class="h-s" style="color:#fff">${t('w_home_line', { s: hm(W_SUM.asleep), w: W_SUM.wakes })}</b><p class="xs" style="color:#E9C9C6">${t('w_home_sub', { r: T.rhr[T.rhr.length - 1], st: T.steps[T.steps.length - 1].toLocaleString('en-IN') })}</p></div>${ic('chevR', 18)}</div></button>`;
}
const _home4 = SCREENS.home;
SCREENS.home = p => {
  const o = _home4(p);
  if (!S.demo || S.role === 'family') return o;
  const at = `<section class="card rise d2"><div class="row" style="align-items:baseline"><h2 class="h-m grow">${t('due_h')}</h2>`;
  o.html = o.html.includes(at) ? o.html.replace(at, wHomeCard() + at) : o.html;
  return o;
};
const _health4 = SCREENS.health;
SCREENS.health = () => {
  const o = _health4();
  const card = `<button class="card card-btn" data-a="go" data-v="${S.demo ? 'watch' : 'wPick'}" style="background:var(--blush)"><div class="row"><span class="icon-sq">${ic('watch')}</span><div class="grow"><b class="h-s">${t(S.demo ? 'w_title' : 'w_pick_title')}</b><p class="small muted">${t(S.demo ? 'w_health_sub' : 'w_health_sub_real')}</p></div>${ic('chevR', 18)}</div></button>`;
  o.html = o.html.replace('<div class="scr-body">', '<div class="scr-body">' + card);
  return o;
};
const _me4 = SCREENS.me;
SCREENS.me = () => {
  const o = _me4();
  const row = `<button class="li" data-a="go" data-v="${S.demo ? 'watch' : 'wPick'}"><span class="icon-sq">${ic('watch')}</span><span class="tx"><b>${t('w_me')}</b><small>${t('w_me_sub')}</small></span>${ic('chevR', 18)}</button>`;
  const atCare = `<h2 class="h-m" style="margin-bottom:4px">${t('me_care')}</h2>`;
  if (o.html.includes(atCare)) o.html = o.html.replace(atCare, atCare + row);
  return o;
};
RULES.version = '0.4 (11 Dec 2026, draft for doctor review)';
RULES.watch = { status: 'Demo in the web app; real reading needs the phone app', sources: 'Apple Health (iPhone) and Health Connect (Android), so most watches and bands work', reads: 'Sleep, resting heart rate, heart rate variability, blood oxygen, steps, skin temperature', alerts: { fever: 'Resting pulse 10+ above her normal for 2 days and skin temperature up: suggest a body check', sleep: 'Under 4 hours of sleep a night for 3 nights: suggest asking family to take a night feed', fast: 'Resting pulse above 100 for 3 days: body check; chest pain, breathlessness or fainting: call 108' } };
window.__mfTest4 = { wNight, get S() { return S; } };
