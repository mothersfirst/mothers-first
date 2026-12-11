/* =====================================================================
   VERSION 5 · 12 December 2026 · Government schemes kept minimal
   The app does not route mothers into schemes. Help numbers (108, 112, Tele-MANAS 14416)
   simply appear when something is wrong. No SUMAN screens, cards or complaint line.
   (Future plan, outside the app: Mothers First bundled with SUMAN and given to mothers.)
   ===================================================================== */
const _dueList5 = dueList;
dueList = () => _dueList5().filter(x => x.v !== 'schemes');
{ const i = ASHA_ITEMS.indexOf('schemes'); if (i >= 0) ASHA_ITEMS.splice(i, 1); }
delete HELPLINES.suman;
const NO_SCHEMES = /<button[^>]*data-v="schemes"[^>]*>[\s\S]*?<\/button>/g;
Object.keys(SCREENS).forEach(k => {
  const f = SCREENS[k]; if (typeof f !== 'function') return;
  SCREENS[k] = (...a) => { const o = f(...a); if (o && typeof o.html === 'string') o.html = o.html.replace(NO_SCHEMES, ''); return o; };
});
SCREENS.schemes = () => SCREENS.home({});
Object.assign(STR.en, {
  cm_free: '', sch_call_102: 'Call 102',
  res_red_suman: "If you can't get to a hospital safely, call 108 for an ambulance.",
  cp_suman: "Keep every check-up, even if you feel fine.",
  hosp_suman: "If you feel very unwell, don't wait for a reply: call 108.",
  as_refer: "Today's body check needs a doctor. Please help her get care today.",
  w_in: "India: ASHAs visit on days 3, 7, 14, 21, 28 and 42; after that, there is no schedule for the mother's own health. Tele-MANAS (14416) is free, 24x7. [13][18]"
});
Object.assign(STR.hi, {
  cm_free: '', sch_call_102: '102 पर कॉल करें',
  res_red_suman: "अगर आप सुरक्षित अस्पताल नहीं पहुँच सकतीं, तो एम्बुलेंस के लिए 108 पर कॉल करें।",
  cp_suman: "ठीक लगे तब भी हर जाँच करवाएँ।",
  hosp_suman: "अगर बहुत बीमार लगे, तो जवाब का इंतज़ार न करें: 108 पर कॉल करें।",
  as_refer: "आज की शरीर जाँच में डॉक्टर की ज़रूरत है। कृपया आज ही उसे इलाज दिलवाएँ।",
  w_in: "भारत: आशा दिन 3, 7, 14, 21, 28 और 42 को आती हैं; उसके बाद माँ की अपनी सेहत के लिए कोई तय जाँच नहीं। टेली-मानस (14416) मुफ़्त है, 24x7। [13][18]"
});
RULES.version = '0.5 (12 Dec 2026, draft for doctor review)';
RULES.help = 'Help numbers appear when something is wrong: 108 (ambulance), 112 (emergency), Tele-MANAS 14416 (mental health, free, 24x7). The app does not route mothers into government schemes.';
