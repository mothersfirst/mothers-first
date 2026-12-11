/* =====================================================================
   VERSION 2 · 10 December 2026 · features as specified by the team
   1. RedFlag Radar: bundled free with SUMAN for 6 months; a record keeper
      and communicator that tells her hospital and keeps a care record.
   2. Recovery Score: Body = weekly check (20) + tracker or hand readings (15),
      compared with POSTPARTUM mothers (sourced), not the general public.
   3. Nourish: a diet framework (ICMR-NIN), no dishes, no schemes.
   4. Rebuild: exercises from guidelines, fitted into her day by simple maths.
   5. Family: not a section. Basic WhatsApp/SMS alerts to the people she adds,
      plus a separate, simple family view chosen on the first screen.
   ===================================================================== */

/* ---------------------------------------------------------------- shared helpers */
const hospName = () => { const h = S.demo ? plain(personaVal('hospital')) : (S.profile.hospital || ''); return h || t('cm_your_hosp'); };
const motherName = () => plain(personaVal('name'));
function logCare(k, extra) { if (!S.careLog) S.careLog = []; S.careLog.push(Object.assign({ d: 0, tm: nowHM(), k }, extra || {})); save(true); }
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('[data-log]'); if (!a) return;
  const [k, v, who] = a.dataset.log.split('|'); logCare(k, { v, who });
}, true);

/* ---------------------------------------------------------------- 2. POSTPARTUM REFERENCE VALUES
   Sleep (total hours in 24 h), first-time mothers with Fitbit: week 1 4.4 h, weeks 2–7 6.7 h,
   weeks 8–13 7.3 h, pre-pregnancy 7.8 h (Lillis, Hansen, Van Dongen. SLEEP 2025, abstract 0915).
   After week 13: about 20 minutes below pre-pregnancy at 6 months (Milan et al. eBioMedicine 2025) → 7.5 h.
   Resting heart rate, against her own pre-pregnancy level: lowest about 3.3 bpm below at week 7,
   back to baseline by about 6 months (Milan et al. eBioMedicine 2025; Apple, Garmin and Fitbit users).
   Safety limits: resting pulse 100+ (CDC Hear Her: fast-beating heart is an urgent warning sign);
   blood pressure 140/90 and 160/110 (ACOG); 130/80 a little high (ACC/AHA 2017);
   oxygen below 94% (BTS adult target range 94–98%). Steps and HRV are shown, not scored:
   there is no published postpartum average to compare a single person with. */
const PP_SLEEP = [[1, 1, 4.4], [2, 7, 6.7], [8, 13, 7.3], [14, 52, 7.5]];
const ppSleep = w => { const x = PP_SLEEP.find(([a, b]) => w >= a && w <= b) || PP_SLEEP[PP_SLEEP.length - 1]; return x[2]; };
const ppRhrShift = w => w <= 7 ? -3.3 * Math.max(1, w) / 7 : w >= 26 ? 0 : -3.3 * (1 - (w - 7) / 19);
VITALS.splice(0, VITALS.length, 'rhr', 'spo2', 'bp');
const _vitals0 = vitalsInfo;
vitalsInfo = () => { const items = VITALS.map(k => metricNow(k)).filter(i => i && i.pct != null); return items.length ? { pct: sum(items.map(i => i.pct)) / items.length, items } : null; };
trkOn = key => !!(S.trk && S.trk.on && (!PERM_OF[key] || S.trk.perms[PERM_OF[key]]));
refQ = (key, week) => {
  const w = Math.max(1, week || weekNow());
  if (key === 'sleep') { const r = ppSleep(w); return [r - 1, r, r + 1]; }
  if (key === 'rhr') { const b = S.trk && S.trk.base; if (!b) return [60, 75, 99]; const e = b + ppRhrShift(w); return [e - 5, e, e + 5]; }
  return null;
};
REF.sleep = { dir: 1, q: true, min: 2, max: 10 }; REF.rhr = { dir: -1, q: true, min: 45, max: 115 };
REF.spo2 = { min: 88, max: 100, band: [95, 100] }; REF.bp = { min: 90, max: 170, band: [100, 129] };
REF.steps = { min: 0, max: 12000 }; REF.hrv = { min: 10, max: 80 };
compare = function (key, v, week) {
  if (v == null) return null;
  const w = Math.max(1, week || weekNow());
  if (key === 'spo2') { if (v >= 95) return { pct: 1, tier: 'ok', lab: 'pos_ok' }; if (v >= 94) return { pct: 0.6, tier: 'low', lab: 'pos_spo2_low' }; return { pct: 0.25, tier: 'alert', lab: 'pos_spo2_alert' }; }
  if (key === 'bp') {
    if (v.sys >= 160 || v.dia >= 110) return { pct: 0.15, tier: 'alert', lab: 'pos_bp_hi' };
    if (v.sys >= 140 || v.dia >= 90) return { pct: 0.45, tier: 'alert', lab: 'pos_bp_hi' };
    if (v.sys >= 130 || v.dia >= 80) return { pct: 0.8, tier: 'mid', lab: 'pos_bp_mid' };
    return { pct: 1, tier: 'ok', lab: 'pos_ok' };
  }
  if (key === 'rhr') {
    if (rhrAlert()) return { pct: 0.25, tier: 'alert', lab: 'pos_alert_hi' };
    if (v >= 100) return { pct: 0.5, tier: 'low', lab: 'pos_rhr_fast' };
    const b = S.trk && S.trk.base; if (!b) return { pct: 1, tier: 'ok', lab: 'pos_rhr_norm' };
    const d = v - (b + ppRhrShift(w));
    if (d > 10) return { pct: 0.5, tier: 'low', lab: 'pos_rhr_above' };
    if (d > 5) return { pct: 0.75, tier: 'mid', lab: 'pos_rhr_above' };
    return { pct: 1, tier: 'ok', lab: 'pos_rhr_exp' };
  }
  if (key === 'sleep') {
    if (v < 3) return { pct: 0.25, tier: 'alert', lab: 'pos_alert_lo' };
    const r = ppSleep(w);
    if (v >= r) return { pct: 1, tier: 'top', lab: 'pos_sleep_ok' };
    if (v >= r - 1) return { pct: 0.8, tier: 'mid', lab: 'pos_sleep_near' };
    if (v >= r - 2) return { pct: 0.6, tier: 'low', lab: 'pos_sleep_below' };
    return { pct: 0.4, tier: 'low', lab: 'pos_sleep_below' };
  }
  if (key === 'steps') return { pct: null, tier: 'mid', lab: 'pos_steps_info' };
  if (key === 'hrv') return { pct: null, tier: 'mid', lab: 'pos_hrv_info' };
  return null;
};
const _rangeBar0 = rangeBar;
rangeBar = (key, m, week) => (REF[key] && (REF[key].q || REF[key].band)) ? _rangeBar0(key, m, week) : '';
refText = (key, week) => {
  const w = Math.max(1, week || weekNow());
  if (key === 'sleep') return t('ref_sleep_pp', { h: ppSleep(w).toFixed(1), n: w });
  if (key === 'rhr') return S.trk && S.trk.base ? t('ref_rhr_base', { b: S.trk.base, e: Math.round(S.trk.base + ppRhrShift(w)), n: w }) : t('ref_rhr_nobase');
  if (key === 'steps') return t('ref_steps_pp');
  if (key === 'hrv') return t('ref_hrv_pp');
  if (key === 'spo2') return t('ref_spo2_pp');
  return t('ref_bp_pp');
};

/* ---------------------------------------------------------------- 3. NOURISH · ICMR-NIN framework
   Energy: reference woman, moderate activity 2130 kcal; breastfeeding +600 kcal (0–6 months)
   or +520 kcal (7–12 months). Protein RDA 45.7 g; breastfeeding +16.9 g or +13.2 g
   (ICMR-NIN Nutrient Requirements for Indians, 2020).
   Energy split: cereals and millets no more than 45%, pulses, eggs and flesh foods about 14–15%,
   fat 30% or less; about 50–55% carbohydrate, 10–15% protein, 20–30% fat
   (ICMR-NIN Dietary Guidelines for Indians, 2024).
   Food groups per day ("My Plate for the Day", 2,000 kcal): cereals and millets 250 g, pulses, eggs
   and flesh foods 85 g, vegetables 400 g, fruits 100 g, milk or curd 300 ml, nuts and seeds 35 g,
   fats and oils 27 g; scaled to her energy need. Water: EFSA 2010, 2.7 L a day in total for
   breastfeeding women (about 70–80% from drinks), so 9 glasses of 250 ml. */
const FG = [['cer', 250, 'g', 'sun'], ['pul', 85, 'g', 'bowl'], ['veg', 400, 'g', 'leaf'], ['fru', 100, 'g', 'leaf'], ['mil', 300, 'ml', 'drop'], ['nut', 35, 'g', 'heart'], ['oil', 27, 'g', 'drop']];
function nourishTargets() {
  const bf = S.profile.bf !== false; const day = -birthOff(); const late = day > 182;
  const kcal = 2130 + (bf ? (late ? 520 : 600) : 0); const protein = 45.7 + (bf ? (late ? 13.2 : 16.9) : 0);
  const k = kcal / 2000;
  return { bf, late, kcal, protein: Math.round(protein * 10) / 10, k, groups: FG.map(([g, base, u, i]) => [g, Math.round(base * k / 5) * 5, u, i]) };
}
nutritionShare = function (s) {
  const n = s.nut; const todayMeals = FG.filter(([g]) => n.meals && n.meals[g]).length;
  const mT = todayMeals >= 5, wT = n.water >= n.goal;
  const hist = n.hist.slice(-6); const days = s.demo ? 7 : Math.min(7, hist.length + 1);
  const meal = (hist.filter(x => x.m).length + (mT ? 1 : 0)) / days;
  const water = (hist.filter(x => x.w).length + (wT ? 1 : 0)) / days;
  const tracked = !!(s.demo || hist.some(x => x.u) || todayMeals || n.water);
  return { meal, water, todayMeals, mT, wT, tracked };
};
SCREENS.nourish = () => {
  const n = S.nut; const sh = nutritionShare(S); const T = nourishTargets(); const diet = S.profile.diet;
  const fmt = x => new Intl.NumberFormat(loc()).format(x);
  return {
    tab: 'home', title: t('nr_title'),
    html: hdr(t('nr_title'), { sub: t('nr2_sub') }) + `<div class="scr-body">
      <section class="card deep"><p class="eyebrow" style="color:#F3D9D6">${t('nr2_target_h')}</p>
        <div class="row mt8" style="gap:18px;align-items:flex-end"><div><b style="font-size:30px;color:#fff">${fmt(T.kcal)}</b><p class="small" style="color:#F3D9D6">${t('nr2_kcal')}</p></div><div><b style="font-size:30px;color:#fff">${fmt(T.protein)} g</b><p class="small" style="color:#F3D9D6">${t('nr2_protein')}</p></div></div>
        <p class="small mt8" style="color:#F3D9D6">${t(T.bf ? (T.late ? 'nr2_why_late' : 'nr2_why_early') : 'nr2_why_nobf')}</p></section>
      <section class="card" style="padding:4px 18px">${sw(T.bf, 'nrBf', t('nr2_bf'))}</section>
      <section class="card"><h2 class="h-m">${t('nr2_split_h')}</h2>
        <div class="mt12" style="display:flex;height:16px;gap:2px" aria-hidden="true"><span style="flex:52.5;background:#A0304A;border-radius:4px 0 0 4px"></span><span style="flex:12.5;background:#009489"></span><span style="flex:25;background:#BF6F00;border-radius:0 4px 4px 0"></span></div>
        <div class="stack8 mt12 small">${[['#A0304A', 'nr2_carb', '50–55%'], ['#009489', 'nr2_prot', '10–15%'], ['#BF6F00', 'nr2_fat', '20–30%']].map(([c, k, pc]) => `<div style="display:flex;gap:8px;align-items:baseline"><span style="flex:none;width:10px;height:10px;border-radius:3px;background:${c};transform:translateY(1px)"></span><span><b>${t(k)} ${pc}</b> · ${t(k + '_n')}</span></div>`).join('')}</div></section>
      <section class="card"><div class="row" style="align-items:baseline"><h2 class="h-m grow">${t('nr2_groups_h')}</h2><b>${t('nr2_done', { n: sh.todayMeals })}</b></div>
        <p class="small muted mt4">${sh.mT && sh.wT ? t('nr_today_counts') : t('nr2_goal_hint')}</p>
        ${T.groups.map(([g, amt, u, i]) => { const on = !!n.meals[g]; return `<div class="li"><span class="icon-sq ${on ? '' : 'soft'}">${ic(i)}</span><span class="tx"><b>${t('fg_' + g + (g === 'pul' ? '_' + diet : ''))}</b><small>${fmt(amt)} ${u} · ${t('fg_' + g + '_eg')}</small></span>
          <button class="btn sm ${on ? '' : 'sec'}" style="min-width:86px" data-a="fg" data-v="${g}" aria-pressed="${on}" data-fk="fg-${g}">${on ? ic('check', 18, 3) + t('nr_done') : t('nr_done')}</button></div>`; }).join('')}
        <p class="xs muted mt8">${t('nr2_scaled', { k: T.k.toFixed(2) })}</p></section>
      <section class="card"><div class="row" style="align-items:baseline"><h2 class="h-m grow">${t('nr_water')}</h2><b>${t('nr_water_goal', { n: n.water, g: n.goal })}</b></div>
        <div class="row mt12" style="gap:5px;flex-wrap:wrap" role="img" aria-label="${t('nr_water_goal', { n: n.water, g: n.goal })}">${Array.from({ length: n.goal }, (_, i) => `<span style="color:${i < n.water ? '#4F86B8' : '#D7BDBD'}">${ic('drop', 26, 2)}</span>`).join('')}</div>
        <div class="btn-row mt12"><button class="btn sec" data-a="water" data-v="-1" ${n.water ? '' : 'disabled'} aria-label="${t('nr_remove_glass')}">${ic('minus', 20)}</button><button class="btn" data-a="water" data-v="1" ${n.water >= 14 ? 'disabled' : ''}>${ic('plus', 20)}${t('nr_add_glass')}</button></div>
        <p class="small muted mt12">${t('nr2_water_why')}</p></section>
      <section class="card paper"><h2 class="h-m">${t('nr2_micro_h')}</h2><p class="small mt8">${t('nr2_micro')}</p></section>
      <section class="card paper"><h2 class="h-m">${t('nr2_src_h')}</h2><p class="xs mt8">${t('nr2_src')}</p></section>
      <p class="xs muted center mt16">${t('nr_foot')}</p>
    </div>`
  };
};
Object.assign(A, {
  fg: v => { withScore(() => { S.nut.meals[v] = !S.nut.meals[v]; }, (a, b) => b.total > a.total ? t('rs_nutrition_up') : b.total < a.total ? t('rs_nutrition_down') : (() => { const left = 5 - nutritionShare(S).todayMeals; return left > 0 ? t('nr2_left', { n: left }) : t('rs_meal_ok'); })()); refresh(); },
  meal: v => A.fg(v),
  nrBf: () => { S.profile.bf = S.profile.bf === false; refresh(); save(true); }
});

/* ---------------------------------------------------------------- 4. REBUILD · guidelines + time maths
   Exercises come only from published postpartum guidance:
   - Pelvic floor muscle training, every day: NICE NG210 (2021) and the Canadian (CSEP) postpartum guideline.
   - Gentle stretching and breathing: WHO 2020 guidelines ("adding gentle stretching may also be beneficial").
   - Walking: early, light walking first (CSEP); then moderate aerobic activity, at least 120 min over 4+ days
     a week in the first 12 weeks once healed (CSEP), and at least 150 min a week (WHO 2020, ACOG CO 804).
   - Muscle strengthening on 2+ days a week (WHO 2020), once her doctor has cleared her.
   Time maths: free time = 24 h − sleep − work and commute (on work days) − chores − baby care − 1.5 h
   meals and personal care. Exercise time = free time, up to a safe daily cap for her stage.
   The plan fills that time in order of recovery value: pelvic floor (needs no extra time), then
   strength on strength days, then stretching, then walking with whatever is left. */
const RB_EX = {
  pf: { min: 5, src: 'NICE NG210 · CSEP' }, stretch: { min: 5, src: 'WHO 2020' },
  strength: { min: 15, src: 'WHO 2020 · CSEP' }, walk: { min: 10, src: 'CSEP · WHO 2020 · ACOG 804' }
};
function rbStage() { const w = weekNow(); const cl = !!S.rb.cleared; return !cl ? 'early' : w <= 12 ? 'cleared' : 'full'; }
const RB_CAP = { early: 20, cleared: 40, full: 45 };
const RB_WEEK = { early: null, cleared: 120, full: 150 };   // minutes of moderate activity a week (CSEP; WHO 2020, ACOG 804)
function rbFree(workday) {
  const r = S.rb; const h = 24 - r.sleep - (workday ? r.work + r.commute : 0) - r.chores - r.baby - 1.5;
  return Math.max(0, Math.round(h * 60));
}
const rbDow = off => (new Date(Date.now() + (off || 0) * 864e5).getDay() + 6) % 7;   // 0 = Monday
const rbWork = dow => !!S.rb.work && dow < S.rb.days;                                 // work days are Monday onwards
/* Strength on 2–3 days a week (WHO 2020: 2 or more), on days off where possible, never two days in a row */
function rbStrDays() {
  const off = [0, 1, 2, 3, 4, 5, 6].filter(d => !rbWork(d));
  let pool = off.length >= 3 ? [off[0], off[Math.floor((off.length - 1) / 2)], off[off.length - 1]] : off.slice();
  if (off.length === 7) pool = [0, 3, 5];
  if (pool.length < 2) pool = pool.concat([2, 4].filter(d => !pool.includes(d) && !pool.some(x => Math.abs(x - d) === 1))).slice(0, 2);
  return pool;
}
function rbPlan(dow) {
  const st = rbStage(); const workday = rbWork(dow); const free = rbFree(workday); let left = Math.min(free, RB_CAP[st]); const items = [];
  items.push(['pf', 5, true]); // pelvic floor squeezes fit into feeding or sitting time, so they need no free time
  const strDay = st !== 'early' && rbStrDays().includes(dow);
  if (strDay && left >= 15) { items.push(['strength', 15]); left -= 15; }
  if (left >= 5) { items.push(['stretch', 5]); left -= 5; }
  if (left >= 10) { items.push(['walk', left]); left = 0; }
  const aerobic = items.filter(x => x[0] === 'walk').reduce((a, x) => a + x[1], 0);
  return { st, workday, free, items, aerobic, strDay };
}
function rbWeekProjection() {
  const days = [0, 1, 2, 3, 4, 5, 6].map(rbPlan); const st = rbStage();
  const mins = days.reduce((a, d) => a + d.aerobic, 0); const target = RB_WEEK[st];
  return { st, mins, target, strDays: days.filter(d => d.items.some(x => x[0] === 'strength')).length, walkDays: days.filter(d => d.aerobic).length, pct: target ? Math.min(1, mins / target) : 1 };
}
/* This week, from what she marked done. Before clearance the guidance has no minute target
   (CSEP: early walking and daily pelvic floor work), so the score counts days instead of minutes. */
function rbWeek(s) {
  const r = s.rb || {}; const log = (r.log || []).filter(x => x.d > -7 && x.d <= 0);
  const mins = log.filter(x => x.k === 'walk').reduce((a, x) => a + (x.min || 0), 0);
  const pfDays = new Set(log.filter(x => x.k === 'pf').map(x => x.d)).size; const walkDays = new Set(log.filter(x => x.k === 'walk').map(x => x.d)).size;
  const strDays = new Set(log.filter(x => x.k === 'strength').map(x => x.d)).size;
  const keep = S; S = s; const st = rbStage(); S = keep; const target = RB_WEEK[st];
  const pct = st === 'early' ? 0.6 * pfDays / 7 + 0.4 * walkDays / 7 : 0.25 * pfDays / 7 + 0.6 * Math.min(1, mins / target) + 0.15 * Math.min(1, strDays / 2);
  return { st, mins, pfDays, walkDays, strDays, target, tracked: !!(r.ever || log.length), pct };
}
const rbDone = (k) => (S.rb.log || []).some(x => x.d === 0 && x.k === k);
SCREENS.rebuild = () => {
  const r = S.rb; const w = weekNow(); const p = rbPlan(rbDow(0)); const today = p.workday; const wk = rbWeek(S); const pj = rbWeekProjection();
  const stepper = (k, lab, unit, step, max) => `<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span class="small"><b>${lab}</b></span><span class="row" style="gap:8px"><button class="tile light" style="width:34px;height:34px" data-a="rbAdj" data-v="${k}:-${step}" aria-label="${lab} −">${ic('minus', 16)}</button><b style="min-width:52px;text-align:center">${r[k]} ${unit}</b><button class="tile light" style="width:34px;height:34px" data-a="rbAdj" data-v="${k}:${step}" aria-label="${lab} +">${ic('plus', 16)}</button></span></div>`;
  const h = x => (Math.round(x * 10) / 10).toString();
  return {
    tab: 'home', title: t('rb_title'),
    html: hdr(t('rb_title'), { sub: t(isCS() ? 'rb_sub_cs' : 'rb_sub_n', { n: w }) }) + `<div class="scr-body">
      <section class="card deep"><div class="row"><span class="icon-sq">${ic('walk')}</span><div class="grow"><b class="h-s" style="color:#fff">${wk.target ? t('rb2_week', { m: wk.mins, g: wk.target }) : t('rb2_week_early', { n: wk.walkDays })}</b><div class="prog mt8" style="background:rgba(255,255,255,.2)"><i data-w="${Math.round((wk.target ? Math.min(1, wk.mins / wk.target) : wk.walkDays / 7) * 100)}%" style="width:0;background:#fff"></i></div><p class="small mt8" style="color:#F3D9D6">${t('rb2_pf_days', { n: wk.pfDays })}${wk.target ? ' · ' + t('rb2_str_days', { n: wk.strDays }) : ''}</p></div></div></section>
      <section class="card"><h2 class="h-m">${t('rb2_today_h')}</h2><p class="small muted mt4">${t(today ? 'rb2_workday' : 'rb2_offday')} · ${t('rb2_free', { m: p.free })} · ${t('rb2_stage_' + p.st)}</p>
        ${p.items.map(([k, m]) => { const on = rbDone(k); return `<div class="li"><span class="icon-sq ${on ? '' : 'soft'}">${ic(k === 'walk' ? 'walk' : k === 'pf' ? 'heart' : k === 'strength' ? 'pulse' : 'wind')}</span><span class="tx"><b>${t('rbx_' + k + (k === 'walk' && p.st === 'early' ? '_light' : ''))} · ${m} ${t('rb2_min')}</b><small>${t('rbx_' + k + '_how')}</small><small style="opacity:.8">${t('rb2_from', { s: RB_EX[k].src })}</small></span>
          <button class="btn sm ${on ? '' : 'sec'}" data-a="rbDo" data-v="${k}:${m}" aria-pressed="${on}">${on ? ic('check', 18, 3) + t('rb_marked') : t('rb_mark')}</button></div>`; }).join('')}
        ${p.free < 10 ? `<p class="small mt8">${t('rb2_no_time')}</p>` : ''}</section>
      <section class="card"><h2 class="h-m">${t('rb2_day_h')}</h2><p class="small muted mt4">${t('rb2_day_sub')}</p>
        ${stepper('sleep', t('rb2_sleep'), 'h', 0.5, 12)}${stepper('work', t('rb2_work'), 'h', 0.5, 14)}${r.work ? stepper('days', t('rb2_days'), '', 1, 7) + stepper('commute', t('rb2_commute'), 'h', 0.5, 4) : ''}${stepper('chores', t('rb2_chores'), 'h', 0.5, 10)}${stepper('baby', t('rb2_baby'), 'h', 0.5, 16)}
        <div class="note mt12"><span class="icon-sq sm">${ic('info', 18)}</span><div><b>${t('rb2_math_h')}</b><p class="small">${r.work ? t('rb2_math', { s: h(r.sleep), w: h(r.work + r.commute), c: h(r.chores), b: h(r.baby), f: h(rbFree(true) / 60) }) : t('rb2_math_nowork', { s: h(r.sleep), c: h(r.chores), b: h(r.baby), f: h(rbFree(false) / 60) })}</p>${r.work ? `<p class="small mt4">${t('rb2_math_off', { f: h(rbFree(false) / 60) })}</p>` : ''}</div></div>
        ${!r.work && S.profile.working ? `<p class="small mt12">${t('rb2_work_hint')}</p>` : ''}
        <p class="small mt12">${pj.target ? `<b>${t('rb2_proj', { m: pj.mins, g: pj.target, s: pj.strDays })}</b> ${pj.pct >= 1 ? t('rb2_proj_ok') : t('rb2_proj_short')}` : t('rb2_proj_early')}</p></section>
      <section class="card">${sw(!!r.cleared, 'rbClear', t('rb2_cleared'), t('rb2_cleared_sub'))}</section>
      <section class="card paper"><h2 class="h-m">${t('rb2_rules_h')}</h2><p class="small mt8">${t('rb2_rules')}</p><p class="xs muted mt8">${t('rb2_src')}</p></section>
      <section class="card paper"><div class="row top"><span class="icon-sq soft">${ic('user')}</span><div><b class="h-s">${t('rb_physio_h')}</b><p class="small mt4">${t('rb2_physio')}</p></div></div></section>
      <div class="capnote" style="background:var(--paper);color:var(--ink)">${ic('info', 20)}<span>${t('rb2_stop')}</span></div>
    </div>`
  };
};
Object.assign(A, {
  rbAdj: v => { const [k, d] = v.split(':'); const lim = { sleep: [3, 12], work: [0, 14], days: [1, 7], commute: [0, 4], chores: [0, 10], baby: [0, 16] }[k];
    S.rb[k] = Math.max(lim[0], Math.min(lim[1], Math.round((S.rb[k] + +d) * 2) / 2)); refresh(); save(true); },
  rbDo: v => { const [k, m] = v.split(':'); withScore(() => { S.rb.ever = true; const i = S.rb.log.findIndex(x => x.d === 0 && x.k === k); if (i >= 0) S.rb.log.splice(i, 1); else S.rb.log.push({ d: 0, k, min: +m }); },
    (a, b) => b.total > a.total ? t('rs_movement_up') : b.total < a.total ? t('rs_movement_down') : t('rs_ex_same')); refresh(); },
  ex: v => A.rbDo(v + ':5'),
  rbClear: () => { S.rb.cleared = !S.rb.cleared; refresh(); save(true); }
});

/* ---------------------------------------------------------------- 2. RECOVERY SCORE with tracker readings */
computeScore = function (s) {
  const keep = S; S = s;
  try {
    const mcs = s.moodChecks.filter(c => c.d >= -28); const mc = mcs[mcs.length - 1] || null;
    const taps = last7(s);
    const moodAvg = taps.length ? sum(taps.map(m => MOODVAL[m.mood])) / taps.length : null;
    const mindPct = mc && moodAvg != null ? 0.6 * (1 - mc.score / 30) + 0.4 * moodAvg / 100 : mc ? 1 - mc.score / 30 : moodAvg != null ? moodAvg / 100 : null;
    const open = openFindings(s); const worst = worstLevel(open);
    const hasBody = !!(s.cur || s.bodyHist.length || open.length);
    const vit = vitalsInfo();
    const checkPct = hasBody ? BODY_PCT[worst] : null;
    const bodyPct = checkPct == null ? (vit ? vit.pct : null) : vit ? (20 * checkPct + 15 * vit.pct) / 35 : checkPct;
    const slM = metricNow('sleep');
    const sl = taps.filter(m => m.sleep != null).map(m => m.sleep); const ciAvg = sl.length ? sum(sl) / sl.length : null;
    const sAvg = slM ? slM.v : ciAvg;
    const restPct = slM ? slM.pct : ciAvg == null ? null : compare('sleep', ciAvg, weekOf(s)).pct;
    const nut = nutritionShare(s); const nutPct = nut.tracked ? 0.7 * nut.meal + 0.3 * nut.water : null;
    const mv = rbWeek(s); const movPct = mv.tracked ? mv.pct : null;
    const pct = { mind: mindPct, body: bodyPct, rest: restPct, nutrition: nutPct, movement: movPct };
    const parts = {}; let got = 0, max = 0;
    PARTS.forEach(([k, mx]) => { if (pct[k] == null) { parts[k] = null; return; } parts[k] = Math.round(mx * pct[k]); got += parts[k]; max += mx; });
    const ready = pct.mind != null && pct.body != null;
    const total0 = max ? Math.round(100 * got / max) : 0;
    let cap = null;
    if (worst === 'red') cap = { v: 39, kind: 'red', f: open.find(f => f.level === 'red') };
    else if (worst === 'amberToday' || worst === 'amberWeek') cap = { v: 69, kind: 'amber', f: open.find(f => f.level === worst) };
    else if (mc && mc.score >= 13) cap = { v: 69, kind: 'mood' };
    const capped = !!(cap && total0 > cap.v); const total = capped ? cap.v : total0;
    return { parts, pct, total0, total, cap: capped ? cap : null, hidden: !!s.selfHarm, band: bandOf(total), worst, open, moodAvg: moodAvg == null ? 0 : moodAvg, hasTaps: moodAvg != null,
      mc: mc || { score: 0, d: -99, none: true }, sAvg: sAvg == null ? 0 : sAvg, hasSleep: sAvg != null, ready, max, missing: PARTS.filter(([k]) => pct[k] == null).map(([k]) => k),
      sleepM: slM, steps: metricNow('steps'), vit, checkPts: checkPct == null ? null : Math.round(20 * checkPct), vitPts: vit ? Math.round(15 * vit.pct) : 0, stepsPts: 0, exPts: parts.movement, nut, movDone: mv.st === 'early' ? t('ps_mov_early', { p: mv.pfDays, w: mv.walkDays }) : t('ps_mov_cleared', { m: mv.mins, g: mv.target, p: mv.pfDays }) };
  } finally { S = keep; }
};

/* Tracker connection in this web version: demo data in demo mode; hand entry for real mothers */
const _connect0 = SCREENS.connect;
SCREENS.connect = p => S.demo ? _connect0(p) : {
  title: t('hd_connect'),
  html: hdr(t('hd_connect'), { sub: t('tc_sub') }) + `<div class="scr-body">
    <section class="card"><div class="row top"><span class="icon-sq">${ic('watch')}</span><div><b class="h-s">${t('tc_h')}</b><p class="small mt8">${t('tc_p1')}</p><p class="small mt8">${t('tc_p2')}</p></div></div></section>
    <section class="card paper"><h2 class="h-m">${t('tc_what_h')}</h2><p class="small mt8">${t('tc_what')}</p></section>
    <button class="btn block lg mt16" data-a="manual">${ic('edit', 18)}${t('hd_manual')}</button>
  </div>`
};
const _health0 = SCREENS.health;
SCREENS.health = () => {
  const o = _health0(); const b = S.trk.base || '';
  o.html = o.html.replace('<h2 class="sec-t">', `<section class="card"><b class="h-s">${t('hb_h')}</b><p class="small muted mt4">${t('hb_sub')}</p>
    <label class="field mt12"><span>${t('hb_lab')}</span><input class="inp" type="number" inputmode="numeric" min="40" max="110" data-in="trkBase" value="${b}" placeholder="72"></label></section><h2 class="sec-t">`);
  return o;
};
IN.trkBase = v => { const n = parseInt(v, 10); S.trk.base = n >= 40 && n <= 110 ? n : null; save(); };

/* ---------------------------------------------------------------- 1. REDFLAG RADAR · SUMAN bundle, care record, hospital */
function sumanBundleCard() {
  const left = schemeWindow(); const free = left >= 0;
  return `<section class="card ${free ? 'deep' : 'paper'}"><div class="row top"><span class="icon-sq">${ic('shield')}</span><div class="grow">
    <p class="eyebrow" style="${free ? 'color:#F3D9D6' : ''}">${t('sb_eyebrow')}</p><b class="h-s" style="${free ? 'color:#fff' : ''}">${free ? t('sb_free', { date: pdate(left) }) : t('sb_over')}</b>
    <p class="small mt4" style="${free ? 'color:#F3D9D6' : ''}">${t('sb_what', { h: hospName() })}</p>
    <div class="btn-row mt12" style="flex-wrap:wrap"><button class="btn sm ${free ? 'white' : ''}" style="white-space:nowrap" data-a="go" data-v="careLog">${ic('clipboard', 16)}${t('cl_title')}</button><button class="btn sm ${free ? 'white' : 'sec'}" style="white-space:nowrap" data-a="hospEdit">${ic('hospital', 16)}${t('sb_hosp')}</button></div></div></div></section>`;
}
const _body0 = SCREENS.body;
SCREENS.body = p => { const o = _body0(p); const at = `<section class="card"><h2 class="h-m">${t('bd_history')}</h2>`; o.html = o.html.includes(at) ? o.html.replace(at, sumanBundleCard() + at) : o.html.replace('<div class="scr-body">', '<div class="scr-body">' + sumanBundleCard()); return o; };
A.hospEdit = () => { if (S.demo) { toast(t('cm_demo_hosp'), 'info'); return; } openContactEdit('hospital'); };

function hospMessage(level) {
  const c = S.cur; const w = weekNow(); const pr = S.profile;
  const fs = c && c.findings ? c.findings.filter(f => !f.resolved).map(f => plain(findingTitle(f))) : [];
  const m = c && c.measures ? c.measures : {}; const read = [];
  if (m.temp) read.push(t('ms_temp') + ' ' + m.temp + (m.tempUnit === 'F' ? ' °F' : ' °C'));
  if (m.bpSys && m.bpDia) read.push(t('ds_bp') + ' ' + m.bpSys + '/' + m.bpDia);
  const lvl = t('cm_lv_' + (level === 'red' ? 'red' : level === 'amberWeek' ? 'week' : 'today'));
  return plain(t('cm_msg', { h: hospName(), name: motherName(), n: w, del: t(isCS() ? 'ob2_cs' : 'ob2_normal'), lv: lvl, f: fs.length ? fs.join('; ') : t('ds_none'), r: read.length ? read.join(', ') : t('ds_not'), when: t('cm_when_' + (level === 'red' ? 'now' : level === 'amberWeek' ? 'week' : 'today')) }))
    + (schemeWindow() >= 0 ? ' ' + plain(t('cm_msg_suman', { date: pdate(schemeWindow()) })) : '');
}
A.sendHosp = level => {
  const text = hospMessage(level); const pr = S.profile;
  if (S.demo) { logCare('hosp', { v: level }); toast(t('cm_sent_demo', { h: hospName() }), 'send'); refresh(); return; }
  if (!pr.hospitalPhone) { toast(t('cm_need_num'), 'info'); openContactEdit('hospital'); return; }
  sheet(`${sheetHead(t('cm_send', { h: hospName() }), 'hospital')}
    <div class="card paper flat" style="white-space:pre-wrap;font-size:14px">${esc(text)}</div>
    <div class="stack8 mt16"><a class="btn block lg" data-log="hosp|${level}" href="${esc(waHref(pr.hospitalPhone, text))}" target="_blank" rel="noopener">${ic('send', 20)}${t('msg_wa')}</a>
    <a class="btn sec block" data-log="hosp|${level}" href="${esc(smsHref(pr.hospitalPhone, text))}" target="_blank" rel="noopener">${ic('chat', 18)}${t('msg_sms')}</a>
    <a class="btn sec block" data-log="hospcall|${level}" href="${telHref(pr.hospitalPhone)}" target="_blank" rel="noopener">${ic('phone', 18)}${t('cm_call', { h: hospName() })}</a></div>
    <p class="xs muted mt12">${t('cm_note')}</p>`, { label: t('cm_send', { h: hospName() }) });
};
SCREENS.careLog = () => {
  const ev = [];
  const checks = (S.bodyHist || []).concat(S.cur ? [S.cur] : []);
  checks.forEach(c => ev.push({ d: c.d, k: 'check', lv: c.level || worstLevel(c.findings || []), f: (c.findings || []).map(f => plain(findingTitle(f))) }));
  (S.careLog || []).forEach(x => ev.push(x));
  (S.appts || []).forEach(a => ev.push({ d: a.d, k: 'visit', v: a.what, tm: a.tm }));
  ev.sort((a, b) => b.d - a.d);
  const lvCls = lv => lv === 'red' ? 'r' : (lv === 'amberToday' || lv === 'amberWeek') ? 'a' : 'g';
  const row = x => {
    if (x.k === 'check') return `<div class="li"><span class="lvl ${lvCls(x.lv)}" style="min-width:64px">${t('cl_lv_' + lvCls(x.lv))}</span><span class="tx"><b>${t('cl_check')}</b><small>${esc(x.f.length ? x.f.join('; ') : t('ds_none'))}</small></span><span class="xs muted">${esc(pdate(x.d, { day: 'numeric', month: 'short' }))}</span></div>`;
    const icn = { hosp: 'hospital', hospcall: 'phone', fam: 'users', visit: 'cal' }[x.k] || 'info';
    const lab = x.k === 'fam' ? t('cl_fam', { who: esc(x.who || t('p_partner')) }) : x.k === 'visit' ? t('cl_visit', { w: esc(x.v || t('ap_default')) }) : t('cl_' + x.k, { h: hospName() });
    return `<div class="li"><span class="icon-sq sm soft">${ic(icn, 18)}</span><span class="tx"><b>${lab}</b>${x.tm ? `<small>${esc(x.tm)}</small>` : ''}</span><span class="xs muted">${esc(pdate(x.d, { day: 'numeric', month: 'short' }))}</span></div>`;
  };
  return {
    tab: 'body', title: t('cl_title'),
    html: hdr(t('cl_title'), { sub: t('cl_sub') }) + `<div class="scr-body">
      ${ev.length ? `<section class="card">${ev.map(row).join('')}</section>` : `<section class="card"><p>${t('cl_empty')}</p></section>`}
      <button class="btn sec block mt12" data-a="go" data-v="doctor">${ic('clipboard', 18)}${t('ds_title')}</button>
      <p class="xs muted center mt16">${t('cl_foot')}</p>
    </div>`
  };
};

/* ---------------------------------------------------------------- 5. FAMILY · alerts by WhatsApp/SMS + family view */
function famContacts() {
  if (S.demo) return [{ name: plain(personaVal('partner')), rel: t('rel_husband'), phone: '' }];
  const pr = S.profile; const list = (pr.contacts || []).filter(c => c && c.phone);
  if (!list.length && pr.partnerPhone) return [{ name: pr.partnerName || t('p_partner'), rel: t('rel_husband'), phone: pr.partnerPhone }];
  return list;
}
function appBase() { try { const u = location; if (u.protocol !== 'https:' || /claudeusercontent|claude\.ai|localhost|127\.0/.test(u.hostname)) return ''; return u.origin + u.pathname; } catch (e) { return ''; } }
function famText(kind) {
  const n = motherName(); const key = { red: 'fmsg_red', amberToday: 'fmsg_today', amberWeek: 'fmsg_week', night: 'fmsg_night', meal: 'fmsg_meal' }[kind] || 'fmsg_down';
  const base = appBase(); const link = base ? '\n' + t('tf_link') + ' ' + base + '#mf=' + ({ red: 'red', amberToday: 'today', amberWeek: 'week' }[kind] || 'down') + '&n=' + encodeURIComponent(n) : '';
  return plain(t(key, { name: n })) + link;
}
A.tellFamily = kind => {
  const list = famContacts(); const text = famText(kind);
  sheet(`${sheetHead(t('tf_title'), 'users')}
    <div class="card paper flat" style="white-space:pre-wrap;font-size:15px">${esc(text)}</div>
    ${list.length ? list.map((c, i) => `<div class="li"><span class="icon-sq sm soft" style="border-radius:50%">${ic('user', 18)}</span><span class="tx"><b>${esc(c.name)}</b><small>${esc(c.rel || '')}${c.phone ? ' · ' + esc(c.phone) : ''}</small></span>
      ${S.demo ? `<button class="btn sm" data-a="tfDemo" data-v="${i}">${t('msg_wa')}</button>` : `<span class="row" style="gap:6px"><a class="btn sm" data-log="fam|${kind}|${esc(c.name)}" href="${esc(waHref(c.phone, text))}" target="_blank" rel="noopener">WhatsApp</a><a class="btn sm sec" data-log="fam|${kind}|${esc(c.name)}" href="${esc(smsHref(c.phone, text))}" target="_blank" rel="noopener">SMS</a></span>`}</div>`).join('')
      : `<p class="mt12">${t('tf_none')}</p><button class="btn block mt12" data-a="famAdd">${ic('plus', 18)}${t('fc_add')}</button>`}
    <p class="xs muted mt12">${t('tf_note')}</p>`, { label: t('tf_title') });
};
A.tfDemo = () => { closeOverlays(true); logCare('fam', { v: 'demo', who: plain(personaVal('partner')) }); addAlert({ k: 'al_fam_sent', ico: 'users', unread: false, go: ['family'] }); toast(t('fa_sent')); refresh(); };
A.alertRahul = v => A.tellFamily(v === 'red' ? 'red' : 'down');
A.rahulMood = () => A.tellFamily('down');
A.sendRahulMood = () => { S.ui.rahulMood = false; A.tellFamily('down'); };
A.compose = v => A.tellFamily(v === 'red' ? 'red' : v === 'night' ? 'night' : v === 'meal' ? 'meal' : 'down');
A.nightFeed = () => A.tellFamily('night');
const _mcr0 = SCREENS.mcResult;
SCREENS.mcResult = p => {
  const o = _mcr0(p);
  o.html = o.html.replace(/<div class="card paper flat mt12" style="padding:4px 14px"><div class="sw-row">[\s\S]*?<\/div><\/div>/, `<button class="btn sec block mt12" data-a="tellFamily" data-v="down">${ic('users', 18)}${t('tf_btn')}</button>`)
    .replace('data-a="go" data-v="familyTalk"', 'data-a="tellFamily" data-v="down"');
  return o;
};

/* Family contacts (settings, not a section) */
SCREENS.family = () => {
  const list = S.demo ? famContacts() : (S.profile.contacts || []).concat(!(S.profile.contacts || []).length && S.profile.partnerPhone ? [{ name: S.profile.partnerName || t('p_partner'), rel: t('rel_husband'), phone: S.profile.partnerPhone, legacy: true }] : []);
  return {
    tab: 'me', title: t('fc_title'),
    html: hdr(t('fc_title'), { sub: t('fc_sub') }) + `<div class="scr-body">
      <section class="card">${list.length ? list.map((c, i) => `<div class="li"><span class="icon-sq sm soft" style="border-radius:50%">${ic('user', 18)}</span><span class="tx"><b>${esc(c.name)}</b><small>${esc([c.rel, c.phone].filter(Boolean).join(' · '))}</small></span>${S.demo ? '' : `<button class="tile light" data-a="famDel" data-v="${c.legacy ? 'legacy' : i}" aria-label="${t('fc_remove')}">${ic('x', 18)}</button>`}</div>`).join('') : `<p>${t('fc_empty')}</p>`}
        ${S.demo ? '' : `<button class="btn block mt12" data-a="famAdd">${ic('plus', 18)}${t('fc_add')}</button>`}</section>
      <section class="card"><h2 class="h-m">${t('fc_when_h')}</h2>
        ${[['red', 'fmsg_red'], ['amberToday', 'fmsg_today'], ['down', 'fmsg_down']].map(([k, key]) => `<div class="li"><span class="lvl ${k === 'red' ? 'r' : k === 'down' ? 'n' : 'a'}" style="min-width:64px">${t('fc_k_' + k)}</span><span class="tx"><small>${esc(plain(t(key, { name: motherName() })))}</small></span></div>`).join('')}
        <p class="small mt12">${t('fc_how')}</p></section>
      <section class="card paper"><h2 class="h-m">${t('fc_view_h')}</h2><p class="small mt8">${t('fc_view')}</p></section>
      <button class="btn sec block mt8" data-a="tellFamily" data-v="down">${ic('send', 18)}${t('fc_send_now')}</button>
    </div>`
  };
};
SCREENS.familyTalk = SCREENS.family;
A.famAdd = () => {
  closeOverlays(true); S.fc = { name: '', rel: t('rel_husband'), phone: '' };
  sheet(`${sheetHead(t('fc_add'), 'users')}
    <label class="field"><span>${t('fc_name')}</span><input class="inp" maxlength="40" data-in="fcName" placeholder="${t('fc_name_ph')}"></label>
    <p class="small mt12"><b>${t('fc_rel')}</b></p><div class="row mt8" style="flex-wrap:wrap;gap:6px">${['rel_husband', 'rel_mother', 'rel_mil', 'rel_sister', 'rel_other'].map(k => `<button class="chip" data-a="fcRel" data-v="${k}">${t(k)}</button>`).join('')}</div>
    <label class="field mt12"><span>${t('pf_phone')}</span><input class="inp" type="tel" inputmode="tel" maxlength="16" data-in="fcPhone" placeholder="98xxxxxxxx"></label>
    <button class="btn block lg mt16" data-a="famSave">${t('save')}</button>`, { label: t('fc_add') });
};
IN.fcName = v => { S.fc.name = v; }; IN.fcPhone = v => { S.fc.phone = v; };
A.fcRel = (v, el) => { S.fc.rel = t(v); $$('[data-a="fcRel"]').forEach(b => b.setAttribute('aria-pressed', b === el)); };
A.famSave = () => {
  const c = S.fc || {}; const digits = String(c.phone || '').replace(/\D/g, '');
  if (!c.name || digits.length < 10) { toast(t('fc_need'), 'info'); return; }
  S.profile.contacts = (S.profile.contacts || []).concat([{ name: c.name.trim(), rel: c.rel, phone: c.phone.trim() }]); S.privacy.family = true; S.fc = null;
  closeOverlays(true); toast(t('fc_saved'), 'check'); refresh(); save(true);
};
A.famDel = v => { if (v === 'legacy') { S.profile.partnerPhone = ''; } else S.profile.contacts.splice(+v, 1); refresh(); save(true); };

/* Home: no Family tile; a gentle "tell family" card when things look hard */
const _home0 = SCREENS.home;
SCREENS.home = p => {
  if (S.role === 'family') return SCREENS.famHome();
  const o = _home0(p);
  o.html = o.html.replace(/<button class="li" data-a="go" data-v="family">[\s\S]*?<\/button>/, '');
  try {
    const sc = computeScore(S); const low = last7(S).filter(m => m.mood === 'low' || m.mood === 'verylow' || m.mood === 'over').length >= 4;
    if (!S.selfHarm && ((sc.ready && sc.total < 50) || low) && !S.ui.tfHide) {
      const card = `<section class="card paper rise"><div class="row top"><span class="icon-sq soft">${ic('users')}</span><div class="grow"><b class="h-s">${t('tf_home_h')}</b><p class="small mt4">${t('tf_home')}</p><div class="btn-row mt12"><button class="btn sm" data-a="tellFamily" data-v="down">${ic('send', 16)}${t('tf_btn')}</button><button class="btn sm ghost" data-a="tfHide">${t('tf_later')}</button></div></div></div></section>`;
      const at = `<section class="card rise d2"><div class="row" style="align-items:baseline"><h2 class="h-m grow">${t('due_h')}</h2>`;
      o.html = o.html.includes(at) ? o.html.replace(at, card + at) : o.html.replace('<div class="scr-body">', '<div class="scr-body">' + card);
    }
  } catch (e) { /* the home screen still shows */ }
  return o;
};
A.tfHide = () => { S.ui.tfHide = true; refresh(); };

/* First screen: mother or family member */
SCREENS.splash = () => ({
  title: t('app_name'),
  html: `<div class="splash">
    <div style="padding:calc(var(--top) + 8px) 20px 0;display:flex;justify-content:flex-end">${langChip()}</div>
    <div class="art"><div class="rise">${logoMark(132)}</div></div>
    <div class="copy">
      <h1 class="rise d1">${t('app_name')}</h1>
      <p class="tag rise d2">${t('tagline')}</p>
      <p class="small mt24 rise d2" style="font-weight:600">${t('role_q')}</p>
      <button class="btn block lg mt12 rise d3" data-a="obStart">${t('role_mother')}</button>
      <button class="btn sec block lg mt8 rise d3" data-a="famStart">${t('role_family')}</button>
      <button class="btn ghost block mt8" data-a="demo">${t('sp_demo')}</button>
    </div></div>`
});
A.famStart = () => { S.role = 'family'; go('famSetup'); };

/* ---------- The family view (same app, different interface) ---------- */
function famFromLink() {
  try {
    const h = location.hash || ''; if (!/^#mf=/.test(h)) return;
    const q = new URLSearchParams(h.slice(1)); const k = q.get('mf'); const n = (q.get('n') || '').slice(0, 40);
    if (S.onboarded && S.role !== 'family') return; // her own phone: ignore
    S.role = 'family'; S.onboarded = true; S.consent = true; S.fam = S.fam || { me: '', her: '', rel: '', phone: '', alerts: [] };
    if (n && !S.fam.her) S.fam.her = n;
    if (['red', 'today', 'week', 'down'].includes(k)) S.fam.alerts.unshift({ k, ts: Date.now() });
    S.fam.alerts = S.fam.alerts.slice(0, 30);
    history.replaceState(null, '', location.pathname + location.search);
    save(true);
  } catch (e) { /* a broken link just opens the app */ }
}
SCREENS.famSetup = () => {
  const f = S.fam || {};
  return {
    title: t('fs_title'),
    html: hdr(t('fs_title'), { sub: t('fs_sub') }) + `<div class="scr-body">
      <section class="card"><label class="field"><span>${t('fs_her')}</span><input class="inp" maxlength="40" data-in="fsHer" value="${esc(f.her || '')}" placeholder="${t('fs_her_ph')}"></label>
        <label class="field mt12"><span>${t('fs_me')}</span><input class="inp" maxlength="40" data-in="fsMe" value="${esc(f.me || '')}"></label>
        <p class="small mt12"><b>${t('fs_rel')}</b></p><div class="row mt8" style="flex-wrap:wrap;gap:6px">${['rel_husband', 'rel_mother', 'rel_mil', 'rel_sister', 'rel_other'].map(k => `<button class="chip" data-a="fsRel" data-v="${k}" aria-pressed="${f.rel === k}">${t(k)}</button>`).join('')}</div>
        <label class="field mt12"><span>${t('fs_phone')}</span><input class="inp" type="tel" inputmode="tel" maxlength="16" data-in="fsPhone" value="${esc(f.phone || '')}" placeholder="98xxxxxxxx"></label></section>
      <section class="card paper"><p class="small">${t('fs_note')}</p></section>
      <button class="btn block lg mt12" data-a="fsDone">${t('fs_go')}</button>
      <button class="btn ghost block mt8" data-a="fsBack">${t('fs_back')}</button>
    </div>`
  };
};
IN.fsHer = v => { S.fam.her = v; }; IN.fsMe = v => { S.fam.me = v; }; IN.fsPhone = v => { S.fam.phone = v; };
A.fsRel = (v, el) => { S.fam.rel = v; $$('[data-a="fsRel"]').forEach(b => b.setAttribute('aria-pressed', b === el)); };
A.fsDone = () => { if (!String(S.fam.her || '').trim()) { toast(t('fs_need'), 'info'); return; } S.role = 'family'; S.onboarded = true; S.consent = true; R.stack = [{ name: 'home', p: {} }]; render('fade'); save(true); };
A.fsBack = () => { S.role = ''; R.stack = [{ name: 'splash', p: {} }]; render('fade'); };
SCREENS.famHome = () => {
  const f = S.fam || { alerts: [] }; const her = esc(f.her || t('fh_her')); const last = (f.alerts || [])[0];
  const steps = k => ({ red: ['fh_red1', 'fh_red2', 'fh_red3'], today: ['fh_am1', 'fh_am2', 'fh_am3'], week: ['fh_am1', 'fh_am2', 'fh_am3'], down: ['fh_dn1', 'fh_dn2', 'fh_dn3', 'fh_dn4'] })[k] || [];
  const cls = k => k === 'red' ? 'red' : k === 'down' ? 'paper' : 'amber';
  const when = a => { const m = Math.round((Date.now() - a.ts) / 60000); return m < 60 ? t('time_min', { n: Math.max(1, m) }) : m < 1440 ? t('fh_hours', { n: Math.round(m / 60) }) : t('fh_days', { n: Math.round(m / 1440) }); };
  return {
    title: t('fh_title'),
    html: `<header class="hdr"><div class="row" style="gap:10px;align-items:center">${logoMark(34)}<div class="grow"><b class="h-s">${t('fh_title')}</b><p class="xs muted">${t('fh_for', { her })}</p></div>${langChip()}</div></header><div class="scr-body">
      ${last ? `<section class="card ${cls(last.k)}" style="${last.k === 'red' ? 'background:#FCEBEC;border:2px solid #C5505B' : last.k === 'down' ? '' : 'background:#FFF4E0;border:2px solid #D9A441'}">
        <p class="eyebrow">${t('fh_latest')} · ${when(last)}</p><b class="h-m">${t('fh_k_' + last.k, { her })}</b>
        <ol class="small mt8" style="padding-left:18px">${steps(last.k).map(s => `<li style="margin:4px 0">${t(s, { her })}</li>`).join('')}</ol>
        <div class="btn-row mt12" style="flex-wrap:wrap">${f.phone ? `<a class="btn sm" href="${telHref(f.phone)}" target="_blank" rel="noopener">${ic('phone', 16)}${t('fh_call_her', { her })}</a>` : ''}${last.k === 'red' ? `<button class="btn sm red" data-a="call" data-v="108">${ic('phone', 16)}108</button>` : ''}${last.k === 'down' ? `<button class="btn sm sec" data-a="call" data-v="tm">${ic('heart', 16)}14416</button>` : ''}</div></section>`
        : `<section class="card"><b class="h-s">${t('fh_none_h')}</b><p class="small mt4">${t('fh_none', { her })}</p></section>`}
      <section class="card"><h2 class="h-m">${t('fh_help_h')}</h2>${['fh_h1', 'fh_h2', 'fh_h3', 'fh_h4', 'fh_h5', 'fh_h6'].map(k => `<div class="tip"><span class="icon-sq soft sm">${ic('check', 16, 3)}</span><span>${t(k, { her })}</span></div>`).join('')}</section>
      <section class="card"><h2 class="h-m">${t('fh_signs_h')}</h2><p class="small mt8">${t('fh_signs', { her })}</p></section>
      <section class="card"><h2 class="h-m">${t('fh_num_h')}</h2><div class="stack8 mt12">
        <button class="li" data-a="call" data-v="108"><span class="icon-sq sm">${ic('phone', 18)}</span><span class="tx"><b>108</b><small>${t('num_108')}</small></span></button>
        <button class="li" data-a="call" data-v="112"><span class="icon-sq sm">${ic('phone', 18)}</span><span class="tx"><b>112</b><small>${t('num_112')}</small></span></button>
        <button class="li" data-a="call" data-v="tm"><span class="icon-sq sm">${ic('heart', 18)}</span><span class="tx"><b>14416</b><small>${t('num_tm')}</small></span></button></div></section>
      ${(f.alerts || []).length > 1 ? `<section class="card"><h2 class="h-m">${t('fh_hist')}</h2>${f.alerts.slice(1, 10).map(a => `<div class="li"><span class="lvl ${a.k === 'red' ? 'r' : a.k === 'down' ? 'n' : 'a'}" style="min-width:64px">${t('fc_k_' + (a.k === 'today' || a.k === 'week' ? 'amberToday' : a.k))}</span><span class="tx"><small>${when(a)}</small></span></div>`).join('')}</section>` : ''}
      <p class="small center mt16">${ic('lock', 14)} ${t('fh_private', { her })}</p>
      <div class="btn-row mt12" style="justify-content:center"><button class="btn sm ghost" data-a="go" data-v="famSetup">${t('fh_edit')}</button><button class="btn sm ghost" data-a="famLeave">${t('fh_leave')}</button></div>
    </div>`
  };
};
A.famLeave = () => { S.role = ''; S.onboarded = false; S.fam = { me: '', her: '', rel: '', phone: '', alerts: [] }; save(true); R.stack = [{ name: 'splash', p: {} }]; render('fade'); };

/* Demo: Priya's tracker baseline, Rebuild day and a care record */
const _fresh0 = freshState;
freshState = () => {
  const s = _fresh0();
  s.trk.base = 74; s.profile.bf = true;
  s.nut.meals = { cer: true, pul: true, veg: false, fru: false, mil: true, nut: false, oil: false }; s.nut.goal = 9;
  s.rb = { cleared: false, work: 0, days: 5, commute: 0, chores: 3, baby: 7, sleep: 6, ever: true, log: [{ d: -1, k: 'pf', min: 5 }, { d: -1, k: 'walk', min: 15 }, { d: -2, k: 'pf', min: 5 }, { d: -3, k: 'walk', min: 10 }, { d: 0, k: 'pf', min: 5 }] };
  s.careLog = [{ d: -14, k: 'hosp', v: 'amberWeek', tm: '10:20' }, { d: -14, k: 'fam', v: 'amberWeek', who: 'Rahul', tm: '10:22' }];
  s.role = 'mother'; s.fam = { me: '', her: '', rel: '', phone: '', alerts: [] };
  return s;
};
/* A family member already has the app open and taps a new alert link */
window.addEventListener('hashchange', () => { if (!/^#mf=/.test(location.hash)) return; famFromLink(); if (S.role === 'family') { closeOverlays(true); R.stack = [{ name: 'home', p: {} }]; render('fade'); } });
/* Read-only hooks for our automated tests (no data leaves the phone) */
window.__mfTest = { get S() { return S; }, computeScore: s => computeScore(s || S), nutritionShare: s => nutritionShare(s || S), rbFree, rbPlan, rbWeekProjection, metricNow, save, render: () => render('fade'), get R() { return R; } };
/* The rules export and the in-app rules page follow version 2 */
RULES.version = '0.2 (10 Dec 2026, draft for doctor review)';
Object.assign(RULES.recoveryScore, {
  body: 'Weekly body check 20 points (worst open finding: Green 100%, Amber this week 65%, Amber today 45%, Red 15%) + readings 15 points (resting pulse, blood oxygen, blood pressure). With no readings the body check counts for all 35',
  rest: 'Sleep (tracker, hand entry or check-ins) against first-time mothers at the same week after birth: week 1 4.4 h, weeks 2-7 6.7 h, weeks 8-13 7.3 h, later 7.5 h (SLEEP 2025; eBioMedicine 2025). At or above 100%, within 1 h 80%, within 2 h 60%, lower 40%, under 3 h 25%',
  nutrition: '70% days with 5+ of the 7 ICMR-NIN food groups ticked, 30% days with the water goal (9 glasses) met, last 7 days',
  movement: 'Before doctor clearance: 60% days with pelvic floor exercises + 40% days with an easy walk. After clearance: 25% pelvic floor days + 60% active minutes against 120 min/week (first 12 weeks, CSEP) or 150 min/week (WHO 2020) + 15% strength days against 2'
});
RULES.readings = {
  restingPulse: 'Compared with her own pre-pregnancy level: expected about 3.3 bpm lower, lowest at week 7, back by about 26 weeks (eBioMedicine 2025). 100+ for 3 days: Amber today',
  oxygen: '95%+ normal, 94% a little low, below 94% needs a check, 90% or less urgent',
  bloodPressure: 'Under 130/80 normal, 130-139/80-89 a little high, 140/90+ Amber today, 160/110+ Red (ACOG)',
  steps: 'Shown, not scored', hrv: 'Shown, not scored'
};
RULES.nourish = { energy: '2130 kcal + 600 (breastfeeding, 0-6 months) or + 520 (7-12 months)', protein: '45.7 g + 16.9 g or + 13.2 g', split: 'carbohydrate 50-55%, protein 10-15%, fat 20-30%; cereals 45% or less', groups: 'My Plate for the Day (2000 kcal) scaled to her energy', water: '9 glasses of 250 ml (EFSA: 2.7 L total water a day when breastfeeding)', sources: 'ICMR-NIN 2020 and 2024; EFSA 2010' };
RULES.rebuild = { time: 'Free time = 24 h - sleep - work and travel (work days) - chores - baby care - 1.5 h', cap: 'Daily exercise cap: 20 min (before clearance), 40 min (cleared, first 12 weeks), 45 min (after 12 weeks)', order: 'Pelvic floor (no extra time) > strength on 2-3 days, days off first > stretching > walking with the rest', sources: 'WHO 2020; CSEP postpartum guideline; ACOG CO 804; NICE NG210' };
RULES.family = { messages: 'Red, Amber today, Amber this week, low mood, night feed, meal: one short sentence each, no scores or answers', sending: 'Opened in WhatsApp or SMS for the mother to send; nothing is sent automatically' };
const _rulesDoc0 = SCREENS.rulesDoc;
SCREENS.rulesDoc = () => {
  const o = _rulesDoc0(); const R2 = RULES; const list = arr => `<ul class="rl">${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  o.html = o.html.replace('<button class="btn block lg mt16" data-a="rulesDl">', `<section class="card"><h2 class="h-m">${t('rd_readings')}</h2>${list(Object.values(R2.readings))}</section>
    <section class="card"><h2 class="h-m">${t('nr_title')}</h2>${list(Object.values(R2.nourish))}</section>
    <section class="card"><h2 class="h-m">${t('rb_title')}</h2>${list(Object.values(R2.rebuild))}</section>
    <section class="card"><h2 class="h-m">${t('mod_family')}</h2>${list(Object.values(R2.family))}</section>
    <button class="btn block lg mt16" data-a="rulesDl">`);
  return o;
};
