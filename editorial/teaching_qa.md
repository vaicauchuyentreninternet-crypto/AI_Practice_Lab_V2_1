# Teaching and compatibility QA

## Verified in this environment

- `node --test tests/teaching.test.mjs`: **PASS 7/7**.
- All 800 core questions and 2 supplemental questions have their own teaching schema, at least 3 distinct steps, defined terms, prerequisites, worked example, mistake explanation and 4 option reasons.
- All 216 reference-backed code questions render through a separate escaped code block and no longer use the obsolete free-input instruction. Short inline expressions in natural prose remain allowed.
- Code, terminology and teaching text escape unsafe HTML instead of executing it.
- Practice option explanations respect the saved shuffled A/B/C/D order.
- Search text includes question IDs, code operations and defined terminology.
- Revision-2 and revision-3 files exactly match their SHA-256 manifests.
- Bank resolver preserves revision-2 written answers and revision-3 answer indices while revision 4 uses the new teaching data; unsupported revisions are rejected.
- Revision-1 three-choice data remains unchanged in legacy-options.json.
- `python -m py_compile tests/teaching_browser.py`: **PASS syntax check**.

## Browser behavior — NOT VERIFIED

`tests/teaching_browser.py` is a runnable local-only Playwright suite with 8 behavioral groups:

1. Real practice answer/check, separate code, no teaching before checking, steps/terms afterwards, shuffled letter consistency, and restore after reload.
2. The B191 idxmax question explicitly distinguishes a label from the maximum value.
3. Bank lookup by B039 and by the idxmax operation, including complete teaching.
4. Glossary search, examples, working links to questions, and responsive checks at 390/1440 pixels.
5. Mock-exam navigation lock, hidden teaching before submission, shown review after complete submission, and saved revision/order.
6. Existing no-hint rule after an incomplete mock submission.
7. Revision-1/2/3/4 histories preserve original question text, options, explanations and a deliberately retained 37.5 score.
8. Active revision-1/2/3 sessions restore three-choice, written and four-choice answers respectively.

The browser did not start. `/usr/bin/chromium` exists only as a wrapper; its `/usr/lib/chromium/chromium` executable is missing (exit 127). Known browser/cache/runtime locations were checked and no installed executable was found. A normal `python -m playwright install chromium` attempt without escalation reached the official Playwright CDN but returned HTTP 403 with “Site Unavailable / Unable to access this site”. Repeated retries were stopped. No access controls were bypassed.

**No screenshots were produced.** Expected screenshot filenames, if the suite is run in an environment with a working browser, are `teaching-enumerate-1440.png`, `teaching-enumerate-390.png`, `glossary-enumerate-1440.png`, and `glossary-enumerate-390.png`. They belong in a temporary QA folder, not the final deliverable.

To run later, install an available Playwright Chromium browser or set `CHROMIUM_PATH` to a working binary, then run:

```sh
QA_SCREENSHOT_DIR=/absolute/path/to/qa python tests/teaching_browser.py
```

The browser assertions were not relaxed to claim success. No UI files were modified by this QA task.
