# Mothers First

A postpartum wellness app that checks on the mother's mind and body for the 12 months after birth.
Modules: MoodPulse, RedFlag Radar (free with SUMAN for 6 months), Recovery Score (with fitness tracker readings), Nourish (ICMR-NIN framework), Rebuild (guideline exercises + time maths) and family alerts with a separate family view, in English and Hindi.

Version 4 · 11 December 2026. New: a watch connection demo (Apple Health on iPhone, Health Connect on Android) with last night's sleep, readings, watch alerts and wrist SOS; a mood diary with an official PDF for the doctor; a survey invitation (40% off Premium); and opt-in anonymous mood sharing for research.

**Mothers First screens and guides. It never diagnoses.** Test version: the screening rules still need review by a gynaecologist and a psychologist.

## Files
| File | What it is |
|---|---|
| `index.html` | The whole app in one file. Open it in a browser, or publish it. |
| `rules.json` | The screening and score rules, for doctors to review. |
| `survey/Google_Form_Script_MothersFirst.gs` | Paste into script.google.com and run once: it makes the anonymous survey, the app's mood data form, and live dashboard sheets. |
| `src/` | The build kit: the base design (`prototype.html`), the app code (`parts/`; version 2 changes are in `v2.js` and `strings2.js`, version 3 in `v3.js` and `strings3.js`, version 4 in `v4.js` and `strings4.js`), `build.py` and six browser tests. |

## Rebuild after changing `src/`
```
python3 src/build.py          # writes src/out/index.html
cp src/out/index.html index.html
```

## Run the tests (optional)
```
pip install playwright
python -m playwright install chromium
python3 src/test_flow.py
python3 src/test_paths.py
python3 src/test_schemes.py
python3 src/test_v2.py
python3 src/test_v3.py
python3 src/test_v4.py
```

See the guide *Mothers First: Code, GitHub and Publishing Guide* (PDF) for the full walkthrough.
