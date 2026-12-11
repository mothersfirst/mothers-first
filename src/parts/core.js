/* =====================================================================
   REAL APP · saving, the mother's own profile, day and week rollover,
   demo mode kept apart from real data
   ===================================================================== */
const STORE_KEY = 'mothersfirst.app.v1';
const dayNum = () => { const n = new Date(); return Math.floor((n.getTime() - n.getTimezoneOffset() * 60000) / 864e5); };
let curDay = dayNum();
let REAL = null; // the mother's own data while the demo is open
const P = { db: null, uid: null, read: false, where: 'device', timer: null, last: '' };
const weekOf = s => Math.max(1, Math.floor(-s.profile.deliveryOff / 7));
const NO_MEALS = () => ({ cer: false, pul: false, veg: false, fru: false, mil: false, nut: false, oil: false });
const NO_MOV = () => ({ breath: false, tilt: false, walk: false, pf: false });

function blankUI() { return { shown: null, nudgeOff: false, layer: null, trendSel: 99, large: false, flowSaved: false, autoReset: false, voice: false }; }
function realState() {
  return {
    v: 1, demo: false, lang: S ? S.lang : 'en', onboarded: false, consent: false,
    profile: { name: '', delivery: 'normal', deliveryOff: -7, firstBaby: true, diet: 'veg', babyName: '', partnerName: '', partnerPhone: '', hospital: '', hospitalPhone: '', doctor: '', working: false, returnOff: null, plan: 'free', planCode: '', contacts: [] },
    privacy: { hospital: false, family: false, alerts: true, moodShare: true, shareScore: false },
    moods: [], moodChecks: [], bodyHist: [], cur: null, extra: [], selfHarm: false,
    nut: { hist: [], meals: NO_MEALS(), water: 0, goal: 9 },
    rb: { cleared: false, work: 0, days: 5, commute: 0, chores: 3, baby: 6, sleep: 7, log: [], ever: false }, careLog: [], role: '', fam: { me: '', her: '', rel: '', phone: '', alerts: [] },
    mov: NO_MOV(), movEver: false,
    trk: { on: false, kind: 'watch', perms: {}, syncAt: 0, data: { rhr: [], hrv: [], sleep: [], steps: [], spo2: [] } },
    man: { rhr: [], sleep: [], steps: [], spo2: [] }, bp: null,
    scoreHist: [], scoreWeeks: [], lastWeekParts: null,
    alerts: [], summaryAdds: [], reminders: [], appts: [], checkups: {}, ashaVisits: {}, ashaName: '', rtw: [],
    remOn: { mood: true, mc: true, body: true, asha: true, schemes: true },
    savedDay: dayNum(), savedAt: 0, ui: blankUI()
  };
}
function hydrate(o) {
  const base = realState(); const s = Object.assign(realState(), o);
  s.profile = Object.assign(base.profile, o.profile || {});
  s.privacy = Object.assign(base.privacy, o.privacy || {});
  s.nut = Object.assign(base.nut, o.nut || {});
  s.remOn = Object.assign(base.remOn, o.remOn || {});
  s.rb = Object.assign(base.rb, o.rb || {}); s.fam = Object.assign(base.fam, o.fam || {});
  if (!s.nut.meals || !('cer' in s.nut.meals)) s.nut.meals = NO_MEALS();
  if (s.nut.goal === 10) s.nut.goal = 9;
  if (!Array.isArray(s.careLog)) s.careLog = [];
  s.ui = Object.assign(blankUI(), { large: !!(o.ui && o.ui.large), voice: !!(o.ui && o.ui.voice) });
  s.demo = false;
  const delta = dayNum() - (o.savedDay || dayNum());
  if (delta > 0) rollover(s, delta);
  s.savedDay = dayNum();
  return s;
}
/* A new day (or week) since the last visit: close the old days, then move every date back */
function rollover(s, delta) {
  const wkOld = weekOf(s);
  const wkNew = Math.max(1, Math.floor((-s.profile.deliveryOff + delta) / 7));
  if (wkNew !== wkOld) {
    const keep = S; S = s; let sc = null; try { sc = computeScore(s); } catch (e) { sc = null; } S = keep;
    if (sc && sc.ready && !sc.hidden) { s.scoreHist.push(sc.total); s.scoreWeeks.push(wkOld); s.lastWeekParts = Object.assign({}, sc.parts); }
    if (s.cur) { const c = s.cur; delete c.photoData; s.bodyHist.push(c); s.cur = null; }
    s.mov = NO_MOV();
    s.scoreHist = s.scoreHist.slice(-52); s.scoreWeeks = s.scoreWeeks.slice(-52); s.bodyHist = s.bodyHist.slice(-60);
  }
  const meals = Object.values(s.nut.meals).filter(Boolean).length, water = s.nut.water;
  for (let i = 0; i < Math.min(delta, 7); i++) s.nut.hist.push(i === 0 ? { m: meals >= 5 ? 1 : 0, w: water >= s.nut.goal ? 1 : 0, u: meals || water ? 1 : 0 } : { m: 0, w: 0, u: 0 });
  s.nut.hist = s.nut.hist.slice(-7); s.nut.meals = NO_MEALS(); s.nut.water = 0;
  const sh = x => { if (x && typeof x.d === 'number') x.d -= delta; };
  [s.moods, s.moodChecks, s.bodyHist, s.alerts, s.reminders, s.appts, s.extra, s.rtw, s.careLog, s.rb && s.rb.log].forEach(a => (a || []).forEach(sh));
  if (s.rb) s.rb.log = (s.rb.log || []).filter(x => x.d > -60); if (s.careLog) s.careLog = s.careLog.filter(x => x.d > -400).slice(-200);
  sh(s.cur); sh(s.bp);
  s.profile.deliveryOff -= delta; if (s.profile.returnOff != null) s.profile.returnOff -= delta;
  s.moods = s.moods.filter(m => m.d > -400); s.moodChecks = s.moodChecks.filter(m => m.d > -400);
  s.alerts = s.alerts.filter(a => a.d > -90).slice(0, 80); s.reminders = s.reminders.filter(r => r.d > -14); s.appts = s.appts.filter(a => a.d > -60);
  s.ui.nudgeOff = false;
}

/* ---------- Save: this device right away, the account when signed in ---------- */
function snapshot() {
  const skip = { draft: 1, mflow: 1, bflow: 1, lastStrip: 1, conn: 1, book: 1, docBk: 1, prof: 1 };
  const c = JSON.parse(JSON.stringify(S, (k, v) => skip[k] ? undefined : v));
  c.ui = { large: !!S.ui.large, voice: !!S.ui.voice }; c.savedDay = curDay; c.savedAt = Date.now();
  return c;
}
function save(now) {
  if (!S || S.demo || !S.onboarded) return;
  clearTimeout(P.timer); P.timer = setTimeout(flush, now ? 0 : 400);
}
let dbBusy = false, dbNext = null;
function dbWrite(json, at) {
  if (!P.db || !P.uid || !P.read) return;
  if (dbBusy) { dbNext = [json, at]; return; }
  dbBusy = true;
  Promise.resolve().then(() => P.db.collection('data/users/' + P.uid).doc('state').set({ json, at }))
    .then(() => { P.where = 'account'; }).catch(() => { P.where = 'device'; })
    .then(() => { dbBusy = false; if (dbNext) { const n = dbNext; dbNext = null; dbWrite(n[0], n[1]); } });
}
function flush() {
  if (!S || S.demo || !S.onboarded) return;
  const snap = snapshot(); const json = JSON.stringify(snap); const key = json.replace(/"savedAt":\d+/, '');
  if (key === P.last) return; P.last = key; S.savedAt = snap.savedAt;
  try { localStorage.setItem(STORE_KEY, json); } catch (e) { /* storage can be unavailable; the account copy still works */ }
  dbWrite(json, snap.savedAt);
}
function loadLocal() {
  try { const j = localStorage.getItem(STORE_KEY); if (j) return hydrate(JSON.parse(j)); } catch (e) { /* ignore a damaged copy */ }
  return null;
}
async function connectAccount() {
  try {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    const db = await window.claude.use('db'); if (!db) return;
    const user = await window.claude.use('user'); if (!user || !user.id) return;
    const uid = await user.id(); if (!uid) return;
    P.db = db; P.uid = uid;
    const snap = await Promise.race([db.collection('data/users/' + uid).doc('state').get(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000))]);
    const mine = REAL || S;
    if (snap && snap.exists) {
      const o = JSON.parse(snap.data().json);
      P.read = true; P.where = 'account';
      if (!mine.onboarded || (o.savedAt || 0) > (mine.savedAt || 0)) {
        const s = hydrate(o); P.last = '';
        if (REAL) REAL = s;
        else if (!S.demo) { const keepLang = S.lang; S = s; if (!S.onboarded) S.lang = keepLang; R.stack = [{ name: S.onboarded ? 'home' : 'splash', p: {} }]; render('fade'); renderPanel(); }
        try { localStorage.setItem(STORE_KEY, JSON.stringify(o)); } catch (e) { /* ignore */ }
      } else { P.last = ''; if (!S.demo) flush(); }
    } else if (snap && !(snap.metadata && snap.metadata.fromCache)) {
      P.read = true; P.where = 'account'; P.last = ''; if (!S.demo) flush();
    }
    if (cur() && cur().name === 'me') refresh();
  } catch (e) { /* stay on this device */ }
}
function checkNewDay() {
  const d = dayNum(); if (d === curDay) return;
  const delta = d - curDay; curDay = d;
  TODAY = (() => { const x = new Date(); x.setHours(0, 0, 0, 0); return x; })();
  const tgt = REAL || S;
  if (tgt && !tgt.demo && tgt.onboarded && delta > 0) { rollover(tgt, delta); tgt.savedDay = d; }
  if (S && !S.demo && S.onboarded) { const c = cur(); if (c && ['home', 'mood', 'body', 'alerts', 'me'].includes(c.name) && !$('.ov', layer)) refresh(); save(true); }
}
async function wipeAll() {
  try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
  if (P.db && P.uid && P.read) { try { await P.db.collection('data/users/' + P.uid).doc('state').delete(); } catch (e) { /* ignore */ } }
  P.last = '';
}

/* ---------- Demo mode: Priya's sample data, never saved over the mother's own ---------- */
function enterDemo() {
  const auto = S ? S.ui.autoReset : false; const lang = S ? S.lang : 'en';
  if (S && !S.demo) REAL = S;
  S = null; S = freshState(); S.demo = true; S.lang = lang; S.ui.autoReset = auto;
}
function exitDemo() {
  if (!S || !S.demo) return;
  const lang = S.lang; S = REAL || realState(); REAL = null; if (!S.onboarded) S.lang = lang;
  closeOverlays(true); R.stack = [{ name: S.onboarded ? 'home' : 'splash', p: {} }]; render('fade'); renderPanel();
  toast(t('demo_exited'), 'refresh');
}
A.exitDemo = () => exitDemo();
function demoBar() {
  if (!S.demo) return '';
  return `<div class="demo-bar" role="note">${ic('sparkle', 16)}<span class="grow">${t('demo_bar')}</span><button class="btn sm white" data-a="exitDemo">${t('demo_exit')}</button></div>`;
}

/* ---------- Persona: the mother's own names, with kind fallbacks ---------- */
const PERSONA_FB = {
  en: { name: 'Mama', partner: 'your partner', baby: 'your baby', hospital: 'your hospital', doctor: 'your doctor', city: '' },
  hi: { name: 'माँ', partner: 'आपके साथी', baby: 'आपका शिशु', hospital: 'आपका अस्पताल', doctor: 'आपके डॉक्टर', city: '' }
};
function personaVal(p) {
  if (!S || S.demo) return raw(PERSONA[p]);
  const pr = S.profile;
  const v = { name: pr.name, partner: pr.partnerName, baby: pr.babyName, hospital: pr.hospital, doctor: pr.doctor, city: '' }[p];
  return v ? esc(v) : (PERSONA_FB[S.lang] || PERSONA_FB.en)[p];
}

/* ---------- Links that really open: phone, WhatsApp, SMS, maps, calendars ---------- */
const telHref = n => 'tel:' + String(n || '').replace(/[^\d+]/g, '');
function waNum(n) { let d = String(n || '').replace(/\D/g, ''); if (d.length === 10) d = '91' + d; return d; }
const waHref = (n, text) => 'https://wa.me/' + waNum(n) + '?text=' + encodeURIComponent(text);
const smsHref = (n, text) => 'sms:' + String(n || '').replace(/[^\d+]/g, '') + '?body=' + encodeURIComponent(text);
const mapsHref = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };
function extLink(href, inner, cls) { return `<a class="${cls || 'btn sec block'}" href="${esc(href)}" target="_blank" rel="noopener">${inner}</a>`; }
const HELPLINES = { tm: ['num_tm', '14416'], tm2: ['num_tm2', '1-800-891-4416'], '112': ['num_112', '112'], '108': ['num_108', '108'], '102': ['num_102', '102'], suman: ['num_suman', '1800-180-1104'] };

/* Call: always show the number, with a button that really dials it */
A.call = v => {
  const pr = S.profile;
  let who, num, icn = 'phone';
  if (HELPLINES[v]) { who = t(HELPLINES[v][0]); num = HELPLINES[v][1]; icn = v === 'tm' || v === 'tm2' ? 'heart' : v === 'suman' ? 'shield' : 'phone'; }
  else if (v === 'partner') { who = t('p_partner'); num = S.demo ? '' : pr.partnerPhone; icn = 'user'; }
  else if (v === 'hosp') { who = t('p_hospital'); num = S.demo ? '' : pr.hospitalPhone; icn = 'hospital'; }
  else if (v && v.indexOf('c') === 0) { const c = (pr.contacts || [])[+v.slice(1)]; if (c) { who = esc(c.name); num = c.phone; } icn = 'user'; }
  if (S.demo && !HELPLINES[v]) {
    sheet(`${sheetHead(who || t('cr_other'), icn)}<p>${t('call_demo_contact')}</p><button class="btn block mt20" data-a="closeSheet">${t('got_it')}</button>`, { label: who || '' });
    return;
  }
  if (!num) { openContactEdit(v === 'hosp' ? 'hosp' : 'partner'); return; }
  sheet(`<div class="center"><span class="icon-sq" style="width:96px;height:96px;border-radius:50%;margin:6px auto 0">${ic(icn, 40, 2)}</span>
    <h2 class="h-l mt16">${t('call_h', { who })}</h2><p class="h-m mt4" style="font-variant-numeric:tabular-nums">${esc(num)}</p></div>
    <a class="btn red block lg mt20" href="${telHref(num)}" target="_blank" rel="noopener">${ic('phone', 20)}${t('call_now', { num: esc(num) })}</a>
    <p class="small muted center mt12">${t('call_any')}</p>
    <button class="btn ghost block mt8" data-a="closeSheet">${t('close')}</button>`, { label: t('call_h', { who }) });
};
A.contacts = () => {
  const pr = S.profile; const list = S.demo ? [] : (pr.contacts || []);
  sheet(`${sheetHead(t('cr_other'), 'users')}
    ${!S.demo && pr.partnerPhone ? `<button class="li" data-a="call" data-v="partner"><span class="icon-sq sm soft" style="border-radius:50%">${ic('user', 18)}</span><span class="tx"><b>${t('p_partner')}</b><small>${esc(pr.partnerPhone)}</small></span>${ic('phone', 20)}</button>` : ''}
    ${list.map((c, i) => `<button class="li" data-a="call" data-v="c${i}"><span class="icon-sq sm soft" style="border-radius:50%">${ic('user', 18)}</span><span class="tx"><b>${esc(c.name)}</b><small>${esc(c.phone)}</small></span>${ic('phone', 20)}</button>`).join('')}
    ${[['tm', 'num_tm', '14416'], ['112', 'num_112', '112'], ['108', 'num_108', '108']].map(([v, k, n]) => `<button class="li" data-a="call" data-v="${v}"><span class="icon-sq sm r">${ic('phone', 18)}</span><span class="tx"><b>${t(k)}: ${n}</b></span>${ic('phone', 20)}</button>`).join('')}
    ${S.demo ? '' : `<button class="btn sec block mt16" data-a="go" data-v="profile">${ic('plus', 18)}${t('ct_add')}</button>`}`, { label: t('cr_other') });
};
/* Ask for a missing phone number right where it is needed */
function openContactEdit(kind) {
  const pr = S.profile; const isH = kind === 'hosp';
  sheet(`${sheetHead(t(isH ? 'ce_hosp_h' : 'ce_partner_h'), isH ? 'hospital' : 'user')}<p class="muted">${t(isH ? 'ce_hosp_sub' : 'ce_partner_sub')}</p>
    <label class="field mt16"><span>${t('pf_name_of', { who: t(isH ? 'pf_hospital' : 'pf_partner') })}</span><input class="inp" type="text" maxlength="60" data-in="ceName" value="${esc(isH ? pr.hospital : pr.partnerName)}" autocomplete="off"></label>
    <label class="field mt16"><span>${t('pf_phone')}</span><input class="inp" type="tel" inputmode="tel" maxlength="16" data-in="cePhone" value="${esc(isH ? pr.hospitalPhone : pr.partnerPhone)}" placeholder="98xxxxxxxx"></label>
    <button class="btn block lg mt20" data-a="ceSave" data-v="${isH ? 'hosp' : 'partner'}">${t('save')}</button>`, { label: t(isH ? 'ce_hosp_h' : 'ce_partner_h') });
  S.ce = { name: isH ? pr.hospital : pr.partnerName, phone: isH ? pr.hospitalPhone : pr.partnerPhone };
}
IN.ceName = v => { S.ce.name = v.trim(); };
IN.cePhone = v => { S.ce.phone = v.trim(); };
A.ceSave = v => {
  const pr = S.profile; const c = S.ce || {};
  if (v === 'hosp') { pr.hospital = c.name || pr.hospital; pr.hospitalPhone = c.phone || ''; }
  else { pr.partnerName = c.name || pr.partnerName; pr.partnerPhone = c.phone || ''; }
  S.ce = null; closeOverlays(true); toast(t('saved')); refresh(); save(true);
};

/* Send a message to the partner: WhatsApp or SMS, the mother presses send herself */
function msgSheet(text, title) {
  const pr = S.profile; const has = !S.demo && pr.partnerPhone;
  S.ui.msgDraft = text;
  sheet(`${sheetHead(title || t('msg_title'), 'send')}<label class="field"><span>${t('msg_label')}</span><textarea class="inp" data-in="msgDraft" rows="4" style="min-height:120px">${esc(text)}</textarea></label>
    <p class="xs muted mt8">${t('fa_only')}</p>
    ${S.demo ? `<button class="btn block lg mt16" data-a="msgSend">${ic('send', 20)}${t('msg_send')}</button>`
      : has ? `<div class="stack8 mt16"><a class="btn block lg" id="msg-wa" data-sent="wa" href="${esc(waHref(pr.partnerPhone, plain(text)))}" target="_blank" rel="noopener">${ic('send', 20)}${t('msg_wa')}</a><a class="btn sec block" id="msg-sms" data-sent="sms" href="${esc(smsHref(pr.partnerPhone, plain(text)))}" target="_blank" rel="noopener">${ic('chat', 18)}${t('msg_sms')}</a></div><p class="xs muted mt8">${t('msg_to', { num: esc(pr.partnerPhone) })}</p>`
      : `<p class="mt16">${t('msg_need_phone')}</p><button class="btn block lg mt12" data-a="msgAddPhone">${ic('plus', 20)}${t('ce_partner_h')}</button>`}`, { label: title || t('msg_title') });
}
A.msgAddPhone = () => { closeOverlays(true); openContactEdit('partner'); };
IN.msgDraft = v => { S.ui.msgDraft = v; const pr = S.profile; const w = $('#msg-wa'), s = $('#msg-sms'); if (w) w.href = waHref(pr.partnerPhone, plain(v)); if (s) s.href = smsHref(pr.partnerPhone, plain(v)); };
function onSentLink(e) {
  const a = e.target.closest && e.target.closest('[data-sent]'); if (!a) return;
  setTimeout(() => { closeOverlays(true); S.ui.msgDraft = null; addAlert({ k: 'al_fam_opened', ico: 'users', unread: false, go: ['family'] }); toast(t('msg_opened'), 'send'); if (cur() && cur().name === 'family') refresh(); save(true); }, 80);
}
A.msgVia = v => {
  const pr = S.profile; const text = plain(S.ui.msgDraft || '');
  const href = v === 'wa' ? waHref(pr.partnerPhone, text) : smsHref(pr.partnerPhone, text);
  const a = document.createElement('a'); a.href = href; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  closeOverlays(true); S.ui.msgDraft = null;
  addAlert({ k: 'al_fam_opened', ico: 'users', unread: false, go: ['family'] }); toast(t('msg_opened'), 'send'); save(true);
};

/* ---------- Files: download through the page's downloads capability, or a plain link ---------- */
async function saveFile(filename, data) {
  try {
    if (window.claude && typeof window.claude.use === 'function') {
      const dl = await window.claude.use('downloads');
      if (dl) { await dl.save({ filename, data }); toast(t('file_saved'), 'download'); return true; }
    }
  } catch (e) { if (e && e.code === 'declined') return false; }
  try {
    const type = filename.endsWith('.json') ? 'application/json' : filename.endsWith('.ics') ? 'text/calendar' : 'text/html';
    const url = URL.createObjectURL(new Blob([data], { type }));
    const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000); toast(t('file_saved'), 'download'); return true;
  } catch (e) { toast(t('file_fail'), 'info'); return false; }
}

/* ---------- Calendar reminders (.ics works with Google, Apple and Outlook calendars) ---------- */
const icsDate = d => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
const icsStamp = d => icsDate(d) + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00';
const icsText = s => plain(s).replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
function icsEvent(o) { // o: { id, title, desc, start: Date, mins, rrule }
  const end = new Date(o.start.getTime() + (o.mins || 15) * 60000);
  return ['BEGIN:VEVENT', 'UID:' + o.id + '@mothersfirst', 'DTSTAMP:' + icsStamp(new Date()), 'DTSTART:' + icsStamp(o.start), 'DTEND:' + icsStamp(end),
    'SUMMARY:' + icsText(o.title), 'DESCRIPTION:' + icsText(o.desc || ''), o.rrule ? 'RRULE:' + o.rrule : '',
    'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(o.title), 'END:VALARM', 'END:VEVENT'].filter(Boolean).join('\r\n');
}
function icsFile(events) { return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mothers First//Reminders//EN', 'CALSCALE:GREGORIAN'].concat(events.map(icsEvent)).concat(['END:VCALENDAR']).join('\r\n'); }
function gcalHref(o) {
  const end = new Date(o.start.getTime() + (o.mins || 15) * 60000);
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(plain(o.title)) + '&details=' + encodeURIComponent(plain(o.desc || '')) + '&dates=' + icsStamp(o.start) + '/' + icsStamp(end) + (o.rrule ? '&recur=' + encodeURIComponent('RRULE:' + o.rrule) : '');
}
const at = (d, h, m) => { const x = dayDate(d); x.setHours(h, m || 0, 0, 0); return x; };

/* ---------- What is due: one list used by Home, Alerts and Reminders ---------- */
const ASHA_DAYS = [3, 7, 14, 21, 28, 42];
function dueList() {
  if (!S.onboarded) return [];
  const out = []; const day = dayNow(); const r = S.remOn;
  if (r.mood && !todayMood(S)) out.push({ k: 'due_mood', ico: 'mood', act: 'moodPick', v: '' });
  const lc = S.moodChecks[S.moodChecks.length - 1];
  if (r.mc && day >= 14 && (!lc || lc.d <= -14)) out.push({ k: 'due_mc', ico: 'clipboard', act: 'go', v: 'mcIntro' });
  if (r.body && !S.cur) out.push({ k: 'due_body', v2: { n: weekNow() }, ico: 'radar', act: 'startBody' });
  S.reminders.filter(x => x.d <= 0 && !x.done).forEach(x => out.push({ k: x.k === 'mood' ? 'due_recheck_mood' : 'due_recheck_body', ico: 'bell', act: x.k === 'mood' ? 'go' : 'startBody', v: x.k === 'mood' ? 'mcIntro' : '' }));
  S.appts.filter(a => a.d === 0 || a.d === 1).forEach(a => out.push({ k: a.d === 0 ? 'due_appt_today' : 'due_appt_tmrw', v2: { what: esc(a.what || t('ap_default')), time: a.tm || '' }, ico: 'cal', act: 'go', v: 'careplan' }));
  if (r.asha && day <= 45) { const v = ASHA_DAYS.find(n => Math.abs(n - day) <= 1 && !S.ashaVisits[n]); if (v) out.push({ k: 'due_asha', v2: { n: v }, ico: 'users', act: 'go', v: 'careplan' }); }
  if (r.schemes && !S.checkups.st_tm_saved && S.moodChecks.some(c => moodCheckLevel(c.score) !== 'green')) out.push({ k: 'due_tm', ico: 'heart', act: 'go', v: 'schemes', low: true });
  return out;
}
function dueCard(max, skipStarter) {
  const list = dueList().filter(x => (!x.low || max > 3) && !(skipStarter && (x.k === 'due_mood' || x.k === 'due_body'))).slice(0, max || 3); if (!list.length) return '';
  return `<section class="card rise d2"><div class="row" style="align-items:baseline"><h2 class="h-m grow">${t('due_h')}</h2><button class="linkbtn" data-a="go" data-v="reminders"><u>${t('due_all')}</u></button></div>
    ${list.map(x => `<button class="li" data-a="${x.act}" data-v="${x.v || ''}"><span class="icon-sq sm">${ic(x.ico, 18)}</span><span class="tx"><b>${t(x.k, x.v2)}</b></span>${ic('chevR', 18)}</button>`).join('')}</section>`;
}

/* ---------- Voice mode: read the screen aloud (Claude voice if offered, else the phone's voice) ---------- */
let ttsNs = undefined;
async function speakText(text) {
  const lang = S.lang === 'hi' ? 'hi' : 'en';
  text = text.replace(/\s+/g, ' ').trim().slice(0, 1900);
  try {
    if (ttsNs === undefined && window.claude && typeof window.claude.use === 'function') ttsNs = await window.claude.use('tts');
    if (ttsNs) { await ttsNs.speak(text, { language: lang }); return; }
  } catch (e) { if (e && e.code === 'not_granted') ttsNs = null; else if (e && e.code !== 'busy' && e.code !== 'rate_limited') ttsNs = null; }
  try {
    if (!window.speechSynthesis) { toast(t('voice_none'), 'info'); return; }
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'; u.rate = 0.95; speechSynthesis.speak(u);
  } catch (e) { toast(t('voice_none'), 'info'); }
}
A.speak = () => {
  const el = $$('.scr', host).filter(x => !x.classList.contains('leaving')).pop(); if (!el) return;
  const body = el.querySelector('.scr-body') || el; const c = body.cloneNode(true);
  $$('svg, .sr-only, .sticky-foot, [aria-hidden="true"]', c).forEach(x => x.remove());
  const h = el.querySelector('.hdr h1'); speakText((h ? h.textContent + '. ' : '') + c.textContent);
};
A.stopSpeak = () => { try { if (ttsNs) ttsNs.stop(); } catch (e) { /* ignore */ } try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } };
const speakTile = () => S && S.ui.voice ? `<button class="tile light" data-a="speak" aria-label="${t('voice_read')}">${ic('sound', 20)}</button>` : '';

/* ---------- Photo of the scar: taken with the phone camera, kept small, never analysed ---------- */
A.pickPhoto = () => { const i = $('#photo-in'); if (i) i.click(); };
function onPhoto(e) {
  const f = e.target.files && e.target.files[0]; if (!f || !S.bflow) return;
  const img = new Image(); const url = URL.createObjectURL(f);
  img.onload = () => {
    const k = Math.min(1, 520 / Math.max(img.width, img.height)); const c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    if (S.bflow) { S.bflow.photo = true; S.bflow.photoData = c.toDataURL('image/jpeg', 0.6); refresh(); }
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast(t('wp_fail'), 'info'); };
  img.src = url;
}
