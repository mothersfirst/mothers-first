/* =====================================================================
   NEW AND REAL SCREENS · Me, Profile, Reminders, Care plan, ASHA visit,
   Schemes, Back to work, Plans, Partners, Rules, Why Mothers First,
   Talk to someone, Family Mode, Doctor summary, hospital and doctor visits
   ===================================================================== */
const pdate = (off, o) => fmtDate(dayDate(off), o || { day: 'numeric', month: 'long', year: 'numeric' });
const birthOff = () => S.profile.deliveryOff;
const checkMark = on => `<span class="ck-box ${on ? 'on' : ''}" aria-hidden="true">${on ? ic('check', 16, 3.2) : ''}</span>`;
const srcTag = n => `<sup class="src">[${n}]</sup>`;
const RTL = (o, k) => o && o[k];

/* ---------- Me ---------- */
SCREENS.me = () => {
  const sc = computeScore(S); const pr = S.profile; const w = weekNow();
  const stor = S.demo ? t('me_store_demo') : P.where === 'account' ? t('me_store_acc') : t('me_store_dev');
  const row = (go, icn, h, sub, extra) => `<button class="li" data-a="go" data-v="${go}"><span class="icon-sq">${ic(icn)}</span><span class="tx"><b>${h}</b>${sub ? `<small>${sub}</small>` : ''}</span>${extra || ''}${ic('chevR', 18)}</button>`;
  const notSet = v => v ? esc(v) : `<span class="muted">${t('me_not_set')}</span>`;
  return {
    tab: 'me', title: t('me_title'),
    html: tabHdr(t('me_title'), '', `${speakTile()}<button class="pill-help" data-a="go" data-v="needHelp">${ic('phone', 18, 2.4)}<span>${t('help_now')}</span></button>`) + `<div class="scr-body">
      ${demoBar()}
      <section class="card rise"><div class="row"><span class="icon-sq solid" style="width:60px;height:60px;border-radius:50%;font:400 30px/1 var(--serif)">${esc(plain(t('p_name')).charAt(0))}</span><div class="grow"><h2 class="h-l">${t('p_name')}</h2><p class="muted">${t('me_week', { n: w })} · ${t('me_day', { n: dayNow() })}</p></div></div>
        <div class="divider"></div>
        <dl class="kv" style="display:grid;grid-template-columns:auto 1fr;gap:8px 14px;margin:0;font-size:15px">
          <dt class="muted">${t('me_baby')}</dt><dd style="margin:0;font-weight:600">${t('me_baby_v', { baby: S.demo ? t('p_baby') : (pr.babyName ? esc(pr.babyName) : t('me_baby_fb')), date: pdate(birthOff(), { day: 'numeric', month: 'long' }) })}</dd>
          <dt class="muted">${t('me_delivery')}</dt><dd style="margin:0;font-weight:600">${isCS() ? t('ob2_cs') : t('ob2_normal')}${pr.firstBaby ? ' · ' + t('me_first') : ''}</dd>
          <dt class="muted">${t('me_diet')}</dt><dd style="margin:0;font-weight:600">${t('diet_' + pr.diet)}</dd>
          <dt class="muted">${t('me_hospital')}</dt><dd style="margin:0;font-weight:600">${S.demo ? t('p_hospital') : notSet(pr.hospital)}</dd>
          <dt class="muted">${t('me_doctor')}</dt><dd style="margin:0;font-weight:600">${S.demo ? t('p_doctor') : notSet(pr.doctor)}</dd>
          <dt class="muted">${t('pf_partner')}</dt><dd style="margin:0;font-weight:600">${S.demo ? t('p_partner') : notSet(pr.partnerName)}</dd></dl>
        ${S.demo ? '' : `<button class="btn sec block mt16" data-a="go" data-v="profile">${ic('edit', 18)}${t('pf_edit')}</button>`}</section>
      <button class="card card-btn" data-a="go" data-v="score" style="background:var(--blush)"><div class="row">${sc.hidden || !sc.ready ? gauge(0, 64, { hidden: true }) : gauge(sc.total, 64)}<div class="grow"><b class="h-s">${t('me_score')}</b><p class="small muted">${sc.hidden ? t('paused_title') : !sc.ready ? t('st_short') : t('band_' + sc.band)}</p></div>${ic('chevR', 20)}</div></button>
      <section class="card"><h2 class="h-m">${t('me_lang')}</h2><div class="mt12">${seg([['en', 'English'], ['hi', 'हिन्दी']], S.lang, 'lang', t('me_lang'))}</div>
        ${sw(S.ui.voice, 'voiceT', t('voice_t'), t('voice_t_sub'))}</section>
      <section class="card paper"><h2 class="h-m" style="margin-bottom:4px">${t('me_care')}</h2>
        ${row('careplan', 'cal', t('cp_title'), t('cp_sub'))}
        ${row('reminders', 'bell', t('rm_title'), t('rm_sub'), dueList().length ? `<span class="badge">${dueList().length}</span>` : '')}
        ${row('doctor', 'clipboard', t('bd_doctor'), t('me_doc_sub'))}
        ${row('family', 'users', t('me_family'), S.privacy.family ? t('me_fam_on') : t('me_fam_off'))}
        ${row('schemes', 'leaf', t('sch_title'), t('sch_sub'))}
        ${row('work', 'briefcase', t('wk_title'), pr.working ? t('wk_sub_on') : t('wk_sub_off'))}
        ${row('asha', 'shield', t('as_title'), t('as_sub'))}
        ${row('plans', 'sparkle', t('pl_title'), t('pl_cur', { p: t('pl_' + (pr.plan || 'free')) }))}
      </section>
      <section class="card"><h2 class="h-m">${t('me_privacy')}</h2>
        ${sw(S.privacy.family, 'privFam', t('ob4_t_fam'), S.privacy.family ? t('me_fam_on') : t('me_fam_off'))}
        ${sw(S.privacy.shareScore, 'privScore', t('me_t_score'), t('me_score_sub'))}
        <p class="xs muted mt8">${ic('shield', 14)} ${t('ob4_r1')} · ${t('me_min_data')}</p></section>
      <section class="card paper"><h2 class="h-m" style="margin-bottom:4px">${t('me_data')}</h2>
        <div class="note" style="margin-top:6px"><span class="icon-sq sm">${ic(P.where === 'account' && !S.demo ? 'lock' : 'phone', 18)}</span><div><b>${stor}</b><p class="small">${S.demo ? t('me_store_demo_sub') : t('me_store_sub')}</p></div></div>
        <button class="li" data-a="dl"><span class="icon-sq">${ic('download')}</span><span class="tx"><b>${t('me_download')}</b><small>${t('me_download_sub')}</small></span>${ic('chevR', 18)}</button>
        <button class="li" data-a="del"><span class="icon-sq r">${ic('trash')}</span><span class="tx"><b>${t('me_delete')}</b><small>${t('me_delete_sub')}</small></span>${ic('chevR', 18)}</button></section>
      <section class="card paper">
        ${row('about', 'book', t('me_why'), t('ab_sub'))}
        ${row('rulesDoc', 'clipboard', t('rd_title'), t('rd_sub'))}
        ${row('partners', 'hospital', t('pt_title'), t('pt_sub'))}
        <button class="li qt-row" data-a="openQT"><span class="icon-sq">${ic('play')}</span><span class="tx"><b>${t('qt_title')}</b><small>${t('me_qt_sub')}</small></span>${ic('chevR', 18)}</button>
      </section>
      <p class="xs muted center mt20">${t('me_version')}</p>
      <p class="xs muted center mt4">${t('me_presenter')}</p>
    </div>`
  };
};
Object.assign(A, {
  voiceT: () => { S.ui.voice = !S.ui.voice; refresh(); toast(S.ui.voice ? t('voice_on') : t('voice_off'), 'sound'); },
  dl: () => {
    const snap = S.demo ? JSON.parse(JSON.stringify(S)) : snapshot();
    const out = { app: 'Mothers First', exported: new Date().toISOString(), note: t('dl_note'), data: snap };
    saveFile('mothers-first-my-data-' + isoDay(TODAY) + '.json', JSON.stringify(out, null, 2));
  },
  del: () => dialog(`<div class="center"><span class="icon-sq r" style="margin:0 auto">${ic('trash')}</span><h2 class="h-m mt12">${t('me_delete_h')}</h2><p class="mt8">${S.demo ? t('me_delete_demo') : t('me_delete_body')}</p></div>
    <div class="stack8 mt20"><button class="btn block" data-a="closeSheet" data-autofocus>${t('cancel')}</button>${S.demo ? '' : `<button class="btn red block" data-a="delNow">${t('me_delete_btn')}</button>`}</div>`, { label: t('me_delete_h') }),
  delNow: async () => {
    closeOverlays(true); await wipeAll();
    const lang = S.lang; S = realState(); S.lang = lang; R.stack = [{ name: 'splash', p: {} }]; render('fade'); renderPanel(); toast(t('me_deleted'), 'trash');
  }
});

/* ---------- Profile ---------- */
SCREENS.profile = () => {
  const pr = S.profile; const cs = pr.contacts || [];
  const inp = (k, lab, val, type, extra) => `<label class="field mt16"><span>${lab}</span><input class="inp" type="${type || 'text'}" data-in="pf" data-k="${k}" value="${esc(val || '')}" ${extra || ''}></label>`;
  return {
    title: t('pf_title'),
    html: hdr(t('pf_title'), { sub: t('pf_sub') }) + `<div class="scr-body">
      <section class="card"><h2 class="h-m">${t('pf_you')}</h2>
        ${inp('name', t('ob2_name'), pr.name, 'text', 'maxlength="30" autocomplete="given-name"')}
        <label class="field mt16"><span>${t('ob2_date')}</span><input class="inp" type="date" data-in="pfDate" value="${isoDay(dayDate(pr.deliveryOff))}" max="${isoDay(TODAY)}" min="${isoDay(dayDate(-364))}"></label>
        <div class="field mt16"><span>${t('ob2_type')}</span>${seg([['normal', t('ob2_normal')], ['cs', t('ob2_cs')]], pr.delivery, 'pfType', t('ob2_type'))}</div>
        <div class="field mt16"><span>${t('ob2_first')}</span>${seg([['yes', t('yes')], ['no', t('no')]], pr.firstBaby ? 'yes' : 'no', 'pfFirst', t('ob2_first'))}</div>
        ${inp('babyName', t('ob2_baby'), pr.babyName, 'text', 'maxlength="24" autocomplete="off"')}
        <div class="field mt16"><span>${t('ob3_diet')}</span><div class="chips">${['veg', 'egg', 'nonveg', 'jain'].map(d => `<button class="chip" data-a="pfDiet" data-v="${d}" aria-pressed="${pr.diet === d}">${pr.diet === d ? ic('check', 16, 3) : ''}${t('diet_' + d)}</button>`).join('')}</div></div></section>
      <section class="card"><h2 class="h-m">${t('pf_people')}</h2><p class="small muted">${t('pf_people_sub')}</p>
        ${inp('partnerName', t('pf_name_of', { who: t('pf_partner') }), pr.partnerName, 'text', 'maxlength="30" autocomplete="off"')}
        ${inp('partnerPhone', t('pf_phone'), pr.partnerPhone, 'tel', 'inputmode="tel" maxlength="16" placeholder="98xxxxxxxx"')}
        ${[0, 1].map(i => `<div class="row mt16" style="gap:8px;align-items:flex-end"><label class="field grow"><span>${t('pf_contact', { n: i + 1 })}</span><input class="inp" type="text" maxlength="30" data-in="pfC" data-i="${i}" data-k="name" value="${esc((cs[i] || {}).name || '')}" placeholder="${t('pf_contact_ph')}"></label>
          <label class="field" style="width:44%"><span>${t('pf_phone')}</span><input class="inp" type="tel" inputmode="tel" maxlength="16" data-in="pfC" data-i="${i}" data-k="phone" value="${esc((cs[i] || {}).phone || '')}"></label></div>`).join('')}</section>
      <section class="card"><h2 class="h-m">${t('pf_care')}</h2>
        ${inp('hospital', t('pf_name_of', { who: t('pf_hospital') }), pr.hospital, 'text', 'maxlength="60" autocomplete="off"')}
        ${inp('hospitalPhone', t('pf_phone'), pr.hospitalPhone, 'tel', 'inputmode="tel" maxlength="16"')}
        ${inp('doctor', t('pf_name_of', { who: t('pf_doctor') }), pr.doctor, 'text', 'maxlength="40" autocomplete="off"')}</section>
      <section class="card"><h2 class="h-m">${t('wk_title')}</h2>
        <div class="field mt12"><span>${t('ob3_work')}</span>${seg([['yes', t('yes')], ['no', t('no')]], pr.working ? 'yes' : 'no', 'pfWork', t('ob3_work'))}</div>
        ${pr.working ? `<label class="field mt16"><span>${t('wk_date')}</span><input class="inp" type="date" data-in="pfReturn" value="${pr.returnOff != null ? isoDay(dayDate(pr.returnOff)) : ''}" min="${isoDay(dayDate(-200))}"></label>` : ''}</section>
      <div class="sticky-foot"><button class="btn block lg" data-a="pfDone">${t('save')}</button></div>
      <p class="xs muted center">${t('pf_foot')}</p>
    </div>`
  };
};
IN.pf = (v, el) => { if (S.demo) return; S.profile[el.dataset.k] = v.trim(); save(); };
IN.pfC = (v, el) => { if (S.demo) return; const i = +el.dataset.i; const cs = S.profile.contacts || (S.profile.contacts = []); cs[i] = Object.assign({ name: '', phone: '' }, cs[i] || {}); cs[i][el.dataset.k] = v.trim(); S.profile.contacts = cs.filter(c => c && (c.name || c.phone)); save(); };
IN.pfDate = v => { if (!v) return; const p = v.split('-'); const d = new Date(+p[0], +p[1] - 1, +p[2]); const off = Math.round((d - TODAY) / 864e5); if (off <= 0 && off >= -364) { S.profile.deliveryOff = off; save(); } };
IN.pfReturn = v => { if (!v) { S.profile.returnOff = null; save(); return; } const p = v.split('-'); const d = new Date(+p[0], +p[1] - 1, +p[2]); S.profile.returnOff = Math.round((d - TODAY) / 864e5); save(); };
Object.assign(A, {
  pfType: v => { S.profile.delivery = v; refresh(); },
  pfFirst: v => { S.profile.firstBaby = v === 'yes'; refresh(); },
  pfDiet: v => { S.profile.diet = v; refresh(); },
  pfWork: v => { S.profile.working = v === 'yes'; refresh(); },
  pfDone: () => { save(true); toast(t('saved')); back(); }
});

/* ---------- Reminders ---------- */
function reminderEvents() {
  const day = dayNow(); const left = Math.max(1, 365 - day); const ev = []; const r = S.remOn;
  if (r.mood) ev.push({ id: 'mood-daily', title: t('ev_mood'), desc: t('ev_mood_d'), start: at(todayMood(S) ? 1 : 0, 20, 0), rrule: 'FREQ=DAILY;COUNT=' + left });
  if (r.mc) { const lc = S.moodChecks[S.moodChecks.length - 1]; const first = Math.max(lc ? lc.d + 14 : 14 - day, 0); ev.push({ id: 'mood-check', title: t('ev_mc'), desc: t('ev_mc_d'), start: at(first, 10, 0), rrule: 'FREQ=WEEKLY;INTERVAL=2;COUNT=' + Math.ceil(left / 14) }); }
  if (r.body) ev.push({ id: 'body-check', title: t('ev_body'), desc: t('ev_body_d'), start: at(S.cur ? 7 : 0, 10, 30), rrule: 'FREQ=WEEKLY;COUNT=' + Math.ceil(left / 7) });
  if (r.asha) ASHA_DAYS.filter(n => n >= day).forEach(n => ev.push({ id: 'asha-' + n, title: t('ev_asha', { n }), desc: t('ev_asha_d'), start: at(n - day, 10, 0), mins: 30 }));
  S.appts.filter(a => a.d >= 0).forEach((a, i) => { const p = (a.tm || '10:00').split(':'); ev.push({ id: 'appt-' + i + '-' + a.d, title: a.what || t('ap_default'), desc: t('ev_appt_d'), start: at(a.d, +p[0], +p[1]), mins: 45 }); });
  return ev;
}
SCREENS.reminders = () => {
  const r = S.remOn; const due = dueList();
  const ev = reminderEvents();
  const item = (k, h, sub) => sw(r[k], 'remT', h, sub, k);
  return {
    title: t('rm_title'),
    html: hdr(t('rm_title'), { sub: t('rm_sub'), right: speakTile() }) + `<div class="scr-body">
      ${due.length ? `<section class="card"><h2 class="h-m">${t('due_h')}</h2>${due.map(x => `<button class="li" data-a="${x.act}" data-v="${x.v || ''}"><span class="icon-sq sm">${ic(x.ico, 18)}</span><span class="tx"><b>${t(x.k, x.v2)}</b></span>${ic('chevR', 18)}</button>`).join('')}</section>`
        : `<section class="card center"><span class="icon-sq soft" style="margin:0 auto">${ic('check')}</span><p class="h-s mt8">${t('due_none')}</p></section>`}
      <section class="card"><h2 class="h-m">${t('rm_which')}</h2>
        ${item('mood', t('rm_mood'), t('rm_mood_sub'))}${item('mc', t('rm_mc'), t('rm_mc_sub'))}${item('body', t('rm_body'), t('rm_body_sub'))}${item('asha', t('rm_asha'), t('rm_asha_sub'))}</section>
      <section class="card deep"><h2 class="h-m" style="color:#fff">${t('rm_cal_h')}</h2><p class="small mt8" style="color:#F3D9D6">${t('rm_cal_sub')}</p>
        <button class="btn white block mt16" data-a="icsAll" ${ev.length ? '' : 'disabled'}>${ic('cal', 18)}${t('rm_cal_btn', { n: ev.length })}</button></section>
      <section class="card"><h2 class="h-m">${t('rm_google')}</h2><p class="small muted">${t('rm_google_sub')}</p>
        ${ev.filter(e => e.rrule).map(e => `<a class="li" href="${esc(gcalHref(e))}" target="_blank" rel="noopener"><span class="icon-sq sm">${ic('cal', 18)}</span><span class="tx"><b>${esc(plain(e.title))}</b><small>${fmtDate(e.start, { weekday: 'short', day: 'numeric', month: 'short' })} · ${fmtTime(e.start)}</small></span>${ic('chevR', 18)}</a>`).join('') || `<p class="small mt8">${t('rm_none_on')}</p>`}</section>
      <p class="xs muted center mt12">${t('rm_foot')}</p>
    </div>`
  };
};
Object.assign(A, {
  remT: v => { S.remOn[v] = !S.remOn[v]; refresh(); },
  icsAll: () => { const ev = reminderEvents(); if (ev.length) saveFile('mothers-first-reminders.ics', icsFile(ev)); }
});

/* ---------- My care plan: check-ups, ASHA visits, appointments ---------- */
const CHECKUPS = [['c1', 42], ['c2', 42], ['c3', 42], ['c12', 84]];
SCREENS.careplan = () => {
  const day = dayNow(); const ck = S.checkups;
  const ashaState = n => S.ashaVisits[n] ? 'done' : (day > n + 2 ? 'missed' : Math.abs(day - n) <= 1 ? 'due' : day < n ? 'soon' : 'due');
  return {
    title: t('cp_title'),
    html: hdr(t('cp_title'), { sub: t('cp_sub'), right: speakTile() }) + `<div class="scr-body">
      <section class="card"><h2 class="h-m">${t('cp_check_h')}</h2><p class="small muted">${t('cp_check_sub')} ${srcTag(4)}${srcTag(6)}</p>
        ${CHECKUPS.map(([k, by]) => `<button class="li" data-a="ckT" data-v="${k}" aria-pressed="${!!ck[k]}">${checkMark(ck[k])}<span class="tx"><b>${t('cp_' + k)}</b><small>${ck[k] ? t('cp_done') : t('cp_by', { date: pdate(birthOff() + by, { day: 'numeric', month: 'short' }) })}</small></span></button>`).join('')}
        <p class="xs muted mt8">${t('cp_suman')}</p></section>
      <section class="card"><h2 class="h-m">${t('cp_asha_h')}</h2><p class="small muted">${t('cp_asha_sub')} ${srcTag(13)}</p>
        ${ASHA_DAYS.map(n => { const st = ashaState(n); const v = S.ashaVisits[n];
          return `<button class="li" data-a="go" data-v="asha" data-p='{"n":${n}}'>${checkMark(st === 'done')}<span class="tx"><b>${t('cp_asha_day', { n })} · ${pdate(birthOff() + n, { day: 'numeric', month: 'short' })}</b><small>${st === 'done' ? t('cp_asha_done', { by: v.by ? esc(v.by) : t('cp_asha_hw') }) : t('cp_asha_' + st)}</small></span>${st === 'due' ? `<span class="badge">${t('bd_due_chip')}</span>` : ''}${ic('chevR', 18)}</button>`; }).join('')}</section>
      <section class="card"><div class="row" style="align-items:baseline"><h2 class="h-m grow">${t('ap_h')}</h2></div>
        ${S.appts.length ? S.appts.slice().sort((a, b) => a.d - b.d).map(a => { const i = S.appts.indexOf(a); const p = (a.tm || '10:00').split(':'); const ev = { id: 'appt-' + i, title: a.what || t('ap_default'), desc: t('ev_appt_d'), start: at(a.d, +p[0], +p[1]), mins: 45 };
          return `<div class="li"><span class="icon-sq sm ${a.d < 0 ? 'soft' : ''}">${ic('cal', 18)}</span><span class="tx"><b>${esc(a.what || t('ap_default'))}</b><small>${fmtDate(ev.start, { weekday: 'short', day: 'numeric', month: 'short' })} · ${fmtTime(ev.start)}${a.d < 0 ? ' · ' + t('ap_past') : ''}</small></span>
            ${a.d >= 0 ? `<a class="tile light" href="${esc(gcalHref(ev))}" target="_blank" rel="noopener" aria-label="${t('ap_gcal')}">${ic('bell', 18)}</a>` : ''}<button class="tile light" data-a="apDel" data-v="${i}" aria-label="${t('ap_del')}">${ic('trash', 18)}</button></div>`; }).join('') : `<p class="small mt8">${t('ap_none')}</p>`}
        <button class="btn sec block mt12" data-a="apAdd">${ic('plus', 18)}${t('ap_add')}</button></section>
      <section class="card paper"><div class="row top"><span class="icon-sq soft">${ic('radar')}</span><div><b class="h-s">${t('cp_after_h')}</b><p class="small mt4">${t('cp_after')}</p></div></div>
        <button class="btn block mt12" data-a="startBody">${t('bd_start')}</button></section>
    </div>`
  };
};
Object.assign(A, {
  ckT: v => { S.checkups[v] = !S.checkups[v]; refresh(); },
  apAdd: (v) => {
    S.ap = S.ap || { what: v ? t('ap_doctor_visit') : '', date: isoDay(dayDate(1)), tm: '10:00' };
    sheet(`${sheetHead(t('ap_add'), 'cal')}
      <label class="field"><span>${t('ap_what')}</span><input class="inp" type="text" maxlength="60" data-in="apF" data-k="what" value="${esc(S.ap.what)}" placeholder="${t('ap_what_ph')}"></label>
      <div class="row mt16" style="gap:10px"><label class="field grow"><span>${t('ap_date')}</span><input class="inp" type="date" data-in="apF" data-k="date" value="${S.ap.date}" min="${isoDay(TODAY)}"></label>
      <label class="field" style="width:42%"><span>${t('ap_time')}</span><input class="inp" type="time" data-in="apF" data-k="tm" value="${S.ap.tm}"></label></div>
      <button class="btn block lg mt20" data-a="apSave">${t('save')}</button>`, { label: t('ap_add') });
  },
  apSave: () => {
    const a = S.ap || {}; if (!a.date) return; const p = a.date.split('-'); const d = Math.round((new Date(+p[0], +p[1] - 1, +p[2]) - TODAY) / 864e5);
    S.appts.push({ what: (a.what || '').trim(), d, tm: a.tm || '10:00' }); S.ap = null; closeOverlays(true);
    addAlert({ k: 'al_appt', v: { date: pdate(d, { weekday: 'short', day: 'numeric', month: 'short' }) }, ico: 'cal', unread: false, go: ['careplan'] });
    toast(t('ap_saved'), 'cal'); if (cur().name === 'careplan') refresh(); else go('careplan');
  },
  apDel: v => { S.appts.splice(+v, 1); refresh(); }
});
IN.apF = (v, el) => { if (S.ap) S.ap[el.dataset.k] = v; };

/* ---------- ASHA / ANM assisted visit: a checklist for the mother's own health ---------- */
const ASHA_ITEMS = ['body', 'mood', 'bp', 'signs', 'feed', 'schemes'];
SCREENS.asha = p => {
  const n = p.n || ASHA_DAYS.find(x => !S.ashaVisits[x] && x >= dayNow() - 2) || 42;
  const v = S.ashaVisits[n] || {}; const dr = S.av && S.av.n === n ? S.av : (S.av = { n, items: Object.assign({}, v.items || {}), note: v.note || '', by: v.by || S.ashaName || '' });
  const bodyToday = S.cur && S.cur.d === 0; const moodToday = S.moodChecks.some(c => c.d === 0) || !!todayMood(S);
  if (bodyToday) dr.items.body = true; if (moodToday) dr.items.mood = true; if (bodyToday && S.cur.measures && S.cur.measures.bpSys) dr.items.bp = true;
  return {
    title: t('as_title'),
    html: hdr(t('as_visit', { n }), { sub: pdate(birthOff() + n, { weekday: 'long', day: 'numeric', month: 'long' }), right: speakTile() }) + `<div class="scr-body">
      <div class="note"><span class="icon-sq sm">${ic('shield', 18)}</span><p class="small" style="font-weight:600">${t('as_intro')}</p></div>
      <section class="card"><label class="field"><span>${t('as_by')}</span><input class="inp" type="text" maxlength="40" data-in="avBy" value="${esc(dr.by)}" placeholder="${t('as_by_ph')}"></label></section>
      <section class="card"><h2 class="h-m">${t('as_list')}</h2>
        ${ASHA_ITEMS.map(k => `<div class="li"><button class="ck-btn" data-a="avT" data-v="${k}" aria-pressed="${!!dr.items[k]}" aria-label="${t('as_i_' + k)}">${checkMark(dr.items[k])}</button><span class="tx"><b>${t('as_i_' + k)}</b><small>${t('as_i_' + k + '_d')}</small></span>
          ${k === 'body' && !bodyToday ? `<button class="btn sm" data-a="startBody">${t('bc_start')}</button>` : ''}${k === 'mood' && !moodToday ? `<button class="btn sm" data-a="go" data-v="mcIntro">${t('bc_start')}</button>` : ''}${k === 'signs' ? `<button class="btn sm sec" data-a="rules">${t('as_show')}</button>` : ''}${k === 'schemes' ? `<button class="btn sm sec" data-a="go" data-v="schemes">${t('as_show')}</button>` : ''}</div>`).join('')}</section>
      <section class="card"><label class="field"><span>${t('as_note')}</span><textarea class="inp" data-in="avNote" rows="3" maxlength="400" placeholder="${t('as_note_ph')}">${esc(dr.note)}</textarea></label></section>
      ${S.cur && S.cur.d === 0 && S.cur.level !== 'green' ? `<div class="capnote ${S.cur.level === 'red' ? 'r' : ''}">${ic(S.cur.level === 'red' ? 'lvR' : 'lvA', 20)}<span>${t('as_refer')}</span></div>` : ''}
      <div class="sticky-foot"><button class="btn block lg" data-a="avSave">${t('as_save')}</button></div>
      <p class="xs muted center">${t('as_foot')} ${srcTag(12)}${srcTag(13)}</p>
    </div>`
  };
};
IN.avBy = v => { if (S.av) S.av.by = v.trim(); };
IN.avNote = v => { if (S.av) S.av.note = v; };
Object.assign(A, {
  avT: v => { S.av.items[v] = !S.av.items[v]; refresh(); },
  avSave: () => {
    const a = S.av; if (!a) return; S.ashaName = a.by || S.ashaName;
    S.ashaVisits[a.n] = { d: 0, by: a.by, items: a.items, note: a.note.trim() }; S.av = null;
    addAlert({ k: 'al_asha', v: { n: a.n }, ico: 'shield', unread: false, go: ['careplan'] });
    toast(t('as_saved'), 'shield'); back();
  }
});

/* ---------- Schemes: the three national schemes Mothers First pairs with ----------
   SUMAN (body: bundled with RedFlag Radar) and Tele-MANAS (mind).
   All three are free, national and open to every mother, so no one is left out. */
const SCHEMES = [
  { id: 'suman', icn: 'hospital', url: 'https://suman.mohfw.gov.in/', src: [14], gets: 6, steps: ['suman_card', 'suman_fac'],
    calls: [['102', 'phone'], ['108', 'phone'], ['suman', 'help']], find: 'hosp_q_gov', findLabel: 'sch_find_hosp' },
  { id: 'tm', icn: 'heart', url: 'https://telemanas.mohfw.gov.in/', src: [37, 18], gets: 4, steps: ['tm_saved'],
    calls: [['tm', 'phone'], ['tm2', 'phone']] }
];
const schemeWindow = () => birthOff() + 182;   // SUMAN care: 6 months after birth
function schemeSteps() { const all = SCHEMES.flatMap(x => x.steps); return { done: all.filter(k => S.checkups['st_' + k]).length, all: all.length }; }
function schemeCard(x) {
  const ck = S.checkups; const done = x.steps.filter(k => ck['st_' + k]).length;
  return `<section class="card" id="sch-${x.id}"><div class="row top"><span class="icon-sq">${ic(x.icn)}</span><div class="grow"><b class="h-s">${t('sch_' + x.id + '_n')}</b><p class="xs muted">${t('sch_' + x.id + '_m')}</p></div></div>
    <p class="small mt8">${t('sch_' + x.id + '_w')} ${x.src.map(n => srcTag(n)).join('')}</p>
    <p class="eyebrow mt16">${t('sch_gets')}</p>
    ${Array.from({ length: x.gets }, (_, i) => `<div class="tip"><span class="icon-sq soft sm">${ic('check', 16, 3)}</span><span>${t('sch_' + x.id + '_g' + (i + 1))}</span></div>`).join('')}
    <div class="note mt12"><span class="icon-sq sm">${ic('sparkle', 18)}</span><div><b>${t('sch_how')}</b><p>${t('sch_' + x.id + '_h')}</p><p class="xs muted mt4">${t('sch_works', { mods: t('sch_' + x.id + '_pair') })}</p></div></div>
    <p class="eyebrow mt16">${t('sch_steps')} · ${t('sch_done_n', { n: done, m: x.steps.length })}</p>
    ${x.steps.map(k => `<button class="li" data-a="ckT" data-v="st_${k}" aria-pressed="${!!ck['st_' + k]}">${checkMark(ck['st_' + k])}<span class="tx"><b>${t('st_' + k)}</b></span></button>`).join('')}
    <div class="btn-row mt12" style="flex-wrap:wrap">
      ${x.calls.map(([v, i]) => `<button class="btn sm" data-a="call" data-v="${v}">${ic(i, 16)}${t('sch_call_' + v)}</button>`).join('')}
      ${x.find ? extLink(mapsHref(t(x.find)), ic('pin', 16) + t(x.findLabel), 'btn sm sec') : ''}
      ${extLink(x.url, ic('globe', 16) + t('sch_open'), 'btn sm sec')}
    </div></section>`;
}
SCREENS.schemes = () => {
  const left = schemeWindow(); const open = left >= 0; const sd = schemeSteps();
  return {
    title: t('sch_title'),
    html: hdr(t('sch_title'), { sub: t('sch_sub'), right: speakTile() }) + `<div class="scr-body">
      <section class="card deep"><p class="eyebrow" style="color:#F3D9D6">${t('sch_you')}</p>
        <div class="li" style="border-color:rgba(255,255,255,.15)"><span class="icon-sq">${ic('hospital')}</span><span class="tx"><b style="color:#fff">${open ? t('sch_suman_left', { date: pdate(left) }) : t('sch_suman_over')}</b><small style="color:#F3D9D6">${t('sch_suman_short')}</small></span></div>
        <div class="li" style="border:0"><span class="icon-sq">${ic('heart')}</span><span class="tx"><b style="color:#fff">${t('sch_tm_always')}</b><small style="color:#F3D9D6">${t('sch_tm_short')}</small></span></div>
        <p class="small mt8" style="color:#F3D9D6">${t('sch_progress', { n: sd.done, m: sd.all })}</p>
      </section>
      <section class="card paper"><h2 class="h-m">${t('sch_why_h')}</h2><p class="small mt8">${t('sch_why')}</p></section>
      ${SCHEMES.map(schemeCard).join('')}
      <section class="card paper" style="border:2px solid var(--amber-line)"><div class="row top"><span class="icon-sq soft">${ic('shield')}</span><div><b class="h-s">${t('sch_deny_h')}</b><p class="small mt4">${t('sch_deny')}</p><button class="btn sm mt12" data-a="call" data-v="suman">${ic('phone', 16)}1800-180-1104</button></div></div></section>
      <p class="xs muted center mt12">${t('sch_foot')}</p>
    </div>`
  };
};
/* SUMAN bundle on Amber results: Mothers First tells her hospital, keeps the record, and the care is free */
function sumanNote() {
  const left = schemeWindow(); const lv = S.cur ? S.cur.level : 'amberToday'; const h = hospName();
  return `<section class="card rise"><div class="row top"><span class="icon-sq">${ic('hospital')}</span><div class="grow"><b class="h-s">${t('cm_h', { h })}</b>
    <p class="small mt4">${t(lv === 'amberWeek' ? 'cm_week' : 'cm_today', { h })} ${left >= 0 ? t('cm_free', { date: pdate(left) }) : ''}</p>
    <button class="btn block mt12" data-a="sendHosp" data-v="${lv}">${ic('send', 18)}${t('cm_send', { h })}</button>
    <div class="btn-row mt8" style="flex-wrap:wrap"><button class="btn sm sec" data-a="call" data-v="102">${ic('phone', 16)}${t('sch_call_102')}</button><button class="btn sm sec" data-a="tellFamily" data-v="${lv === 'amberWeek' ? 'amberWeek' : 'amberToday'}">${ic('users', 16)}${t('tf_btn')}</button><button class="btn sm ghost" data-a="go" data-v="careLog">${t('cl_title')}</button></div></div></div></section>`;
}
/* Tele-MANAS, for a mood check that is not Green */
function teleManasNote() {
  return `<section class="card rise d2"><div class="row top"><span class="icon-sq">${ic('heart')}</span><div class="grow"><b class="h-s">${t('tm_res_h')}</b><p class="small mt4">${t('tm_res')}</p>
    <div class="btn-row mt12" style="flex-wrap:wrap"><button class="btn sm" data-a="call" data-v="tm">${ic('phone', 16)}14416</button><button class="btn sm sec" data-a="call" data-v="tm2">${ic('phone', 16)}1-800-891-4416</button></div></div></div></section>`;
}

/* ---------- Back to work ---------- */
const WK_ITEMS = ['hr', 'creche', 'care', 'feed', 'plan'];
SCREENS.work = () => {
  const pr = S.profile; const ro = pr.returnOff; const ck = S.checkups; const last = S.rtw[S.rtw.length - 1];
  return {
    title: t('wk_title'),
    html: hdr(t('wk_title'), { sub: t('wk_sub'), right: speakTile() }) + `<div class="scr-body">
      ${!pr.working ? `<section class="card paper center"><span class="icon-sq soft" style="margin:0 auto;width:64px;height:64px">${ic('briefcase', 30)}</span><h2 class="h-m mt12">${t('wk_q')}</h2><p class="mt8">${t('wk_q_sub')}</p><button class="btn block mt16" data-a="pfWork" data-v="yes">${t('wk_yes')}</button></section>`
      : `<section class="card deep"><p class="eyebrow" style="color:#F3D9D6">${t('wk_date')}</p>
          ${ro == null ? `<p class="h-m mt8" style="color:#fff">${t('wk_no_date')}</p>` : `<p class="h-l mt8" style="color:#fff">${ro > 0 ? t('wk_in', { n: ro }) : ro === 0 ? t('wk_today') : t('wk_back', { n: -ro })}</p><p class="small" style="color:#F3D9D6">${pdate(ro, { weekday: 'long', day: 'numeric', month: 'long' })}</p>`}
          <label class="field mt16"><span class="sr-only">${t('wk_date')}</span><input class="inp" type="date" data-in="pfReturn" value="${ro != null ? isoDay(dayDate(ro)) : ''}"></label></section>
        <section class="card"><h2 class="h-m">${t('wk_feel_h')}</h2><p class="small muted">${t('wk_feel_sub')}</p>
          <div class="faces">${MOODS.slice().map((m, i) => `<button class="face-btn" data-a="wkFeel" data-v="${m}" aria-pressed="${!!(last && last.d > -7 && last.f === m)}">${face(m, 46)}<span>${t('mood_' + m)}</span></button>`).join('')}</div>
          ${last ? `<p class="small mt8">${t('wk_feel_last', { mood: t('mood_' + last.f), date: pdate(last.d, { day: 'numeric', month: 'short' }) })}</p>` : ''}
          ${last && LOWMOODS.includes(last.f) ? `<div class="capnote">${ic('heart', 20)}<span>${t('wk_feel_low')}</span></div>` : ''}</section>
        <section class="card"><h2 class="h-m">${t('wk_list')}</h2>
          ${WK_ITEMS.map(k => `<button class="li" data-a="ckT" data-v="w_${k}" aria-pressed="${!!ck['w_' + k]}">${checkMark(ck['w_' + k])}<span class="tx"><b>${t('wk_i_' + k)}</b></span></button>`).join('')}</section>`}
      <section class="card paper"><h2 class="h-m">${t('wk_rights_h')}</h2><p class="mt8">${t('wk_rights')} ${srcTag(21)}</p>
        <div class="mt12">${extLink('https://labour.gov.in/', ic('globe', 16) + t('sch_open'), 'btn sm sec')}</div></section>
      <section class="card"><h2 class="h-m">${t('wk_emp_h')}</h2><p class="mt8">${t('wk_emp')}</p><button class="btn sec block mt12" data-a="go" data-v="plans">${t('pl_title')}</button></section>
    </div>`
  };
};
A.wkFeel = v => { const ex = S.rtw.find(x => x.d === 0); if (ex) ex.f = v; else S.rtw.push({ d: 0, f: v }); S.rtw = S.rtw.slice(-30); refresh(); toast(t('saved')); };

/* ---------- Plans and employer codes (Section 9) ---------- */
const TEST_CODES = { 'MF-ESSENTIAL-TEST': 'essential', 'MF-PLUS-TEST': 'plus' };
SCREENS.plans = () => {
  const pl = S.profile.plan || 'free';
  const card = (id, price, keys, extra) => `<section class="card ${pl === id ? 'deep' : ''}"><div class="row" style="align-items:baseline"><h2 class="h-m grow" ${pl === id ? 'style="color:#fff"' : ''}>${t('pl_' + id)}</h2><b ${pl === id ? 'style="color:#fff"' : ''}>${price}</b></div>
    ${pl === id ? `<span class="badge mt8" style="background:#fff;color:var(--ink)">${ic('check', 14, 3)}${t('pl_yours')}</span>` : ''}
    <div class="mt12">${keys.map(k => `<div class="tip" style="${pl === id ? 'color:#fff' : ''}"><span class="icon-sq soft sm">${ic('check', 16)}</span><span>${t(k)}</span></div>`).join('')}</div>${extra || ''}</section>`;
  return {
    title: t('pl_title'),
    html: hdr(t('pl_title'), { sub: t('pl_sub') }) + `<div class="scr-body">
      ${card('free', '₹0', ['pl_f1', 'pl_f2', 'pl_f3', 'pl_f4'])}
      ${card('premium', t('pl_p_price'), ['pl_p1', 'pl_p2', 'pl_p3'], `<button class="btn ${pl === 'premium' ? 'white' : ''} block mt12" data-a="payInfo">${t('pl_p_btn')}</button>`)}
      <h2 class="h-m mt24" style="padding:0 4px">${t('pl_emp_h')}</h2><p class="small muted" style="padding:0 4px">${t('pl_emp_sub')}</p>
      ${card('essential', t('pl_e_price'), ['pl_e1', 'pl_e2', 'pl_e3', 'pl_e4', 'pl_e5'])}
      ${card('plus', t('pl_x_price'), ['pl_x1', 'pl_x2', 'pl_x3', 'pl_x4', 'pl_x5'])}
      <section class="card paper"><h2 class="h-m">${t('pl_code_h')}</h2><p class="small mt4">${t('pl_code_sub')}</p>
        <div class="row mt12" style="gap:8px"><input class="inp grow" type="text" maxlength="24" data-in="plCode" value="${esc(S.ui.plCode || '')}" placeholder="MF-XXXX" autocapitalize="characters" style="text-transform:uppercase"><button class="btn" data-a="plApply">${t('pl_apply')}</button></div>
        <p class="xs muted mt8">${t('pl_code_test')}</p>
        ${pl !== 'free' && pl !== 'premium' ? `<button class="btn ghost block mt8" data-a="plReset">${t('pl_remove')}</button>` : ''}</section>
      <section class="card"><h2 class="h-m">${t('pl_how_h')}</h2>${[1, 2, 3, 4].map(i => `<div class="how"><span class="num">${i}</span><p style="padding-top:4px">${t('pl_how' + i)}</p></div>`).join('')}</section>
      <p class="xs muted center mt12">${t('pl_foot')}</p>
    </div>`
  };
};
IN.plCode = v => { S.ui.plCode = v; };
Object.assign(A, {
  payInfo: () => sheet(`${sheetHead(t('pl_pay_h'), 'lock')}<p class="lead">${t('pl_pay')}</p><button class="btn block mt20" data-a="closeSheet">${t('got_it')}</button>`, { label: t('pl_pay_h') }),
  plApply: () => {
    const c = String(S.ui.plCode || '').trim().toUpperCase(); const p = TEST_CODES[c];
    if (!p) { toast(t('pl_bad'), 'info'); return; }
    S.profile.plan = p; S.profile.planCode = c; S.ui.plCode = ''; refresh(); toast(t('pl_ok', { p: t('pl_' + p) }), 'sparkle');
    addAlert({ k: 'al_plan', v: { p: t('pl_' + p) }, ico: 'sparkle', unread: false, go: ['plans'] });
  },
  plReset: () => { S.profile.plan = 'free'; S.profile.planCode = ''; refresh(); }
});

/* ---------- For partners: aggregate-only dashboards (sample layout) ---------- */
SCREENS.partners = () => {
  const stat = (n, k) => `<div class="stat"><b>${n}</b><span>${t(k)}</span></div>`;
  return {
    title: t('pt_title'),
    html: hdr(t('pt_title'), { sub: t('pt_sub') }) + `<div class="scr-body">
      <div class="capnote" style="background:var(--blush);color:var(--ink)">${ic('lock', 20)}<span>${t('pt_privacy')}</span></div>
      <section class="card"><p class="eyebrow">${t('pt_emp')}</p><h2 class="h-m mt8">${t('pt_emp_h')}</h2><p class="xs muted">${t('pt_sample')}</p>
        <div class="stats mt12">${stat('24', 'pt_e1')}${stat('19', 'pt_e2')}${stat('4.5/5', 'pt_e3')}${stat('9/11', 'pt_e4')}</div>
        <p class="small mt12">${t('pt_emp_note')} ${srcTag(22)}</p></section>
      <section class="card"><p class="eyebrow">${t('pt_hosp')}</p><h2 class="h-m mt8">${t('pt_hosp_h')}</h2><p class="xs muted">${t('pt_sample')}</p>
        <div class="stats mt12">${stat('120', 'pt_h1')}${stat('71%', 'pt_h2')}${stat('6', 'pt_h3')}${stat('9', 'pt_h4')}</div>
        <p class="small mt12">${t('pt_hosp_note')}</p></section>
      <section class="card"><p class="eyebrow">${t('pt_ins')}</p><h2 class="h-m mt8">${t('pt_ins_h')}</h2><p class="small mt8">${t('pt_ins_note')} ${srcTag(20)}</p></section>
      <section class="card paper"><h2 class="h-m">${t('pt_price_h')}</h2>
        ${[['pt_p1', '₹1,999'], ['pt_p2', '₹4,999'], ['pt_p3', t('pt_p3_v')], ['pt_p4', t('pt_p4_v')], ['pt_p5', t('pt_p5_v')]].map(([k, v]) => `<div class="li"><span class="tx"><b>${t(k)}</b></span><b>${v}</b></div>`).join('')}
        <p class="xs muted mt8">${t('pt_price_note')}</p></section>
    </div>`
  };
};

/* ---------- Screening rules, written for a doctor to review ---------- */
const RULES = {
  version: '0.1 (draft for doctor review)',
  note: 'Mothers First screens and guides; it never diagnoses. A gynaecologist and a psychologist must approve these rules before any public use.',
  bodyCheck: {
    red: ['Soaking a pad in an hour or less, or clots as big as an egg', 'Chest pain, or hard to breathe / out of breath at rest', 'One leg (especially the calf) painful, red, warm or swollen', 'A bad headache that will not go away together with blurred vision, spots or flashing lights', 'Blood pressure 160/110 or higher', 'Blood pressure 140/90 or higher with a bad headache, vision changes, chest pain or breathlessness', 'A bulge near the belly button or scar that is very painful or hard, does not go back in, or comes with vomiting'],
    amberToday: ['Temperature 38 °C or higher, or feeling hot and shivery', 'C-section scar red, hot, swollen, opening or leaking', 'A red, hard or painful area on a breast', 'Bad-smelling discharge', 'Blood pressure 140/90 or higher with no other warning sign', 'A bad headache without vision changes', 'Answer "Not sure" to any Red-level question'],
    amberWeek: ['A bulge near the belly button or scar (not severe)', 'Tummy gap of 3 fingers, or 2 fingers after week 8', 'From week 6: leaking urine, or heaviness / dragging down below', 'Extremely tired, dizzy, very pale or breathless on stairs (possible anaemia)'],
    green: ['None of the above'],
    measurementChecks: { temperatureC: [35, 42], systolic: [70, 250], diastolic: [40, 150], weightKg: [30, 200] }
  },
  moodCheck: {
    scale: '10 questions about the past 7 days, each scored 0 to 3 (total 0 to 30), modelled on the EPDS',
    green: '0 to 9: doing well; next check in 2 weeks',
    amber: '10 to 12: things feel heavy; support options and a re-check in 1 week',
    high: '13 or more: suggest talking to a counsellor this week; Recovery Score capped at 69',
    selfHarm: 'Any answer other than "Never" to question 10 (or "Yes" to the safety question in the body check): crisis screen with Tele-MANAS 14416 and 112; the Recovery Score is paused',
    dailyMood: '4 or more low days in a row: suggest a mood check'
  },
  recoveryScore: {
    parts: 'Mind 30 · Body 35 · Rest 15 · Nutrition 10 · Movement 10',
    mind: '60% from the latest mood check (within 4 weeks), 40% from the last 7 daily moods (Great 100, Okay 75, Low 45, Very low 20, Overwhelmed 10)',
    body: 'Worst open finding: Green 100%, Amber this week 65%, Amber today 45%, Red 15%',
    rest: 'Average sleep from daily check-ins: 7+ h 100%, 5 to 6.9 h 75%, 3 to 4.9 h 50%, under 3 h 30%',
    nutrition: '70% days with 3+ meals ticked, 30% days with the water goal met (last 7 days)',
    movement: 'Recovery exercises done this week out of 4',
    missingParts: 'Until a part has data, the score is worked out from the parts tracked so far',
    caps: 'Open Red finding: maximum 39. Open Amber finding or mood check 13+: maximum 69. Self-harm answer: score paused'
  }
};
SCREENS.rulesDoc = () => {
  const B = RULES.bodyCheck, M = RULES.moodCheck, C = RULES.recoveryScore;
  const list = (arr) => `<ul class="rl">${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return {
    title: t('rd_title'),
    html: hdr(t('rd_title'), { sub: t('rd_sub') }) + `<div class="scr-body">
      <div class="capnote" style="background:var(--blush);color:var(--ink)">${ic('info', 20)}<span>${t('rd_intro')}</span></div>
      <p class="xs muted mt8" style="padding:0 4px">${t('rd_lang')}</p>
      <section class="card"><div class="row top">${lvBadge('red', t('lvl_word_red'))}</div><p class="small mt8">${t('rules_red')}</p>${list(B.red)}</section>
      <section class="card"><div class="row top">${lvBadge('amberToday', t('lvl_amberToday'))}</div>${list(B.amberToday)}</section>
      <section class="card"><div class="row top">${lvBadge('amberWeek', t('lvl_amberWeek'))}</div>${list(B.amberWeek)}</section>
      <section class="card"><h2 class="h-m">${t('rd_mood')}</h2>${list([M.scale, M.green, M.amber, M.high, M.selfHarm, M.dailyMood])}</section>
      <section class="card"><h2 class="h-m">${t('rd_score')}</h2>${list([C.parts, C.mind, C.body, C.rest, C.nutrition, C.movement, C.missingParts, C.caps])}</section>
      <section class="card paper"><h2 class="h-m">${t('rd_epds_h')}</h2><p class="small mt8">${t('rd_epds')} ${srcTag(26)}${srcTag(36)}</p></section>
      <button class="btn block lg mt16" data-a="rulesDl">${ic('download', 18)}${t('rd_dl')}</button>
    </div>`
  };
};
A.rulesDl = () => saveFile('rules.json', JSON.stringify(RULES, null, 2));

/* ---------- Why Mothers First: the evidence, with sources from our plan ---------- */
const SOURCES = {
  1: ['Postpartum depression in India: systematic review and meta-analysis. Bulletin of the WHO, 2017', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5689195/'],
  2: ['Wang Z. et al. Global prevalence of depression among postpartum women. Translational Psychiatry, 2021', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8528847/'],
  4: ['WHO recommendations on maternal and newborn care for a positive postnatal experience, 2022', 'https://www.who.int/publications/i/item/9789240045989'],
  5: ['WHO news, 30 March 2022: quality care in the first weeks after childbirth', 'https://www.who.int/news/item/30-03-2022-who-urges-quality-care-for-women-and-newborns-in-critical-first-weeks-after-childbirth'],
  6: ['ACOG Committee Opinion No. 736: Optimizing Postpartum Care, 2018', 'https://www.acog.org/-/media/project/acog/acogorg/clinical/files/committee-opinion/articles/2018/05/optimizing-postpartum-care.pdf'],
  7: ['CDC. Pregnancy-related deaths, Maternal Mortality Review Committees, 2017–2019', 'https://www.cdc.gov/maternal-mortality/media/pdfs/Pregnancy-Related-Deaths-Data-MMRCs-2017-2019-H.pdf'],
  8: ['PIB (MoHFW), Lok Sabha answer, 13.03.2026: MMR (SRS 2021-23)', 'https://pib.gov.in/PressReleasePage.aspx?PRID=2239637'],
  9: ['NFHS-5 (2019-21) India fact sheet compendium', 'https://dhsprogram.com/pubs/pdf/OF43/NFHS-5_India_and_State_Factsheet_Compendium_Phase-II.pdf'],
  10: ['NFHS-6 (2023-24) India fact sheets (verify on rchiips.org/nfhs)', 'https://ruralindiaonline.org/en/library/resource/national-family-health-survey-nfhs-6-2023-24-fact-sheets/'],
  11: ['Symptomatic rectus diastasis in first-time mothers. World Journal of Surgery, 2026', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12904848/'],
  12: ['PIB, 1 April 2026: National Mental Health Programme', 'https://pib.gov.in/PressReleasePage.aspx?PRID=2247567'],
  13: ['MoHFW. Home Based Newborn Care (HBNC)', 'https://hbnc-hbyc.mohfw.gov.in/about/hbnc'],
  14: ['MoHFW. Surakshit Matritva Aashwasan (SUMAN)', 'https://suman.mohfw.gov.in/'],
  17: ['PIB (MWCD): Saksham Anganwadi and POSHAN 2.0', 'https://pib.gov.in/PressReleasePage.aspx?PRID=2296055'],
  18: ['Tele-MANAS (Vikaspedia)', 'https://vikaspedia.in/health/mental-health/tele-manas'],
  20: ['IRDAI Guidelines on Wellness and Preventive Features, 2020 (summary)', 'https://www.mondaq.com/india/insurance-laws-and-products/1004982/wellness-promotion-by-the-insurance-sector-new-rules-of-the-game'],
  21: ['PIB backgrounder, 27 Nov 2025: Labour Codes and maternity benefit', 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251127708501.pdf'],
  22: ['Ashoka University GCWL. Predicament of Returning Mothers, 2018', 'https://www.ashoka.edu.in/predicament-of-returning-mothers-research-report/'],
  24: ['PIB, 17 Nov 2025: DPDP Rules, 2025 notified', 'https://pib.gov.in/PressReleasePage.aspx?PRID=2190655'],
  26: ['EPDS reproduction note (Cox, Holden and Sagovsky, 1987)', 'https://www.ldh.la.gov/assets/oph/Center-PHCH/Center-PH/maternal/PPCL/EdinburghPostpartumDepressionScale.pdf'],
  27: ['Dutch maternity care (kraamzorg)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6318875/'],
  28: ['Postnatal care in France: rééducation périnéale', 'https://www.slate.com/articles/life/family/2012/02/postnatal_care_in_france_vagina_exercises_and_video_games.html'],
  32: ['Business Today, Jan 2026: about 22 million births in 2025', 'https://www.businesstoday.in/amp/india/story/indias-population-paradox-why-sridhar-vembu-is-worried-about-falling-birth-rates-512479-2026-01-22'],
  33: ['UN News, Sept 2022: WHO guide on perinatal mental health', 'https://news.un.org/en/story/2022/09/1127041'],
  36: ['Non-English EPDS versions validated in India. World J Psychiatry, 2020', 'https://dx.doi.org/10.5498/wjp.v10.i4.71'],
  37: ['PIB (MoHFW), 5 Dec 2025: Update on the National Tele Mental Health Programme (Tele-MANAS)', 'https://pib.gov.in/PressReleasePage.aspx?PRID=2199421'],
  39: ['Cox JL, Holden JM, Sagovsky R. Detection of postnatal depression: the 10-item EPDS. Br J Psychiatry 1987;150:782-786', 'https://pubmed.ncbi.nlm.nih.gov/3651732/'],
  40: ['Fellmeth G. et al. Validated screening tools for perinatal depression in India: meta-analysis. BMC Psychiatry 2021;21:200', 'https://doi.org/10.1186/s12888-021-03190-6'],
  41: ['Lillis T. et al. Profound postpartum sleep discontinuity in first-time mothers (Fitbit, n=41). SLEEP 2025, abstract 0915', 'https://doi.org/10.1093/sleep/zsaf090.0915'],
  42: ['Milan G. et al. Wearable data across pregnancy and postpartum. eBioMedicine 2025;119:105888', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12410205/'],
  43: ['ICMR-NIN. Nutrient Requirements for Indians (RDA and EAR), 2020', 'https://www.nin.res.in/rdabook/brief_note.pdf'],
  44: ['ICMR-NIN. Dietary Guidelines for Indians, 2024', 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf'],
  45: ['EFSA. Scientific Opinion on Dietary Reference Values for water, 2010', 'https://www.efsa.europa.eu/en/efsajournal/pub/1459'],
  46: ['WHO guidelines on physical activity and sedentary behaviour, 2020', 'https://www.who.int/publications/i/item/9789240015128'],
  47: ['Canadian guideline for physical activity, sleep and sedentary behaviour during the postpartum period (CSEP)', 'https://csepguidelines.ca/'],
  48: ['NICE NG210. Pelvic floor dysfunction: prevention and non-surgical management, 2021', 'https://www.nice.org.uk/guidance/ng210'],
  49: ['ACOG Committee Opinion 804. Physical activity and exercise during pregnancy and the postpartum period, 2020', 'https://www.acog.org/clinical/clinical-guidance/committee-opinion/articles/2020/04/physical-activity-and-exercise-during-pregnancy-and-the-postpartum-period'],
  50: ['CDC Hear Her: urgent maternal warning signs', 'https://www.cdc.gov/hearher/maternal-warning-signs/index.html'],
  51: ['ACOG Practice Bulletin 222. Gestational hypertension and preeclampsia, 2020', 'https://www.acog.org/clinical/clinical-guidance/practice-bulletin/articles/2020/06/gestational-hypertension-and-preeclampsia']
};
const FACTS = [['22%', 'ev1', 1], ['17.22%', 'ev2', 2], ['ev3_n', 'ev3', 12], ['82.8%', 'ev4', 10], ['53%', 'ev5', 7], ['27.2%', 'ev6', 10], ['52.2%', 'ev7', 9], ['30.3%', 'ev8', 11], ['88', 'ev9', 8], ['ev10_n', 'ev10', 32], ['73%', 'ev11', 22]];
SCREENS.about = () => {
  const used = [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 18, 21, 22, 24, 26, 32, 33, 36, 37, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51];
  return {
    tab: S.onboarded ? 'home' : null, title: t('ab_title'),
    html: hdr(t('ab_title'), { right: speakTile() }) + `<div class="scr-body">
      <section class="center rise" style="padding:20px 8px 4px"><span style="display:inline-block">${logoMark(64)}</span><p class="h-l mt16">${t('tagline')}</p><p class="mt8">${t('ab_intro')}</p></section>
      <h2 class="h-m mt16" style="padding:0 4px">${t('ab_problem')}</h2>
      <div>${FACTS.map(([n, k, s], i) => `<div class="fact rise d${Math.min(5, i + 1)}"><div class="n">${n.indexOf('_n') > 0 ? t(n) : n}</div><p>${t(k)} ${srcTag(s)}</p></div>`).join('')}</div>
      <section class="card"><h2 class="h-m">${t('ab_modules')}</h2>${[['mood', 'mod_mood'], ['radar', 'mod_radar'], ['gauge', 'mod_score'], ['bowl', 'mod_nourish'], ['walk', 'mod_rebuild'], ['users', 'mod_family']].map(([i, k]) => `<div class="tip"><span class="icon-sq soft">${ic(i, 18)}</span><div><b>${t(k)}</b><p class="small">${t(k + '_d')}</p></div></div>`).join('')}</section>
      <section class="card"><h2 class="h-m">${t('evd_h')}</h2><p class="xs muted">${t('evd_sub')}</p>${[['mood', 'evd_mood', [39, 40, 36]], ['radar', 'evd_radar', [50, 51, 14]], ['gauge', 'evd_score', [41, 42]], ['bowl', 'evd_nourish', [43, 44, 45]], ['walk', 'evd_rebuild', [46, 47, 48, 49]]].map(([i, k, src]) => `<div class="tip"><span class="icon-sq soft sm">${ic(i, 18)}</span><span class="small"><b>${t(k + '_h')}</b> ${t(k)} ${src.map(srcTag).join('')}</span></div>`).join('')}</section>
      <section class="card"><h2 class="h-m">${t('ab_world')}</h2>${['w_who', 'w_acog', 'w_nl', 'w_fr', 'w_in'].map(k => `<p class="small mt8">${t(k)}</p>`).join('')}</section>
      <section class="card"><h2 class="h-m">${t('ab_how')}</h2>${[1, 2, 3].map(i => `<div class="how"><span class="num">${i}</span><div><b class="h-s">${t('ab_s' + i)}</b><p class="small mt4">${t('ab_s' + i + '_d')}</p></div></div>`).join('')}</section>
      <section class="card paper"><h2 class="h-m">${t('ab_principles')}</h2>${[1, 2, 3, 4, 5, 6].map(i => `<div class="tip"><span class="icon-sq soft">${ic(['heart', 'shield', 'leaf', 'sparkle', 'lock', 'globe'][i - 1], 18)}</span><div><b>${t('pr' + i)}</b><p class="small">${t('pr' + i + '_d')}</p></div></div>`).join('')}</section>
      <section class="card"><h2 class="h-m">${t('ab_sources')}</h2><p class="xs muted">${t('ab_sources_sub')}</p>
        <ol class="srcs">${used.map(n => `<li value="${n}"><a href="${esc(SOURCES[n][1])}" target="_blank" rel="noopener">${esc(SOURCES[n][0])}</a></li>`).join('')}</ol></section>
      <p class="small center mt20" style="font-weight:600">${t('ab_foot')}</p>
    </div>`
  };
};

/* ---------- Talk to someone: real, free routes first ---------- */
SCREENS.counsel = () => ({
  title: t('co_title'),
  html: hdr(t('co_title'), { sub: t('co_sub'), right: speakTile() }) + `<div class="scr-body">
    <div class="stack12 mt8">
      <button class="big-call" data-a="call" data-v="tm"><span class="icon-sq">${ic('heart')}</span><span class="grow"><b>${t('cr_tm')}</b><small>${t('co_tm_sub')}</small></span>${ic('phone', 22)}</button>
    </div>
    <section class="card"><h2 class="h-m">${t('co_more')}</h2>
      <button class="li" data-a="call" data-v="tm2"><span class="icon-sq">${ic('phone')}</span><span class="tx"><b>${t('co_tm2')}</b><small>${t('co_tm2_sub')}</small></span>${ic('chevR', 18)}</button>
      <a class="li" href="https://telemanas.mohfw.gov.in/" target="_blank" rel="noopener"><span class="icon-sq">${ic('globe')}</span><span class="tx"><b>${t('co_tm_web')}</b><small>${t('co_tm_web_sub')}</small></span>${ic('chevR', 18)}</a>
      <button class="li" data-a="go" data-v="familyTalk"><span class="icon-sq">${ic('users')}</span><span class="tx"><b>${t('hh_family')}</b><small>${t('hh_family_sub')}</small></span>${ic('chevR', 18)}</button>
      <button class="li" data-a="go" data-v="schemes"><span class="icon-sq soft">${ic('leaf')}</span><span class="tx"><b>${t('sch_title')}</b><small>${t('tile_schemes_sub')}</small></span>${ic('chevR', 18)}</button></section>
    <section class="card paper"><h2 class="h-m">${t('co_premium_h')}</h2><p class="mt8">${t('co_premium')}</p><button class="btn sec block mt12" data-a="go" data-v="plans">${t('pl_title')}</button></section>
    <div class="note"><span class="icon-sq sm">${ic('lock', 18)}</span><div><b>${t('co_private_h')}</b><p>${t('co_private')}</p></div></div>
  </div>`
});

/* ---------- Family Mode (real: messages the mother sends herself) ---------- */
SCREENS.family = p => {
  if (S.demo) return familyDemo(p);
  const pr = S.profile; const pv = S.privacy; const sc = computeScore(S);
  const sAvgv = (() => { const l = last7(S).filter(m => m.sleep != null); return l.length ? Math.round(sum(l.map(m => m.sleep)) / l.length) : null; })();
  const sent = S.alerts.filter(a => a.k === 'al_fam_opened');
  const ready = pv.family && pr.partnerPhone;
  const bandLine = pv.shareScore && sc.ready && !sc.hidden ? ' ' + t('fm_band_line', { band: t('band_' + sc.band) }) : '';
  return {
    tab: 'home', title: t('fm_title'),
    html: hdr(t('fm_title'), { sub: ready ? t('fm_ready', { partner: t('p_partner') }) : t('fm_not_connected'), right: speakTile() }) + `<div class="scr-body">
      <div class="note"><span class="icon-sq sm">${ic('users', 18)}</span><p class="small" style="font-weight:600">${t('fm_why')} ${srcTag(27)}</p></div>
      ${!ready ? `<section class="card paper"><h2 class="h-m">${t('fm_setup_h')}</h2><p class="mt8">${t('fm_connect_sub')}</p>
          <label class="field mt16"><span>${t('pf_name_of', { who: t('pf_partner') })}</span><input class="inp" type="text" maxlength="30" data-in="pf" data-k="partnerName" value="${esc(pr.partnerName)}"></label>
          <label class="field mt16"><span>${t('pf_phone')}</span><input class="inp" type="tel" inputmode="tel" maxlength="16" data-in="pf" data-k="partnerPhone" value="${esc(pr.partnerPhone)}" placeholder="98xxxxxxxx"></label>
          <button class="btn block lg mt16" data-a="fmOn">${t('fm_turn_on')}</button></section>`
      : `<section class="card deep"><p class="eyebrow" style="color:#F3D9D6">${t('fm_today')}</p>
          <p class="h-m mt8" style="color:#fff">${sAvgv != null && sAvgv < 6 ? t('fm_sugg_low', { h: sAvgv }) : t('fm_sugg_ok')}</p>
          <button class="btn white block mt16" data-a="compose" data-v="${sAvgv != null && sAvgv < 6 ? 'night' : 'free'}">${ic('send', 18)}${t('fm_send')}</button></section>
        <section class="card"><h2 class="h-m">${t('fm_quick')}</h2>
          <button class="li" data-a="compose" data-v="night"><span class="icon-sq sm">${ic('moon', 18)}</span><span class="tx"><b>${t('fm_q_night')}</b></span>${ic('chevR', 18)}</button>
          <button class="li" data-a="compose" data-v="hard"><span class="icon-sq sm">${ic('heart', 18)}</span><span class="tx"><b>${t('fm_q_hard')}</b></span>${ic('chevR', 18)}</button>
          <button class="li" data-a="compose" data-v="meal"><span class="icon-sq sm">${ic('bowl', 18)}</span><span class="tx"><b>${t('fm_q_meal')}</b></span>${ic('chevR', 18)}</button>
          <button class="li" data-a="compose" data-v="free"><span class="icon-sq sm">${ic('edit', 18)}</span><span class="tx"><b>${t('fm_q_free')}</b></span>${ic('chevR', 18)}</button></section>
        <section class="card"><h2 class="h-m">${t('fm_shared')}</h2>${sent.length ? sent.slice(0, 8).map(a => `<div class="li"><span class="icon-sq soft sm">${ic('send', 18)}</span><span class="tx"><b>${t(a.k)}</b><small>${alertWhen(a)}</small></span></div>`).join('') : `<p class="small mt8">${t('fm_none_yet')}</p>`}</section>`}
      <section class="card"><h2 class="h-m">${t('fm_privacy')}</h2>
        ${sw(pv.family, 'privFam', t('ob4_t_fam'))}
        ${sw(pv.alerts, 'privAlerts', t('fm_t_alerts'), t('fm_t_alerts_sub'))}${sw(pv.moodShare, 'privMood', t('fm_t_mood'), t('fm_t_mood_sub'))}${sw(pv.shareScore, 'privScore', t('fm_t_score'), t('fm_t_score_sub'))}
        <p class="small mt12" style="font-weight:600">${ic('shield', 16)} ${t('fm_only_you')}</p></section>
      ${ready ? `<button class="btn ghost block mt8" data-a="go" data-v="profile">${t('pf_edit')}</button>` : ''}
    </div>`,
    after: (el, isRefresh) => { if (!isRefresh && p && p.compose && ready) setTimeout(() => A.compose(p.compose), 380); }
  };
};
const MSG_KEYS = { night: 'msg_night2', hard: 'fa_mood2', meal: 'msg_meal', free: 'msg_free', red: 'fa_red2' };
A.fmOn = () => { if (!S.profile.partnerPhone) { toast(t('fm_need_phone'), 'info'); return; } S.privacy.family = true; refresh(); save(true); };
A.compose = v => {
  if (S.demo) return composeDemo(v);
  if (!S.profile.partnerPhone) { if (v === 'red') openContactEdit('partner'); else go('family'); return; }
  if (!S.privacy.family && v !== 'red') { go('family'); return; }
  const sc = computeScore(S); const band = S.privacy.shareScore && sc.ready && !sc.hidden ? ' ' + t('fm_band_line', { band: t('band_' + sc.band) }) : '';
  const sl = last7(S).filter(m => m.sleep != null); const h = sl.length ? Math.round(sum(sl.map(m => m.sleep)) / sl.length) : 4;
  msgSheet(plain(t(MSG_KEYS[v] || 'msg_free', { h })) + (v === 'free' || v === 'red' ? '' : band), t('msg_title'));
};

/* ---------- Hospital, doctor visit and family alert (real links) ---------- */
A.hospital = () => {
  const pr = S.profile; const hasH = !S.demo && pr.hospitalPhone;
  sheet(`${sheetHead(t('hosp_title'), 'hospital')}
    <div class="stack8">
      ${extLink(mapsHref(t('hosp_q')), ic('map', 18) + t('hosp_near'), 'btn block lg')}
      ${extLink(mapsHref(t('hosp_q_gov')), ic('pin', 18) + t('hosp_gov'), 'btn sec block')}
      ${hasH ? `<a class="btn sec block" href="${telHref(pr.hospitalPhone)}" target="_blank" rel="noopener">${ic('phone', 18)}${t('hosp_call_mine', { h: t('p_hospital') })}</a>` : (S.demo ? '' : `<button class="btn ghost block" data-a="hospAdd">${ic('plus', 18)}${t('ce_hosp_h')}</button>`)}
      <button class="btn red block" data-a="call" data-v="108">${ic('phone', 18)}${t('res_red_amb')}</button>
    </div>
    <button class="btn sec block mt8" data-a="call" data-v="102">${ic('phone', 18)}${t('bk_102')}</button>
    <p class="small mt16">${t('hosp_suman')} ${srcTag(14)}</p>`, { label: t('hosp_title') });
};
A.hospAdd = () => { closeOverlays(true); openContactEdit('hosp'); };
function openBooking() {
  const pr = S.profile; const hasH = !S.demo && pr.hospitalPhone;
  sheet(`${sheetHead(t('bk_title'), 'cal')}<p class="muted">${t('bk_sub')}</p>
    <div class="stack8 mt16">
      ${hasH ? `<a class="btn block lg" href="${telHref(pr.hospitalPhone)}" target="_blank" rel="noopener">${ic('phone', 18)}${t('hosp_call_mine', { h: t('p_hospital') })}</a>` : (S.demo ? '' : `<button class="btn sec block" data-a="hospAdd">${ic('plus', 18)}${t('ce_hosp_h')}</button>`)}
      <button class="btn sec block" data-a="call" data-v="102">${ic('phone', 18)}${t('bk_102')}</button>
      ${extLink(mapsHref(t('hosp_q_gov')), ic('pin', 18) + t('hosp_gov'), 'btn sec block')}
      <button class="btn sec block" data-a="apAdd" data-v="doc">${ic('bell', 18)}${t('bk_remind')}</button>
    </div><p class="xs muted mt12">${t('hosp_suman')}</p>`, { label: t('bk_title') });
}

/* ---------- Doctor summary: one report, on screen, as a file, or printed ---------- */
function reportHTML(forFile) {
  const c = S.cur; const sc = computeScore(S); const l7 = last7(S); const low = l7.filter(m => LOWMOODS.includes(m.mood)).length;
  const lc = lastMoodCheck(S); const pr = S.profile;
  const tl = S.bodyHist.slice(-11).concat(c ? [c] : [{ week: weekNow(), due: true }]);
  const m = c ? c.measures : {};
  const sl = l7.filter(x => x.sleep != null); const sAvgv = sl.length ? sum(sl.map(x => x.sleep)) / sl.length : null;
  const col = { g: '#2B6E4B', a: '#C98A1E', r: '#A91523' };
  const hosp = S.demo ? t('p_hospital') : (pr.hospital ? esc(pr.hospital) : '–');
  const docN = S.demo ? t('p_doctor') : (pr.doctor ? esc(pr.doctor) : '–');
  return `<article class="report ${S.ui.large && !forFile ? 'large' : ''}">
    <div class="row" style="align-items:flex-start;display:flex;gap:10px"><div class="grow" style="flex:1"><h2>${t('ds_head')}</h2><p class="small" style="color:#7B5656">${fmtDate(TODAY, { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>${forFile ? '' : logoMark(30, '#6C2323')}</div>
    <dl class="kv"><dt>${t('ds_name')}</dt><dd>${t('p_name')}</dd><dt>${t('ds_weeks')}</dt><dd>${t('week_n', { n: weekNow() })} · ${t('me_day', { n: dayNow() })}</dd><dt>${t('ds_delivery')}</dt><dd>${isCS() ? t('ob2_cs') : t('ob2_normal')}, ${pdate(birthOff(), { day: 'numeric', month: 'short', year: 'numeric' })}${pr.firstBaby ? ' · ' + t('me_first') : ''}</dd><dt>${t('ds_hospital')}</dt><dd>${hosp}</dd><dt>${t('me_doctor')}</dt><dd>${docN}</dd></dl>
    <h3>${t('ds_findings')}</h3>
    ${c && c.findings.length ? c.findings.map(f => `<div style="display:flex;gap:8px;padding:4px 0;align-items:flex-start"><span style="width:10px;height:10px;border-radius:50%;margin-top:6px;flex:none;background:${col[lvClass(f.level)]}"></span><div><b>${findingTitle(f)}</b><div class="small" style="color:#7B5656">${t('lvl_' + f.level)}${f.resolved ? ' · ' + t('bd_resolved') : ''}</div></div></div>`).join('')
      : `<p>${c ? t('ds_none') : t('ds_not_yet', { n: weekNow() })}</p>`}
    ${S.extra.filter(f => !f.resolved).map(f => `<div style="padding:4px 0"><b>${findingTitle(f)}</b> · ${t('lvl_' + f.level)}</div>`).join('')}
    ${c && S.summaryAdds.includes(c.week) ? `<p class="small mt4" style="color:#7B5656">${t('ds_flagged')}</p>` : ''}
    <h3>${t('ds_measures')}</h3><dl class="kv" style="margin-top:0"><dt>${t('ds_temp')}</dt><dd>${m && m.temp ? esc(m.temp) + ' °' + esc(m.tempUnit) : t('ds_not')}</dd><dt>${t('ds_bp')}</dt><dd>${m && m.bpSys && m.bpDia ? esc(m.bpSys) + '/' + esc(m.bpDia) + ' mmHg' : t('ds_not')}</dd><dt>${t('ms_weight')}</dt><dd>${m && m.weight ? esc(m.weight) + ' kg' : t('ds_not')}</dd></dl>
    <h3>${t('ds_timeline')}</h3><div style="display:flex;gap:10px;flex-wrap:wrap">${tl.map(h => `<div style="text-align:center;font-size:12px;min-width:34px"><div style="width:16px;height:16px;border-radius:50%;margin:0 auto 4px;background:${h.due ? '#E6D6D6' : col[lvClass(h.level)]}"></div>${t('wk_short', { n: h.week })}<br>${h.due ? '–' : t('lvl_short_' + lvClass(h.level))}</div>`).join('')}</div>
    <h3>${t('ds_mood')}</h3><p>${sc.hidden ? t('ds_mood_paused') : !l7.length && !lc ? t('ds_mood_none') : [l7.length ? t('ds_m_days', { n: low, d: l7.length }) : '', sAvgv != null ? t('ds_m_sleep', { h: Math.round(sAvgv) }) : '', lc ? t('ds_m_check', { s: lc.score, date: pdate(lc.d, { day: 'numeric', month: 'short' }) }) : t('ds_m_nocheck')].filter(Boolean).join(' ')}</p>
    <h3>${t('ds_score')}</h3>${sc.hidden ? `<p>${t('ds_paused')}</p>` : !sc.ready ? `<p>${t('st_short')}</p>` : `<p><b style="font-size:26px;color:#6C2323">${sc.total}</b> / 100 · ${t('band_' + sc.band)}</p><p class="small" style="color:#7B5656">${t('sc_footer')}</p>`}
    ${c && c.photoData ? `<h3>${t('ds_photo')}</h3><img src="${c.photoData}" alt="${t('wp_thumb')}" style="max-width:220px;border-radius:12px">` : ''}
    <p class="xs" style="color:#7B5656;border-top:1px solid #F0E2E2;padding-top:10px;margin-top:16px">${t('ds_footer')} ${t('res_not_dx')}</p>
  </article>`;
}
SCREENS.doctor = () => {
  const L = S.ui.large;
  return {
    title: t('ds_title'),
    html: hdr(t('ds_title'), { right: `<button class="tile light" data-a="large" aria-label="${L ? t('ds_normal') : t('ds_large')}">${ic(L ? 'minus' : 'eye', 20)}</button>` }) + `<div class="scr-body">
      ${reportHTML(false)}
      <div class="stack8 mt16">
        <button class="btn block" data-a="large">${ic('eye', 18)}${L ? t('ds_normal') : t('ds_large')}</button>
        <button class="btn sec block" data-a="pdf">${ic('download', 18)}${t('ds_dl')}</button>
        ${window.self === window.top ? `<button class="btn sec block" data-a="dsPrint">${ic('clipboard', 18)}${t('ds_print')}</button>` : `<p class="xs muted center">${t('ds_dl_note')}</p>`}
        ${!S.demo && S.profile.partnerPhone ? `<button class="btn sec block" data-a="dsShare">${ic('send', 18)}${t('ds_share')}</button>` : ''}
      </div>
    </div>`
  };
};
function composeDemo(v) { return A.composeDemo(v); }
function reportFile() {
  const css = `body{font:15px/1.45 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#2B1717;max-width:720px;margin:24px auto;padding:0 16px}h2{font:400 26px/1.2 Georgia,serif;color:#6C2323;margin:0}h3{font:600 12px/1.2 sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#8B5757;margin:18px 0 8px;padding-top:12px;border-top:1px solid #F0E2E2}.kv{display:grid;grid-template-columns:40% 60%;gap:6px 12px;margin:12px 0 0}.kv dt{color:#7B5656}.kv dd{margin:0;font-weight:500}.small{font-size:13px}.xs{font-size:12px}p{margin:4px 0}@media print{body{margin:0}}`;
  return `<!DOCTYPE html><html lang="${S.lang}"><head><meta charset="utf-8"><title>${plain(t('ds_head'))}</title><style>${css}</style></head><body><p style="color:#8B5757;font-weight:600">Mothers First</p>${reportHTML(true)}</body></html>`;
}
Object.assign(A, {
  pdf: () => saveFile('mothers-first-doctor-summary-' + isoDay(TODAY) + '.html', reportFile()),
  dsPrint: () => { try { const w = window.open('', '_blank'); if (!w) throw new Error('blocked'); w.document.write(reportFile()); w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) { /* ignore */ } }, 300); } catch (e) { try { window.print(); } catch (e2) { toast(t('ds_print_fail'), 'info'); } } },
  dsShare: () => { const txt = plain(reportHTML(true).replace(/<\/(p|div|dd|h3|h2)>/g, '\n')).replace(/\n\s*\n+/g, '\n').trim(); msgSheet(txt.slice(0, 1500), t('ds_share')); }
});
