LE SETUPv3
This goes to the new Living Earth local Claude Code chat

# Living Earth — handoff to a local programming chat

Begin your reply with: **Received by: [your actual AI/tool name]**. Then confirm in a few lines that you can read the repository and that you see the commit listed under "Where the source is." If anything below can't be read or reached, say so plainly. Don't claim access you don't have.

This document is self-contained. It moves Living Earth development from a Claude Code **cloud** session to a Claude Code chat on Jason's own computer. It replaces nothing in the repository's README; it summarizes it and adds the current state.

---

## 0. Current state (updated December 19, 2026, by the local Vibe Code review chat)

Sections 1–9 below are the original LE SETUPv3 handoff and are kept as history. Where they differ, this section and the README are current.

- **Branch:** `claude/le-0.6-desert-ice`, local clone at `C:UsersjasonClaude-Plugin-Testliving-earth`, `core.autocrlf=false`.
  - Pushed to GitHub with Jason's go-ahead: `38fe8a7` (0.6); 2026-12-19 review pushes verified live through `df86f2f` (0.10/0.11 docs).
  - Local only after that: 0.7, 0.8, 0.8.1, 0.9 were superseded by the pushed line; 0.12 (details/save-guard fix, this batch) is local until pushed. Not merged, deployed or published.
- **0.14.9 (December 28, 2026, Claude, claude-opus-5-6; branch `claude/20261228-px13-joined`, on 0.14.8):** 25 of the 28 repairs of Perplexity's job 13 are joined: two undo copies, newer files, the same backup twice, imports that arrive late, garden tools, the log's moisture, the parked barrow, hints, a failed start, lost graphics, map keys, and focus and announcements. Left out: repair 1's waiting line for saves (with it, a change made just before closing the tab was lost in 3 of 4 tries; saves happen at once again, and another window's change is still caught and offered as Keep both), and repairs 26 to 28, which would have made the new version wait. Test: `tests/closing.cjs`.
- **0.14.8 (December 28, 2026, Claude, claude-opus-5-6; branch `claude/20261228-safe-with-dogs`, on 0.14.7):** words only, from Perplexity's review (job 13). Animal Care told a child to approach a dog they do not know and guide it home. Now: stay back and tell the care team; a trusted grown-up for a real dog. Also corrected: measuring ice needs a small hole, roots help hold a bank but a flood can still wear it away, frogs call on many warm, damp nights, and wildflower seeds sprout after enough rain. Steps, scores and saves are as before. Test: `tests/paidcheck.mjs`.
- **0.14.7 (December 27, 2026, Claude, claude-opus-5-6; branch `claude/20261226-living-earth-facts`, on 0.14.6, not published):** what Perplexity's independent review of 0.14.6 left, given to this seat by GPT. The tide pool card and the "rocks back" answer now tell a real visitor to leave the rocks alone; "much of it" factory waste became "including", because the source gives no share. The sources are in `HABITAT-SOURCES.md`. The wash test now reads each of the five warnings by itself. Words and tests only; steps, scores and saves are as before. The tide pool words are still DRAFT until Jason reads them.
- **0.14.6 (December 26, 2026, Claude, claude-opus-5-6; branch `claude/20261226-living-earth-facts`, on 0.14.5, not published):** words only, from the fact check of December 26. Every line about desert washes now says that a flood can come under a blue sky, from storms near or upstream; before, it said only to stay out "in storms" (NPS, Zion and Joshua Tree flash flood pages). The tide pool card no longer says that street runoff is the same kind of pollution that harmed the Cuyahoga, which was much of it factory waste and sewage (NPS, Cuyahoga). The save has not changed.
- **0.14.5 (December 26, 2026, Claude, claude-opus-5-6; branch `claude/20261226-living-earth-0145`, on 0.14.4, not published):** the repairs from the code check of December 26. When the 3D stops and nothing could be saved, the page says so and points to the backups (before, it said the progress was saved). The six newer collector cards have pictures of their own; before, each showed the Gulf oil rig and turtle. A log drained dry again gets the right hint. **Find my next discovery** opens on a device without 3D. **Keep both** can't leave delivered soil in the barrow. An offline copy is never overwritten one file at a time. Two findings were about `dist/world.js`, the old 2D park that nothing loads; `earth3d.js` does not have those faults. The save format is unchanged. Tests: `tests/paidcheck.mjs`, `tests/paidcheck.cjs`.
- **0.14.4 (December 25, 2026, Claude, claude-opus-5-6; branch `claude/20261225-tip-below-name`, on 0.14.3, not published):** the PC seat found that 0.14.3 still covered the third line of the name on Windows. Georgia, which Windows and iPhones have, is wider than the letters used here, so the name takes three lines there and two here. On a phone the first tip, the other-window notice and the backup reminder now start below the measured end of the name (`belowName` in `dist/game.js`). `tests/first-tip.cjs` tries Georgia's widths and wider letters as well (73 checks; the old version fails 8 of the first 55 the same way as on Windows).
- **0.14.3 (December 25, 2026, Claude, claude-opus-5-6; branch `claude/20261225-first-tip-clear`, on 0.14.2, not published):** the first tip and the other-window notice no longer lie over the name of the place. `dist/styles.css` only, plus the `?v=` numbers. Test: `tests/first-tip.cjs` (19 checks; 9 fail on 0.14.2).
- **0.14.2 playtest (December 24, 2026, Claude, claude-opus-5-6; branch `claude/20261224-living-earth-undo-copy`, on 0.14.1, not merged or published):** when a restored backup is refused by a full browser storage, the older undo copy goes back to what it was; before, it was lost although the collection itself stayed. Test in `tests/progress.mjs`. (Codex, Round 6 rerun.) The scene test also runs on any computer now.
- **0.14.1 playtest (December 24, 2026, Claude, claude-opus-5-6; branch `claude/20261224-living-earth-offline`, on 0.14.0, not merged or published):** after one visit to the website the park opens without a connection, on a very slow one (after 3 seconds) and while the website is busy. `dist/sw.js` keeps the game's own files and nothing else; **publish it beside `index.html`** (without it the game runs as before). It asks the website first, so a new version shows at the first visit, and a half-published version never replaces the whole copy kept before. Saves are not touched. It does not need changing when the game does; keep changing every `?v=` together. On this computer's own address it starts only with `?offline-test` in the address. `tests/offline.cjs`: 11 checks. Not checked: Safari, a real iPhone, the real website.
- **0.14.0 playtest (December 23, 2026, Claude, claude-opus-5-6; branch `claude/20261223-december14-repairs-in-source`, not merged or published):** the nine December 14 repair commits of the public copy (`play-living-earth`, `claude/grev-fixes-v1`, 0.8.1-0.8.3) are now in this source, on top of `81185ef`. Where the two lines differed: an unreadable save is copied aside exactly and checked before a fresh start; a save from a newer version still blocks; two windows get "Keep both"; restoring a backup works even when the browser cannot store. Joining them showed four things to repair on phones: only the buttons of the backup reminder catch taps, because its words could cover a travel sign; the task card had grown to twice its height with the larger text and slid under the tools, so it is compact now; place labels stop above where the card really is; and when two things to do stand close together, the farther label moves up so both can be tapped. Check: `node tests/december14.cjs` (7 of its 10 checks fail on `81185ef`), and `tests/journey.cjs` on desktop and iPhone size. The separate `claude/living-earth-ai-friend` branch is not included.
- **Built since 0.5.1:**
  - **0.6:** the planned Desert Wash and Sea Ice Edge sections, the binoculars and ice-drill tools, and two dolls and cards (16 activities in all). Saves use schema 5 on `living-earth-regions-v5`; v4 and older keys are only read.
  - **0.7:** return visits. Each finished habitat shows the care given, with one optional note.
  - **0.8:** a finale. Once all 16 activities are complete, the cottage gets bunting and an optional, replayable **Celebrate your journey** thank-you.
  - **0.8.1:** seven player-facing bug fixes from a code review (see README).
  - **0.9:** the field journal, **Find my next discovery** (GPT LE SETUPv21), in Explore and the field guide. It is derived from progress only and saves nothing.
  - **0.10:** Night Sky Hill (17th activity, commit `a6a7232`): dim the pathway lamp, watch night moths, listen for the silent owl, find two constellation markers, record findings at the sky log; Moon moth doll (reuses the monarch mesh). Chains after Sea Ice Edge. Wording DRAFT pending Jason's review; card `source:null`.
  - **0.11:** Tide Pool (18th activity, commit `eee4872`; 18 activities in all): read the tide chart, watch anemones, count sea stars, watch a shore crab, compare pool water with a runoff channel, return an overturned rock; Tide pool otter doll (reuses the otter mesh). Chains after Night Sky Hill. Wording DRAFT pending Jason's review; card `source:null`. No new photos; all art code-drawn, `PHOTO-CREDITS.md` unchanged.
  - **0.12:** defect fix (this batch, commit pending): keyed `details.nightsky`/`details.tidepool` merge in `game.js` (the flat `Object.assign` had dropped Night Sky's region title and let Tide Pool overwrite its fields — found by GPT's browser review); stale-save guard — `writeProgress`/`importProgress` accept `expectedRaw` and throw `error.code='save-conflict'` rather than overwriting another tab's newer bytes; `game.js` tracks the loaded revision and routes the cross-tab `storage` listener through a DRAFT-marked conflict notice. New `tests/details.mjs`; two new `tests/progress.mjs` tests. No player-facing wording changed except the DRAFT-marked conflict message.
  - All `?v=` are `0.12` (46 occurrences across `dist/` and `tests/`, moved together).
- **Every planned level and feature on record is built.** GPT (LE SETUPv19) held further features until Jason's playtest; LE SETUPv21 then released the field journal, now built. Ambient sound stays held.
- **Evidence:** 0.8.1 journeys desktop 52/52 and iPhone 54/54; 0.9 unit 24/24, scene 26/26, `tests/journal.cjs` 6/6 desktop and iPhone. **Current (0.12, this batch, non-browser):** unit 40/40 (`node --test tests/progress.mjs tests/collection.mjs tests/tools.mjs tests/nightsky.mjs tests/tidepool.mjs tests/details.mjs`), scene simulation 28 PASS including the full Tide Pool route. Pre-fix proof: the new tests failed 4/12 before the fix (missing keyed details, missing caller revision, `readProgress.revision`, stale-write acceptance). Browser re-run on 0.12 (2026-12-19, desktop): `tests/journey.cjs` 52 PASS, 0 FAIL, rc=0 ("desktop journey complete"); `tests/journal.cjs` 6 PASS, 0 FAIL, rc=0 (confirms the dynamic-count fix against 18 activities in a real browser); plus a focused browser probe (le-details-probe.js, scratch) that loads the nightsky and tidepool regions from valid saves and reads the objective bar: titles "Read the night sky" and "Care for a tide pool" both render, chain messages correct, no page errors - GPT's missing-detail-title bug verified fixed in a real browser. **Previous (0.11; habitat commit `eee4872`, review follow-up `9c5160b`):** unit 36/36, scene 28 PASS; commit `eee4872` records the desktop browser journey complete rc=0 with the 18-activity finale. `tests/journal.cjs` had a stale hardcoded count (16) that would now fail; fixed to a dynamic `IDS.length` check in that review and verified against the rendered template non-browser. **Earlier evidence on 0.8 (`4279844`):**
  - unit tests: 23/23;
  - scene simulation: 26/26;
  - browser journeys: desktop 52/52 (`4279844`) and iPhone 13 emulation 54/54 (`7e4947c`), no page errors;
  - Vibe reviews: LE SETUPv7, v9, v16, v21 and v23 (findings fixed or answered).
- **Still untested:** physical iPhone Safari, audio, real-device performance, and Jason's judgment of fun.
- **Next (needs Jason):**
  - decide whether to push 0.7 and 0.8;
  - merge and publish a private playtest;
  - play on a physical iPhone in Safari.
- **Handoff codes:** the next new one is **LE SETUPv24**.

## 1. What we're building

**Living Earth · Little Wonders** is Jason Moon's 3D browser nature game for general players, kids included. You walk an explorer around a small stylized park, help real habitats through hands-on activities, and earn a collectible doll and collector card for each one. Then you arrange the dolls on shelves in your Collection Cottage. Learning happens by doing things in the world. Reading is optional, in a field guide and on the cards.

- **Style (accepted by Jason, keep it):** soft low-poly 3D, cream/green palette, an animated explorer in a straw hat, a smooth following camera. Original meshes, not specimen scans. Real organism photographs appear only in the field guide and cards, with credits (`PHOTO-CREDITS.md`).
- **Controls:** WASD/arrows, tap or click the ground to walk, tap a world label to walk to that object and use it, E or Space to interact, a touch thumbstick on phones, and an "Explore the world" menu that jumps to any place.
- **Content now (14 activities, 14 dolls, 14 cards):**
  - Original six: Pollinator Meadow (watch the monarch, plant milkweed), Forest Trail (plant three native saplings), Animal Care (follow pawprints, guide the dog home), Frog Pond (compare water samples, plant a shoreline buffer), Fungal Grove (dry log → water → mushrooms; overwatering can be drained), Nature Museum (Gulf, 2010 Deepwater Horizon spill, restoration).
  - Expansion six (0.4): Nectar Trail, Acorn Nursery, Quiet Care Corner, Leaf-Litter Loop, Dust Bowl Field, River Recovery (the Cuyahoga). History activities are simplified, time-compressed teaching models. Sources are in the README.
  - Tools and regions (0.5): **Garden Workshop.** Borrow the shovel, equip it, dig two marked beds, take and push the wheelbarrow, load soil/compost, tip it by the beds, plant seedlings, borrow the watering can, water. **Wetland Boardwalk** is a separate map reached by the Wetlands arch near the museum. There you pull the rain lever, clear two pieces of litter, dig two plots with the shovel, plant reeds and compare the outgoing water. The wetland activity unlocks once the garden is done; the map is explorable before that.
- **Collection:** 7 walls × 18 shelf spaces = 126. The "First finds" wall is always available. One wall per type (Insects, Plants, Mammals, Amphibians, Fungi, Ecological history) unlocks with your first doll of that type. The tray shows every doll as "In pocket" or "On [wall] · shelf [n]."
- **Teaching guardrails already built in:** clearer-looking water is never presented as proof it's safe to drink. Digging only happens at marked sites. Plant growth is shown as a simplified model. The Gulf turtle and the river otter are symbolic collectibles. Keep these.
- **Planned later, not built (at the time):** desert and ice sections. They were built in 0.6 (see section 0).

## 2. Where the source is

- **Repository (private):** `https://github.com/moonj74-glitch/living-earth`
- **Work branch:** `claude/peaceful-clarke-cbcc7p`. The latest work commit is `048395940bd0a7b617c38640cbf9481545012539` (0.5.1 candidate). This handoff file is added in the commit right after it on the same branch.
- **main:** `2ac417817c4edb15c3f3ade7e24e73202c0a60e3`. It holds the accepted **v0.5** source (`6b7243d…`, imported from the original Sites project commit `21eea143b812ac24f51acce4b645d5afae73540e`) plus a coordination note. `SOURCE-CHECKPOINT.json` lists SHA-256 hashes for every v0.5 file. All 31 matched when checked on 2026-11-11.
- **Original hosting project:** OpenAI Sites project `appgprj_6af23a75aca881919d7f874b78e1da14` (`.openai/hosting.json` serves `dist/`). The private 0.5 deployment was published from there. Its exact address isn't recorded in the repo, so treat it as **unverified** until GPT or Jason supplies it.

**Get it locally (Windows, macOS or Linux):**

```bash
git clone https://github.com/moonj74-glitch/living-earth.git
```

```bash
cd living-earth
```

```bash
git checkout claude/peaceful-clarke-cbcc7p
```

## 3. The three versions (keep them separate)

| Record | What | Where | Status |
|---|---|---|---|
| Accepted / deployed | v0.5 | `main` (`6b7243d` source), private Sites deployment | Jason accepted the 0.3.1 graphics and gameplay and the 0.4 direction. 0.5 is the current private playtest. Its address is unverified. |
| Development candidate | 0.5.1 | branch `claude/peaceful-clarke-cbcc7p`, commit `0483959` | Player-path fixes (section 6). **Not merged, not deployed.** |
| Jason's physical-device play | none yet on 0.5 or 0.5.1 | his iPhone, Safari | The pending next check (section 8). |

## 4. How it's built

A plain static site: no build step, no npm runtime dependencies, no network calls, no login, analytics, ads or paid APIs. Serve `dist/` over HTTP, because ES modules won't load from `file://`.

```bash
npx http-server dist -p 8123 -c-1
```

Then open `http://localhost:8123/index.html`.

`dist/` modules:

- `index.html`: the entry point. Loads `vendor/three.min.js` (Three.js r158, MIT, bundled) and `game.js?v=0.5.1`.
- `game.js`: the UI layer. Objective panel, toolbelt, toasts, Explore menu, cottage tray, cards, field guide, settings, backup export/import, save calls.
- `earth3d.js`: the `EarthWorld` class. Scene, camera, movement, tap-to-walk, world labels, regions, cottage room, places list, `updatePlace()` (which place's guidance shows).
- `creatures.js`: the authored low-poly meshes (explorer, animals, trees, dolls).
- `expansion.js`: the six 0.4 activities. `workshop.js`: the garden, wheelbarrow, wetland and tools in the world.
- `tools.js`: tool rules. `regions.js`: map bounds, water and buildings per region. `navigation.js`: A* tap-to-walk routing.
- `collection.js`: the catalog, shelves and placement rules. `progress.js`: the save schema, validation, migration, import/export. `data.js`: species facts and photos.
- `assets/`: five real photographs. `world.js` and `butterfly-viewer.js` are the **retired 2D build**. They're kept for history, not loaded, and shouldn't be deleted.

**Saves:** key `living-earth-tools-v4`, schema 4. The older keys `living-earth-collection-v3`, `living-earth-diorama-v2` and `living-earth-field-notes-v1` are read for migration and **never overwritten**. Imports are fully validated before anything is replaced. Unreadable saves and changes from another tab block automatic overwrite. Failed writes keep progress in memory and prompt a backup. Backups export as `Living-Earth-Collection.json` from Settings. Never test with Jason's real saves. Use a fresh browser profile or disposable data.

## 5. Tests and how to run them

From the repo root (Node 22 was used):

```bash
node --test tests/progress.mjs tests/collection.mjs tests/tools.mjs
```

Expect 20 passing: migration, restart, restore, rewards, tools, wheelbarrow, invalid-import protection and failed writes.

`tests/scene.mjs` is a source simulation with real Three.js geometry and a stub renderer. It needs `@napi-rs/canvas` installed somewhere, with the env var pointing at that folder's `node_modules`. Example (in a scratch folder outside the repo):

```bash
npm install @napi-rs/canvas
```

Then, from the repo (use `set` on Windows cmd or `$env:` in PowerShell):

```bash
CODEX_PRIMARY_RUNTIME_NODE_MODULES=/path/to/scratch/node_modules node tests/scene.mjs
```

Expect 21 `PASS` lines, including all 14 activity routes and the new guidance and arch-label regression.

`tests/journey.cjs` is a real-browser playthrough using only visible controls: Explore → full Garden → collect → museum → Wetlands arch → full wetland → collect → Home Park → reload. It asserts each step, both rewards and reload persistence. It needs Playwright with Chromium and the server above running:

```bash
node tests/journey.cjs desktop
```

```bash
node tests/journey.cjs iphone
```

Set `JOURNEY_SHOTS=<folder>` to save screenshots. In the cloud container, headless Chromium rendered WebGL in software at 3–6 fps, and each run took about 20 minutes. On a real computer with a GPU it should be much faster.

`tests/smoke.cjs` targets the **retired 2D build** and will fail. It's left unchanged as a historical file. Don't count it either way.

## 6. What happened in the cloud session (2026-11-11 to 11-16)

1. **Setup (LE SETUPv1):** the repo, the v0.5 checkpoint and all 31 file hashes were verified. The session was named "Living Earth - Work."
2. **Jason authorized improvements while GPT was down.** For the first time, an environment could render the actual WebGL game. Playing the 0.5 garden → wetland journey at desktop size and in iPhone 13 emulation turned up these problems, all fixed in 0.5.1:
   - At the soil pile the guidance switched to "The Commons — Head left…" mid-garden. Guidance now stays with an in-progress activity near its objects. A finished activity or a parked barrow doesn't take over The Commons.
   - Arriving at the museum showed no Wetlands arch label. Route-sign labels now show from farther away and don't take one of the three nearby label slots.
   - Phone portrait: the wheelbarrow and the soil ring were just off-screen, so there was nothing to tap. Nearby objects past the left or right edge get a tappable label pinned to that edge with an arrow. All labels are kept fully on screen, and phone labels behind the bottom panels are hidden.
   - The phone toolbelt covered the objective panel. It's now one row, and the wheelbarrow button drops its location text on narrow screens (the location stays in its accessible name).
   - After the wetland reward nothing said how to get home. The objective now names the Home Park sign or Explore the world. The duplicate wetland heading shows once.
   - The Commons hint said "head left," which didn't match the camera view. It now says to follow the path past the cottage.
   - Asset query strings went from `?v=0.5` to `?v=0.5.1` so open tabs pick up the new code.
3. **Evidence on commit `0483959`:** unit tests 20/20, scene simulation all 21 pass (the new regression fails on 0.5 and passes on 0.5.1), and the browser journey PASSES at desktop 1024×640 and in iPhone 13 emulation with no page errors. **Not tested:** physical iPhone Safari touch, audio, real-device performance, and Jason's judgment of feel and fun.
4. The README has a "Player-path fixes — 0.5.1 candidate" section recording all of this.

## 7. Working rules for this project

These come from Jason's Game Creation and Development Guide (VG WORKFLOWv2) and the project's coordination note.

- **Roles:** GPT (ChatGPT Work) owns scope and continuity. Claude Code builds one authorized player outcome at a time. Vibe (Mistral) independently reviews a pinned commit. Jason sets creative direction and judges fun.
  - GPT Work chat: https://chatgpt.com/c/6af3af78-3824-83e8-9695-62321abb8036
  - Vibe Code chat: https://chat.mistral.ai/code/01a1b2d2-6274-7558-92ea-ff2017b9c6c0/01a1cadf-4ad6-765f-a639-f56ad0fa56fa
  - Previous Claude Code cloud chat: https://claude.ai/code/session_01HCfh3uj8A5uxQGUVVRcVCj
- **Authority:** moving to this chat doesn't by itself authorize merging into `main`, deploying, publishing, sharing, purchases, paid API use or extra chats. Each needs Jason's explicit go-ahead. A review request is read-only. STOP or WAIT halts new work. If a native approval, sign-in or permission blocks you, say **ACTION REQUIRED** with the exact control, right away.
- **Preserve:** the accepted 3D style, explorer, camera, movement and controls; all 14 activities, photos, cards and walls; stable activity and doll IDs; the save keys and migrations; and the teaching guardrails above. Never overwrite the old save keys. Never use Jason's real player data in tests.
- **Small loop:** one player outcome, concrete acceptance checks, then implement, verify (unit + scene + journey where relevant), commit to a work branch, and report. Report pass/fail/skipped exactly and tie every result to a commit. Code review, browser tests, phone emulation, a physical iPhone and Jason's playtest are **different kinds of evidence**. Never call one another.
- **Delivery reminder for every new play link:** tell Jason to refresh the game screen, or close the old tab and reopen it. When code changes, bump every `?v=` query string together, in `index.html` and in every module import, so no module loads twice under two versions.
- **Handoff format:** every handoff ends with the complete copyable prompt or the file location at the bottom of the reply, followed by two short lines: the project code and revision (this document is **LE SETUPv3**; the next new handoff is **LE SETUPv4**), then "This goes to [exact recipient]." A received handoff begins with "Received by: [name]."

## 8. Where we are and the next step

- **Stage:** the 0.5.1 candidate is built and checked in browser and emulation. It's waiting on a decision and a physical-device check.
- **Next action (needs Jason's or GPT's go-ahead):** decide whether to merge `0483959` into `main` and publish a private 0.5.1 playtest. Then Jason plays on a **physical iPhone in Safari**: Garden Workshop → Wetlands arch → wetland restoration → back to Home Park with both rewards → close the tab, reopen, and confirm both rewards and the wheelbarrow's location are still there. Also note how the new edge labels and the one-row toolbelt feel.
- **Open, smaller items (only if authorized):** the wetland's "← Home Park" sign is out of view from the far end, so it relies on the objective text. On phones the rain-lever edge label can sit beside the explorer. `tests/smoke.cjs` is stale.

## 9. Gotchas learned the hard way

- Source files use **Windows CRLF line endings.** Keep them; a careless rewrite turns a 3-line change into a whole-file diff.
- Most JS is dense, with long lines. Edit by exact string match, not by line number.
- Playwright's `hasText` is a case-insensitive *substring* match. "Collect" also matches "Enter collection cottage." `tests/journey.cjs` uses anchored regexes for this reason.
- Tool actions (dig, water) run on a timer that advances per rendered frame (capped at 0.045 s per frame). At very low fps they take longer in wall time, so tests should wait for the game's feedback rather than for fixed delays.
- World labels show only for the three nearest active objects within range. Route signs are exempt.
- This is a private repo. Keep personal details and saves out of commits and logs.

LE SETUPv3
This goes to the new Living Earth local Claude Code chat
