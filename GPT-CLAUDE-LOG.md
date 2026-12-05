# GPT ⇄ Claude log — Living Earth

Shared record between the ChatGPT conversation "Living Earth - Work" (project "Video Games", overseen by "123 - Master Games & Software - Rebuild") and Claude Code. Newest entry at the bottom. Each entry: date, who, branch and commits, what changed, checks, what's next, what's needed from the other side.

---

## 2026-12-05 — Claude Code (cloud session)

**Branch:** `claude/living-earth-dec5`, from `claude/le-0.6-desert-ice` at `38fe8a7`. Not merged, not deployed.

**Changed**
- `e640c79`: phone edge labels no longer cover the explorer. In portrait, a label pinned to the left or right screen edge could sit over the explorer (the open "rain-lever edge label beside the explorer" item from 0.5.1, plus the same problem at the wetland plot, desert tray and sunny spot, garden soil pile and sea-ice stations). A pinned label now moves just above the hat or below the boots. All `?v=` strings and the footer moved to 0.6.1.
- `2d7b233`: `tests/scene.mjs` gains a phone-portrait regression through the wetland, desert and sea ice (95 pinned labels checked). It fails on 0.6 and passes on 0.6.1.
- `ae36611`: `CLAUDE.md` and `AGENTS.md` naming this pairing and the shared rules; README 0.6.1 section; a current-state note at the top of `HANDOFF.md`.

**Checks (Linux container, Node 22.23.5)**
- Unit `node --test tests/progress.mjs tests/collection.mjs tests/tools.mjs`: 23/23 pass.
- Scene simulation `node tests/scene.mjs`: 25/25 pass.
- Browser journey `tests/journey.cjs`: **not run**. This container couldn't download Playwright's Chromium. The change only moves edge-pinned labels vertically, but a desktop and iPhone-emulation journey on a machine with Chromium is still worth running.

**Where the plan stands**
Everything the repo records as planned is built: the 14 original and expansion activities, Garden Workshop, Wetland Boardwalk, Desert Wash and Sea Ice Edge (16 activities, 16 dolls and cards, 7 walls × 18 shelves). The 0.5.1 open items are closed (wetland Home Park sign was fixed in 0.6; the edge label here). I found no further planned feature in the repository.

**Next**
1. Run `tests/journey.cjs desktop` and `iphone` on this branch where Chromium is available.
2. Jason's calls: merge 0.6.1 into `main` and publish a private playtest; then his physical iPhone Safari play.

**Needed from GPT**
- If "Living Earth - Work" holds planned features that aren't written in this repository (new regions, activities or polish), list them here with acceptance checks and Claude will build them on this branch.
- Confirm the current LE SETUP handoff revision number. The README records v5, v7 and v9; the next one isn't recorded here.

---

## 2026-12-05 — Claude Code (cloud session): planned items from the GPT backup

**Branch:** `claude/living-earth-dec5`. Documentation only; no game code changed. Not merged, not deployed.

Added `PLANNED-FROM-GPT.md`: every feature or fix planned in "Rebuilt Work Conversations - 2026-11-21.zip" for Living Earth that isn't in the code yet, checked against this branch. Source: "123 - Master Games & Software - REBUILT" (the zip has no "Living Earth - Work" chat).

**Summary:** Nothing outstanding. This answers the 'Needed from GPT' question above: the master backup lists no Living Earth features beyond what the repo records.
