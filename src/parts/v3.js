/* =====================================================================
   VERSION 3 · 11 December 2026
   1. Mood diary: every day's mood and each 2-week check, with an official PDF for the doctor
      (made on the phone; shared with family only if she chooses).
   2. Survey invitation with a reward: 40% off the first 3 months of Premium.
   3. Opt-in anonymous mood sharing for research, sent to the team's Google Sheet
      through a Google Form (no server). Off by default.
   ===================================================================== */

/* ---------------------------------------------------------------- settings filled in when the Google Forms exist */
const SURVEY_URL = '';                 // the anonymous survey (forms.gle link)
const SURVEY_CODE = 'MFTHANKS40';      // shown on the survey's thank-you page
const MOOD_FORM = { url: '', f: {} };  // formResponse URL + entry ids for anonymous mood sharing

/* ---------------------------------------------------------------- styles */
(() => { const st = document.createElement('style'); st.textContent = `
.sv-float{position:absolute;right:18px;bottom:calc(var(--bot) + 86px);z-index:39;display:flex;align-items:center;gap:8px;padding:11px 16px 11px 13px;border-radius:999px;background:#A0304A;color:#fff;font:700 14px/1 var(--sans);text-decoration:none;box-shadow:0 8px 22px rgba(108,35,35,.28);animation:svIn .5s cubic-bezier(.2,.8,.2,1) both, svBob 3.2s ease-in-out 1s infinite}
.sv-float svg{flex:none}
@keyframes svIn{from{opacity:0;transform:translateY(16px) scale(.9)}to{opacity:1;transform:none}}
@keyframes svBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.sv-float{animation:none}}
`; document.head.appendChild(st); })();

/* ---------------------------------------------------------------- state */
function v3State(s) {
  s.survey = Object.assign({ show: true, done: false, opened: null, code: '' }, s.survey || {});
  s.share = Object.assign({ on: false, id: '', sent: {}, queue: [] }, s.share || {});
  if (!s.share.id) s.share.id = 'MF-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  return s;
}
const _hydrate3 = hydrate;
hydrate = o => v3State(_hydrate3(o));
const _real3 = realState;
realState = () => v3State(_real3());
const _fresh3 = freshState;
freshState = () => {
  const s = v3State(_fresh3());
  // six weeks of history for the diary (Priya's earlier weeks)
  const early = [[-40, 'low', ['tired', 'tearful'], 3], [-39, 'okay', ['tired'], 4], [-38, 'great', ['happy'], 5], [-37, 'okay', ['tired', 'anxious'], 4],
    [-36, 'okay', ['calm'], 5], [-35, 'low', ['cantsleep', 'tired'], 3], [-34, 'okay', ['tired'], 4], [-32, 'great', ['happy', 'hopeful'], 6], [-31, 'okay', ['calm'], 5],
    [-30, 'okay', ['tired'], 5], [-29, 'low', ['anxious', 'tired'], 4], [-28, 'okay', ['tired'], 5], [-27, 'great', ['happy'], 6], [-25, 'okay', ['calm', 'tired'], 5],
    [-24, 'okay', ['tired'], 5], [-23, 'great', ['hopeful'], 6], [-22, 'okay', ['tired'], 5], [-20, 'okay', ['anxious'], 5], [-19, 'great', ['happy', 'calm'], 6],
    [-18, 'okay', ['tired'], 5], [-17, 'okay', ['tired', 'calm'], 5], [-16, 'great', ['happy'], 6], [-15, 'okay', ['tired'], 5]];
  early.forEach(([d, mood, tags, sleep]) => { if (!s.moods.some(m => m.d === d)) s.moods.push({ d, mood, tags, sleep, nk: '', note: '' }); });
  s.moods.sort((a, b) => a.d - b.d);
  s.moodChecks = s.moodChecks.map(c => Object.assign({ ans: c.d === -28 ? [1, 1, 2, 2, 1, 1, 1, 1, 0, 0] : [1, 1, 1, 1, 1, 1, 1, 1, 0, 0] }, c));
  return s;
};
// day offsets in the new state must move with the calendar, like everything else
const _roll3 = rollover;
rollover = (s, delta) => { _roll3(s, delta); if (s.share && s.share.queue) s.share.queue.forEach(q => { q.d -= delta; }); return s; };

/* ---------------------------------------------------------------- 1. MOOD DIARY */
const MOOD_HEX = { great: '#EFB15A', okay: '#E58F96', low: '#B486A5', verylow: '#7B679B', over: '#4B4372' };
const DY_RANGES = [14, 30, 90, 0];
function diaryDays(range) {
  const from = range ? -(range - 1) : Math.min(0, ...S.moods.map(m => m.d), ...S.moodChecks.map(c => c.d), birthOff());
  return { from: Math.max(from, birthOff()), to: 0 };
}
function diaryData(range) {
  const { from, to } = diaryDays(range);
  const moods = S.moods.filter(m => m.d >= from && m.d <= to).slice().sort((a, b) => a.d - b.d);
  const checks = S.moodChecks.filter(c => c.d >= from && c.d <= to).slice().sort((a, b) => a.d - b.d);
  const good = moods.filter(m => m.mood === 'great' || m.mood === 'okay').length;
  const low = moods.filter(m => LOWMOODS.includes(m.mood)).length;
  const sl = moods.filter(m => m.sleep != null).map(m => +m.sleep);
  return { from, to, moods, checks, good, low, days: to - from + 1, sleep: sl.length ? Math.round(10 * sl.reduce((a, b) => a + b, 0) / sl.length) / 10 : null };
}
const q10Of = c => (c && Array.isArray(c.ans) && c.ans.length >= 10) ? c.ans[9] : null;

function diaryHeat(dd) {
  // calendar: one row per week (Mon–Sun), each square a day coloured by mood
  const start = dayDate(dd.from); const lead = (start.getDay() + 6) % 7;
  const byD = {}; dd.moods.forEach(m => { byD[m.d] = m; });
  const total = lead + dd.days; const weeks = Math.ceil(total / 7);
  const cell = 34, gap = 5, L = 30, T = 22, W = L + 7 * (cell + gap), H = T + weeks * (cell + gap) + 4;
  let out = `<svg viewBox="0 0 ${W} ${H}" class="mt12" style="width:100%;max-width:${W}px" role="group" aria-label="${esc(t('dy_cal'))}">`;
  for (let i = 0; i < 7; i++) out += `<text x="${L + i * (cell + gap) + cell / 2}" y="14" text-anchor="middle" font-size="11" fill="var(--ink-3)" style="font-family:var(--sans);font-weight:700">${wkday(new Date(2026, 0, 5 + i), 'narrow')}</text>`;
  for (let k = 0; k < total; k++) {
    if (k < lead) continue;
    const d = dd.from + (k - lead); const r = Math.floor(k / 7), c = k % 7; const x = L + c * (cell + gap), y = T + r * (cell + gap);
    const m = byD[d]; const date = dayDate(d);
    if (c === 0 || k === lead) out += `<text x="${L - 6}" y="${y + cell / 2 + 4}" text-anchor="end" font-size="10" fill="var(--ink-3)" style="font-family:var(--sans)">${date.getDate() <= 7 || k === lead ? esc(fmtDate(date, { month: 'short' })) : ''}</text>`;
    out += `<g class="col" data-a="moodDay" data-v="${d}" role="button" tabindex="0" aria-label="${esc(dayLabel(d) + ': ' + (m ? t('mood_' + m.mood) : t('md_nolog')))}">`
      + (m ? `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="9" fill="${MOOD_HEX[m.mood]}"/>` : `<rect x="${x + 1}" y="${y + 1}" width="${cell - 2}" height="${cell - 2}" rx="8" fill="none" stroke="#D7BDBD" stroke-width="1.5" stroke-dasharray="3 3"/>`)
      + `<text x="${x + cell / 2}" y="${y + cell / 2 + 4}" text-anchor="middle" font-size="11.5" fill="${m && (m.mood === 'verylow' || m.mood === 'over') ? '#fff' : 'var(--ink)'}" style="font-family:var(--sans);font-weight:${d === 0 ? 800 : 600}">${date.getDate()}</text></g>`;
  }
  return out + '</svg>';
}

SCREENS.moodDiary = () => {
  const range = S.ui.dyRange == null ? 30 : S.ui.dyRange; const dd = diaryData(range);
  const tile = (n, l) => `<div class="card flat" style="padding:10px 8px;text-align:center;margin:0"><b style="font-size:24px;color:#6C2323">${n}</b><p class="xs muted" style="margin-top:2px">${l}</p></div>`;
  const legend = MOODS.map(m => `<span class="row" style="gap:5px;font-size:12.5px"><span style="width:12px;height:12px;border-radius:4px;background:${MOOD_HEX[m]}"></span>${t('mood_' + m)}</span>`).join('');
  const lc = dd.checks[dd.checks.length - 1];
  return {
    tab: 'mood', title: t('dy_title'),
    html: hdr(t('dy_title'), { sub: t('dy_sub') }) + `<div class="scr-body">
      <div class="row" style="gap:6px;flex-wrap:wrap" role="group" aria-label="${t('dy_range')}">${DY_RANGES.map(r => `<button class="chip" data-a="dyRange" data-v="${r}" aria-pressed="${r === range}">${r ? t('dy_days', { n: r }) : t('dy_all')}</button>`).join('')}</div>
      <div class="mt12" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${tile(dd.moods.length, t('dy_logged'))}${tile(dd.good, t('dy_good'))}${tile(dd.low, t('dy_low'))}${tile(dd.sleep == null ? '–' : dd.sleep + ' h', t('dy_sleep'))}</div>
      <section class="card rise mt12" style="background:var(--blush)"><div class="row top"><span class="icon-sq">${ic('clipboard')}</span><div class="grow"><b class="h-s">${t('dy_pdf_h')}</b><p class="small mt4">${t('dy_pdf_sub')}</p></div></div>
        ${sw(!!S.ui.dyNotes, 'dyNotes', t('dy_notes'), t('dy_notes_sub'))}
        <button class="btn block mt8" data-a="dyPdf">${ic('download', 18)}${t('dy_pdf_btn')}</button>
        <button class="btn sec block mt8" data-a="dyShare">${ic('users', 18)}${t('dy_share_btn')}</button>
        <p class="xs muted mt8">${ic('lock', 13)} ${t('dy_private')}</p></section>
      <section class="card mt12"><h2 class="h-m">${t('dy_cal')}</h2><p class="xs muted">${t('dy_cal_sub')}</p>${diaryHeat(dd)}
        <div class="row mt8" style="gap:12px;flex-wrap:wrap">${legend}</div></section>
      <section class="card"><h2 class="h-m">${t('dy_checks')}</h2><p class="xs muted">${t('dy_checks_sub')}</p>
        ${dd.checks.length ? dd.checks.slice().reverse().map(c => `<div class="li"><span class="tx"><b>${esc(fmtDate(dayDate(c.d), { day: 'numeric', month: 'long' }))}</b><small>${t('dy_score', { n: c.score })}</small></span>${moodLvBadge(moodCheckLevel(c.score))}</div>`).join('') : `<p class="small mt8">${t('md_past_none')}</p>`}</section>
      <section class="card"><h2 class="h-m">${t('dy_list')}</h2>
        ${dd.moods.length ? dd.moods.slice().reverse().slice(0, 60).map(m => `<button class="li" data-a="moodDay" data-v="${m.d}"><span style="flex:none">${face(m.mood, 34)}</span><span class="tx"><b>${esc(fmtDate(dayDate(m.d), { weekday: 'short', day: 'numeric', month: 'short' }))} · ${t('mood_' + m.mood)}</b><small>${[m.sleep != null ? t('dy_sleep_h', { h: m.sleep }) : '', (m.tags || []).map(g => t('tag_' + g)).join(', ')].filter(Boolean).join(' · ')}</small></span>${ic('chevR', 16)}</button>`).join('') : `<p class="small mt8">${t('md_summary_none')}</p>`}</section>

    </div>`
  };
};
Object.assign(A, {
  dyRange: v => { S.ui.dyRange = +v; refresh(); },
  dyNotes: () => { S.ui.dyNotes = !S.ui.dyNotes; refresh(); },
  dyPdf: async () => { toast(t('dy_making'), 'clipboard'); try { const blob = await diaryPdf(); await saveBlob(diaryFileName(), blob); } catch (e) { toast(t('file_fail'), 'info'); } },
  dyShare: async () => {
    try {
      const blob = await diaryPdf(); const file = new File([blob], diaryFileName(), { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: plain(t('dy_pdf_title')), text: plain(t('dy_share_text', { name: motherName() })) }); return; }
      await saveBlob(diaryFileName(), blob); toast(t('dy_share_fallback'), 'users');
    } catch (e) { if (!(e && e.name === 'AbortError')) toast(t('file_fail'), 'info'); }
  }
});
const diaryFileName = () => 'mothers-first-mood-diary-' + isoDay(TODAY) + '.pdf';
async function saveBlob(filename, blob) {
  try {
    if (window.claude && typeof window.claude.use === 'function') {
      const dl = await window.claude.use('downloads');
      if (dl) { await dl.save({ filename, data: blob }); toast(t('file_saved'), 'download'); return true; }
    }
  } catch (e) { if (e && e.code === 'declined') return false; }
  try {
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 8000); toast(t('file_saved'), 'download'); return true;
  } catch (e) { toast(t('file_fail'), 'info'); return false; }
}

/* ---------- The PDF: drawn on canvas pages (so Hindi prints correctly), saved as a real A4 PDF ---------- */
const PDF_W = 1240, PDF_H = 1754; // A4 at 150 dpi
async function diaryPdf() {
  try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) { /* fonts optional */ }
  const range = S.ui.dyRange == null ? 30 : S.ui.dyRange; const dd = diaryData(range); const notes = !!S.ui.dyNotes;
  const pages = []; let cv, g, y, pageNo = 0;
  const SANS = '"Instrument Sans", "Noto Sans Devanagari", "Nirmala UI", "Segoe UI", Arial, sans-serif', SERIF = '"Instrument Serif", Georgia, "Noto Serif Devanagari", serif';
  const T = (k, v) => plain(t(k, v)); // app text can hold markup; her own words are drawn as typed
  const INK = '#2B1717', MUT = '#7B5656', PLUM = '#6C2323', ROSE = '#A0304A', LINE = '#E8D3D3';
  const font = (px, w, fam) => { g.font = `${w || 400} ${px}px ${fam || SANS}`; };
  const txt = (s, x, yy, o = {}) => { font(o.size || 24, o.w, o.fam); g.fillStyle = o.color || INK; g.textAlign = o.align || 'left'; g.fillText(String(s), x, yy); };
  const wrap = (s, x, yy, maxW, o = {}) => { font(o.size || 22, o.w, o.fam); const words = String(s).split(/\s+/); let line = '', lines = [];
    words.forEach(w => { const test = line ? line + ' ' + w : w; if (g.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; }); if (line) lines.push(line);
    lines.forEach((l, i) => txt(l, x, yy + i * (o.lh || 30), o)); return lines.length * (o.lh || 30); };
  const fit = (s, maxW, o) => { font(o.size || 22, o.w); const full = String(s); if (g.measureText(full).width <= maxW) return full; let v = full; while (v.length > 3 && g.measureText(v + '…').width > maxW) v = v.slice(0, -1); return v.trimEnd() + '…'; };
  function newPage() {
    if (cv) pages.push(cv);
    cv = document.createElement('canvas'); cv.width = PDF_W; cv.height = PDF_H; g = cv.getContext('2d'); pageNo++;
    g.fillStyle = '#fff'; g.fillRect(0, 0, PDF_W, PDF_H);
    g.fillStyle = PLUM; g.fillRect(0, 0, PDF_W, 118);
    txt('Mothers First', 70, 70, { size: 44, fam: SERIF, color: '#fff' });
    txt(T('dy_pdf_title'), PDF_W - 70, 58, { size: 26, w: 700, color: '#fff', align: 'right' });
    txt(T('dy_pdf_conf'), PDF_W - 70, 92, { size: 19, color: '#F3D9D6', align: 'right' });
    y = 170;
  }
  function footer() {
    g.strokeStyle = LINE; g.lineWidth = 2; g.beginPath(); g.moveTo(70, PDF_H - 120); g.lineTo(PDF_W - 70, PDF_H - 120); g.stroke();
    wrap(T('dy_pdf_foot'), 70, PDF_H - 88, PDF_W - 260, { size: 17, color: MUT, lh: 24 });
    txt(T('dy_pdf_page', { n: pageNo }), PDF_W - 70, PDF_H - 88, { size: 17, color: MUT, align: 'right' });
  }
  const need = h => { if (y + h > PDF_H - 150) { footer(); newPage(); } };
  newPage();
  // who and when
  const name = S.demo ? plain(t('p_name')) : (S.profile.name || '–');
  const rows = [[T('dy_pdf_name'), name], [T('dy_pdf_stage'), T('dy_pdf_stage_v', { n: weekNow(), del: plain(t(isCS() ? 'ob2_cs' : 'ob2_normal')), date: pdate(birthOff(), { day: 'numeric', month: 'long', year: 'numeric' }) })],
    [T('dy_pdf_period'), pdate(dd.from, { day: 'numeric', month: 'short', year: 'numeric' }) + ' – ' + pdate(0, { day: 'numeric', month: 'short', year: 'numeric' })], [T('dy_pdf_made'), pdate(0, { day: 'numeric', month: 'long', year: 'numeric' })]];
  rows.forEach(([k, v], i) => { txt(k, 70, y + i * 38, { size: 21, color: MUT }); txt(v, 330, y + i * 38, { size: 22, w: 600 }); });
  y += rows.length * 38 + 24;
  // summary boxes
  const lc = dd.checks[dd.checks.length - 1];
  const boxes = [[dd.moods.length + ' / ' + dd.days, T('dy_pdf_b1')], [String(dd.good), T('dy_good')], [String(dd.low), T('dy_low')], [dd.sleep == null ? '–' : dd.sleep + ' h', T('dy_sleep')],
    [lc ? lc.score + ' / 30' : '–', lc ? T('dy_pdf_b5', { lv: plain(t('mlv_' + moodCheckLevel(lc.score))) }) : T('dy_pdf_b5n')]];
  const bw = (PDF_W - 140 - 4 * 16) / 5;
  boxes.forEach(([n, l], i) => { const x = 70 + i * (bw + 16); g.fillStyle = '#FBF1F1'; g.beginPath(); g.roundRect ? g.roundRect(x, y, bw, 112, 16) : g.rect(x, y, bw, 112); g.fill();
    txt(n, x + bw / 2, y + 52, { size: 34, w: 700, color: PLUM, align: 'center' }); wrap(l, x + 12, y + 84, bw - 24, { size: 17, color: MUT, lh: 21 }); });
  y += 150;
  // mood chart
  txt(T('dy_pdf_chart'), 70, y, { size: 26, w: 700, color: PLUM }); y += 22;
  const cx0 = 230, cx1 = PDF_W - 80, cy0 = y + 20, rowH = 46; const span = Math.max(1, dd.days - 1);
  MOODS.forEach((m, i) => { const yy = cy0 + i * rowH; g.strokeStyle = '#F0E3E3'; g.lineWidth = 2; g.setLineDash([4, 8]); g.beginPath(); g.moveTo(cx0, yy); g.lineTo(cx1, yy); g.stroke(); g.setLineDash([]);
    g.fillStyle = MOOD_HEX[m]; g.beginPath(); g.arc(88, yy, 10, 0, 7); g.fill(); txt(T('mood_' + m), 108, yy + 7, { size: 19 }); });
  const px = d => cx0 + (cx1 - cx0) * (d - dd.from) / span, py = m => cy0 + MOODS.indexOf(m) * rowH;
  g.strokeStyle = 'rgba(43,23,23,.35)'; g.lineWidth = 3; g.beginPath(); let prev = null;
  dd.moods.forEach(m => { if (prev != null && m.d === prev + 1) g.lineTo(px(m.d), py(m.mood)); else g.moveTo(px(m.d), py(m.mood)); prev = m.d; }); g.stroke();
  dd.moods.forEach(m => { g.fillStyle = MOOD_HEX[m.mood]; g.beginPath(); g.arc(px(m.d), py(m.mood), dd.days > 60 ? 6 : 9, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); });
  dd.checks.forEach(c => { g.strokeStyle = ROSE; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(px(c.d), cy0 - 18); g.lineTo(px(c.d), cy0 + 4 * rowH + 10); g.stroke(); g.setLineDash([]);
    txt(T('dy_pdf_checkmark', { n: c.score }), px(c.d), cy0 - 24, { size: 16, w: 700, color: ROSE, align: 'center' }); });
  const ticks = 5; for (let i = 0; i <= ticks; i++) { const d = Math.round(dd.from + span * i / ticks); txt(fmtDate(dayDate(d), { day: 'numeric', month: 'short' }), px(d), cy0 + 4 * rowH + 40, { size: 17, color: MUT, align: 'center' }); }
  y = cy0 + 4 * rowH + 80;
  // the 2-week mood checks
  need(120); txt(T('dy_pdf_checks'), 70, y, { size: 26, w: 700, color: PLUM }); y += 16;
  y += wrap(T('dy_pdf_checks_sub'), 70, y + 26, PDF_W - 140, { size: 18, color: MUT, lh: 24 }) + 52;
  const cols = [[70, T('dy_pdf_c_date')], [330, T('dy_pdf_c_score')], [560, T('dy_pdf_c_result')], [800, T('dy_pdf_c_q10')]];
  const head = () => { g.fillStyle = '#F3D9D6'; g.fillRect(60, y - 30, PDF_W - 120, 44); cols.forEach(([x, h]) => txt(h, x, y, { size: 18, w: 700, color: PLUM })); y += 46; };
  if (dd.checks.length) { head(); dd.checks.slice().reverse().forEach(c => { need(44); const q = q10Of(c);
    txt(pdate(c.d, { day: 'numeric', month: 'short', year: 'numeric' }), 70, y, { size: 20 }); txt(c.score + ' / 30', 330, y, { size: 20, w: 700 });
    txt(T('mlv_' + moodCheckLevel(c.score)), 560, y, { size: 20, color: moodCheckLevel(c.score) === 'green' ? '#2B6E4B' : '#9A5A00' });
    txt(q == null ? '–' : q > 0 ? T('dy_pdf_q10_yes') : T('dy_pdf_q10_no'), 800, y, { size: 19, w: q > 0 ? 700 : 400, color: q > 0 ? '#A91523' : INK });
    g.strokeStyle = LINE; g.lineWidth = 1.5; g.beginPath(); g.moveTo(60, y + 14); g.lineTo(PDF_W - 60, y + 14); g.stroke(); y += 44; }); }
  else { txt(T('md_past_none'), 70, y, { size: 20, color: MUT }); y += 40; }
  y += 30;
  // the daily log
  need(140); txt(T('dy_pdf_days'), 70, y, { size: 26, w: 700, color: PLUM }); y += 40;
  const dcols = [[70, T('dy_pdf_c_date')], [300, T('dy_pdf_c_mood')], [500, T('dy_pdf_c_sleep')], [640, notes ? T('dy_pdf_c_tagsnotes') : T('dy_pdf_c_tags')]];
  const dhead = () => { g.fillStyle = '#F3D9D6'; g.fillRect(60, y - 30, PDF_W - 120, 44); dcols.forEach(([x, h]) => txt(h, x, y, { size: 18, w: 700, color: PLUM })); y += 46; };
  dhead();
  dd.moods.slice().reverse().forEach(m => {
    const note = notes ? (m.note || (m.nk ? plain(t(m.nk)) : '')) : '';
    const extra = [(m.tags || []).map(gg => plain(t('tag_' + gg))).join(', '), note ? '“' + note + '”' : ''].filter(Boolean).join(' · ');
    if (y + 40 > PDF_H - 150) { footer(); newPage(); dhead(); }
    g.fillStyle = MOOD_HEX[m.mood]; g.beginPath(); g.arc(310, y - 7, 9, 0, 7); g.fill();
    txt(fmtDate(dayDate(m.d), { weekday: 'short', day: 'numeric', month: 'short' }), 70, y, { size: 19 });
    txt(T('mood_' + m.mood), 328, y, { size: 19, w: 600 }); txt(m.sleep != null ? m.sleep + ' h' : '–', 500, y, { size: 19 });
    txt(fit(extra || '–', PDF_W - 700, { size: 18 }), 640, y, { size: 18, color: MUT });
    g.strokeStyle = '#F3E7E7'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(60, y + 13); g.lineTo(PDF_W - 60, y + 13); g.stroke(); y += 40;
  });
  // how to read it
  need(200); y += 30; txt(T('dy_pdf_read'), 70, y, { size: 24, w: 700, color: PLUM }); y += 34;
  y += wrap(T('dy_pdf_read_body'), 70, y, PDF_W - 140, { size: 19, lh: 27 });
  footer(); pages.push(cv);
  return pdfFromCanvases(pages);
}
function pdfFromCanvases(canvases) {
  const enc = new TextEncoder(); const parts = []; let len = 0; const offs = [];
  const push = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const b64 = s => { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
  const n = canvases.length; const kids = []; for (let i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const obj = (id, body) => { offs[id] = len; push(id + ' 0 obj\n'); body(); push('\nendobj\n'); };
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push('<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>'));
  canvases.forEach((c, i) => {
    const pid = 3 + i * 3, iid = pid + 1, cid = pid + 2; const jpg = b64(c.toDataURL('image/jpeg', 0.86).split(',')[1]);
    const W = 595.28, H = 841.89; const content = `q ${W} 0 0 ${H} 0 0 cm /Im${i} Do Q`;
    obj(pid, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im${i} ${iid} 0 R >> >> /Contents ${cid} 0 R >>`));
    obj(iid, () => { push(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); push(jpg); push('\nendstream'); });
    obj(cid, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  });
  const total = 3 + n * 3; const xref = len;
  push('xref\n0 ' + total + '\n0000000000 65535 f \n'); for (let i = 1; i < total; i++) push(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
  push('trailer\n<< /Size ' + total + ' /Root 1 0 R /Info << /Title (Mothers First mood diary) /Creator (Mothers First) >> >>\nstartxref\n' + xref + '\n%%EOF');
  return new Blob(parts, { type: 'application/pdf' });
}

/* Ways into the diary: MoodPulse, the past checks list, and Me */
const _mood3 = SCREENS.mood;
SCREENS.mood = () => {
  const o = _mood3(); const at = `<section class="card rise d1"><h2 class="h-m">${t('md_summary_h')}</h2>`;
  const card = `<button class="card card-btn rise" data-a="go" data-v="moodDiary" style="background:var(--blush)"><div class="row"><span class="icon-sq">${ic('cal')}</span><div class="grow"><b class="h-s">${t('dy_title')}</b><p class="small muted">${t('dy_entry_sub', { n: S.moods.length })}</p></div>${ic('chevR', 18)}</div></button>`;
  o.html = o.html.includes(at) ? o.html.replace(at, card + at) : o.html.replace('<div class="scr-body">', '<div class="scr-body">' + card);
  o.html = surveyFloat(o.html);
  return o;
};

/* ---------------------------------------------------------------- 2. SURVEY INVITATION + REWARD */
const surveyLive = () => !!SURVEY_URL;
const surveyWanted = () => surveyLive() && !S.demo && S.survey.show && !S.survey.done;
function surveyCard() {
  return `<section class="card rise" style="border:2px dashed #A0304A;background:#FFF8F6"><div class="row top"><span class="icon-sq">${ic('sparkle')}</span><div class="grow">
    <p class="eyebrow">${t('sv_eyebrow')}</p><b class="h-s">${t('sv_h')}</b><p class="small mt4">${t('sv_sub')}</p>
    <a class="btn block mt12" href="${esc(SURVEY_URL)}" target="_blank" rel="noopener" data-a="svOpen">${ic('clipboard', 18)}${t('sv_take')}</a>
    <div class="row mt8" style="gap:8px"><button class="btn sm sec grow" data-a="svCode">${t('sv_have')}</button><button class="btn sm ghost" data-a="svLater">${t('sv_later')}</button></div></div></div></section>`;
}
function surveyFloat(html) {
  if (!surveyWanted()) return html;
  return html + `<a class="sv-float" href="${esc(SURVEY_URL)}" target="_blank" rel="noopener" data-a="svOpen" aria-label="${esc(t('sv_float_aria'))}">${ic('sparkle', 18)}<span>${t('sv_float')}</span></a>`;
}
Object.assign(A, {
  svOpen: () => { S.survey.opened = isoDay(TODAY); save(true); },
  svLater: () => { S.ui.svHide = true; refresh(); },
  svToggle: () => { S.survey.show = !S.survey.show; refresh(); save(true); },
  svCode: () => {
    sheet(`${sheetHead(t('sv_code_h'), 'sparkle')}<p>${t('sv_code_sub')}</p>
      <label class="field mt12"><span>${t('sv_code_lab')}</span><input class="inp" maxlength="20" data-in="svCodeIn" autocapitalize="characters" placeholder="MF…"></label>
      <button class="btn block lg mt16" data-a="svRedeem">${t('sv_redeem')}</button>`, { label: t('sv_code_h') });
  },
  svRedeem: () => {
    const c = String(S.ui.svCodeIn || '').trim().toUpperCase();
    if (c !== SURVEY_CODE) { toast(t('sv_bad'), 'info'); return; }
    S.survey.done = true; S.survey.code = c; closeOverlays(true); toast(t('sv_ok'), 'sparkle'); refresh(); save(true);
  }
});
IN.svCodeIn = v => { S.ui.svCodeIn = v; };
const _home3 = SCREENS.home;
SCREENS.home = p => {
  const o = _home3(p);
  if (S.role === 'family') return o;
  if (surveyWanted() && !S.ui.svHide) {
    const at = `<section class="card rise d2"><div class="row" style="align-items:baseline"><h2 class="h-m grow">${t('due_h')}</h2>`;
    o.html = o.html.includes(at) ? o.html.replace(at, surveyCard() + at) : o.html.replace('<div class="scr-body">', '<div class="scr-body">' + surveyCard());
  }
  else o.html = surveyFloat(o.html); // the card is on the page: the floating button comes back after 'Later'
  return o;
};

/* ---------------------------------------------------------------- 3. OPT-IN ANONYMOUS MOOD SHARING */
const shareLive = () => !!(MOOD_FORM.url && MOOD_FORM.f && MOOD_FORM.f.id);
function shareRecord(kind, x) {
  const r = { k: kind, d: x.d, id: S.share.id, date: isoDay(dayDate(x.d)), week: Math.max(1, Math.floor((x.d - birthOff()) / 7)),
    del: isCS() ? 'C-section' : 'Normal', lang: S.lang || 'en', v: 'v3' };
  if (kind === 'day') Object.assign(r, { mood: x.mood, sleep: x.sleep == null ? '' : x.sleep });
  else Object.assign(r, { band: moodCheckLevel(x.score) });
  r.key = kind + ':' + x.d + ':' + (kind === 'day' ? x.mood + '/' + r.sleep : r.band);
  return r;
}
function shareSend(r) {
  if (!shareLive()) return Promise.resolve(false);
  const f = MOOD_FORM.f; const body = new URLSearchParams();
  const put = (k, v) => { if (f[k] && v !== '' && v != null) body.append(f[k], String(v)); };
  put('id', r.id); put('date', r.date); put('week', r.week); put('type', r.k === 'day' ? 'Daily mood' : '2-week mood check'); put('mood', r.mood); put('sleep', r.sleep);
  put('band', r.band); put('del', r.del); put('lang', r.lang); put('v', r.v);
  return fetch(MOOD_FORM.url, { method: 'POST', mode: 'no-cors', body }).then(() => true).catch(() => false);
}
let shareBusy = false;
async function shareTick() {
  if (!S || !S.share || !S.share.on || S.demo || !shareLive() || shareBusy) return;
  const items = []; const tm = todayMood(S); const lc = S.moodChecks[S.moodChecks.length - 1];
  if (tm) items.push(shareRecord('day', tm)); if (lc && lc.d === 0) items.push(shareRecord('check', lc));
  items.forEach(r => { if (!S.share.sent[r.key] && !S.share.queue.some(q => q.key === r.key)) S.share.queue.push(r); });
  if (!S.share.queue.length) return;
  shareBusy = true;
  try {
    for (const r of S.share.queue.slice()) {
      if (await shareSend(r)) { S.share.sent[r.key] = 1; S.share.queue = S.share.queue.filter(q => q.key !== r.key); } else break;
    }
    const keys = Object.keys(S.share.sent); if (keys.length > 400) keys.slice(0, keys.length - 400).forEach(k => delete S.share.sent[k]);
  } finally { shareBusy = false; }
}
const _save3 = save;
save = now => { _save3(now); try { shareTick(); } catch (e) { /* sharing never blocks saving */ } };
A.shareT = () => {
  if (S.share.on) { S.share.on = false; S.share.queue = []; toast(t('sh_off'), 'lock'); refresh(); save(true); return; }
  sheet(`${sheetHead(t('sh_h'), 'shield')}
    <p>${t('sh_p1')}</p>
    <h3 class="h-s mt16">${t('sh_sent_h')}</h3><p class="small mt4">${t('sh_sent')}</p>
    <h3 class="h-s mt16">${t('sh_never_h')}</h3><p class="small mt4">${t('sh_never')}</p>
    <h3 class="h-s mt16">${t('sh_use_h')}</h3><p class="small mt4">${t('sh_use')}</p>
    <p class="xs muted mt12">${t('sh_code', { id: esc(S.share.id) })}</p>
    <button class="btn block lg mt16" data-a="shareYes">${t('sh_yes')}</button><button class="btn ghost block mt8" data-a="closeSheet">${t('sh_no')}</button>`, { label: t('sh_h') });
};
A.shareYes = () => {
  closeOverlays(true);
  if (S.demo) { toast(t('sh_demo'), 'info'); return; }
  if (!shareLive()) { toast(t('sh_soon'), 'info'); return; }
  S.share.on = true; S.share.since = isoDay(TODAY); toast(t('sh_on'), 'shield'); refresh(); save(true);
};

/* Me: diary, research sharing and the survey switch */
const _me3 = SCREENS.me;
SCREENS.me = () => {
  const o = _me3();
  const rowDiary = `<button class="li" data-a="go" data-v="moodDiary"><span class="icon-sq">${ic('cal')}</span><span class="tx"><b>${t('dy_title')}</b><small>${t('dy_me_sub')}</small></span>${ic('chevR', 18)}</button>`;
  const atCare = `<h2 class="h-m" style="margin-bottom:4px">${t('me_care')}</h2>`;
  if (o.html.includes(atCare)) o.html = o.html.replace(atCare, atCare + rowDiary);
  const atPriv = `<h2 class="h-m">${t('me_privacy')}</h2>`;
  const priv = sw(!!S.share.on, 'shareT', t('sh_t'), S.share.on ? t('sh_t_on', { date: esc(S.share.since || '') }) : shareLive() ? t('sh_t_off') : t('sh_t_soon'));
  if (o.html.includes(atPriv)) o.html = o.html.replace(atPriv, atPriv + priv);
  const surveySec = surveyLive() ? `<section class="card"><h2 class="h-m">${t('sv_me_h')}</h2>
    ${S.survey.done ? `<div class="note mt8"><span class="icon-sq sm">${ic('sparkle', 18)}</span><div><b>${t('sv_reward')}</b><p class="small">${t('sv_reward_sub', { code: esc(S.survey.code) })}</p></div></div>`
      : `<p class="small mt4">${t('sv_sub')}</p><div class="btn-row mt12" style="flex-wrap:wrap"><a class="btn sm" href="${esc(SURVEY_URL)}" target="_blank" rel="noopener" data-a="svOpen">${t('sv_take')}</a><button class="btn sm sec" data-a="svCode">${t('sv_have')}</button></div>`}
    ${S.survey.done ? '' : sw(!!S.survey.show, 'svToggle', t('sv_show'), t('sv_show_sub'))}</section>` : '';
  const atData = `<section class="card paper"><h2 class="h-m" style="margin-bottom:4px">${t('me_data')}</h2>`;
  if (surveySec && o.html.includes(atData)) o.html = o.html.replace(atData, surveySec + atData);
  return o;
};

/* Plans: show the reward where Premium is described */
const _plans3 = SCREENS.plans;
if (_plans3) SCREENS.plans = p => {
  const o = _plans3(p);
  if (S.survey && S.survey.done) o.html = o.html.replace('<div class="scr-body">', `<div class="scr-body"><div class="note"><span class="icon-sq sm">${ic('sparkle', 18)}</span><div><b>${t('sv_reward')}</b><p class="small">${t('sv_reward_sub', { code: esc(S.survey.code) })}</p></div></div>`);
  return o;
};

/* The family view: how to read a shared mood diary */
const _famHome3 = SCREENS.famHome;
SCREENS.famHome = () => { const o = _famHome3(); const at = `<section class="card"><h2 class="h-m">${t('fh_signs_h')}</h2>`;
  if (o.html.includes(at)) o.html = o.html.replace(at, `<section class="card paper"><h2 class="h-m">${t('fh_diary_h')}</h2><p class="small mt8">${t('fh_diary')}</p></section>` + at);
  return o; };

/* the rules export */
RULES.version = '0.3 (11 Dec 2026, draft for doctor review)';
RULES.moodDiary = { pdf: 'Made on the phone from her own entries; she chooses to download or share it', includes: 'Daily mood, sleep, feelings; 2-week check score, result and whether the safety question was answered above "never"; her notes only if she ticks the box' };
RULES.research = { optIn: 'Off by default; she turns it on after reading what is sent', sent: 'Random code, date, week after birth, delivery type, mood, sleep hours, 2-week check result (green/amber/high), language', never: 'Name, phone, notes, feelings, individual answers, location', stop: 'Switch off any time in Me' };

window.__mfTest3 = { diaryData: r => diaryData(r), diaryPdf, shareRecord, save: n => save(n), shareTick: () => shareTick(), get S() { return S; } };
