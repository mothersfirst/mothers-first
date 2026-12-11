# Mothers First

A postpartum wellness app that checks on the mother's mind and body for the 12 months after birth.
Modules: MoodPulse, RedFlag Radar (free with SUMAN for 6 months), Recovery Score (with fitness tracker readings), Nourish (ICMR-NIN framework), Rebuild (guideline exercises + time maths) and family alerts with a separate family view, in English and Hindi.

Version 2 · 10 December 2026.

**Mothers First screens and guides. It never diagnoses.** Test version: the screening rules still need review by a gynaecologist and a psychologist.

## Files
| File | What it is |
|---|---|
| `index.html` | The whole app in one file. Open it in a browser, or publish it. |
| `rules.json` | The screening and score rules, for doctors to review. |
| `src/` | The build kit: the base design (`prototype.html`), the app code (`parts/`; version 2 changes are in `v2.js` and `strings2.js`), `build.py` and four browser tests. |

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
```

See the guide *Mothers First: Code, GitHub and Publishing Guide* (PDF) for the full walkthrough.
