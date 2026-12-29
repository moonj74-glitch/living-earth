# Living Earth — Little Wonders (3D playtest 0.5)

A complete replacement of the prior 2D world, movement, visual interface, characters, animal representation, and mission presentation. Continues the existing Living Earth project and the same six lessons, original photo sources, and save history.

## Player experience

A fully 3D nature park with a smooth following camera and animated 3D explorer. Keyboard, tap-to-walk, and touch thumbstick movement. Interact with actual objects in the world; reading stays in the optional field guide.

- Pollinator Meadow: observe the flying 3D monarch and plant two milkweed beds.
- Forest Trail: plant three locally suitable native saplings at prepared sites.
- Animal Care: follow three sets of pawprints, keep back, and tell the care team where the 3D dog is.
- Frog Pond: compare clear-side and runoff-side water samples, then plant a shoreline buffer near the 3D frog.
- Fungal Grove: examine dry wood, water the log, and observe 3D mushroom growth; excess water changes conditions and can be drained.
- Nature Museum: walk among three physical exhibits showing the living Gulf, the 2010 Deepwater Horizon spill, and long-term restoration.

Completing each activity reveals a physical collectible doll beside the habitat. Pick it up, visit the Collection Cottage, select the doll, and choose one of 18 shelf positions. Occupied positions swap when moving an already placed doll. Rotate dolls and inspect real photographs and facts optionally.

Original stylized 3D creatures and scenery are authored as meshes in `creatures.js` and `earth3d.js`. These are illustrations, not specimen scans. The Gulf guardian turtle is a symbolic museum collectible. No wildlife is captured.

## Source and running

Existing Sites project: `appgprj_6af23a75aca881919d7f874b78e1da14`.
Retained starting source: `main` at `28d494a7345f625eecc902e7918ff7e936dd42cc`.
The separate private GitHub repository was still empty at the last read; it must not be described as holding this source.

Serve `dist/` over HTTP. No build or network runtime dependency. Three.js r158 is bundled locally with its MIT license. Real organism photographs and their source metadata remain bundled. No login inside game code, analytics, paid APIs, advertisements, or player-data transmission.

The old `world.js` and `butterfly-viewer.js` remain in source history/worktree for continuity, but are not loaded by the new game. The entry point loads only the new 3D renderer.

## Save protection

New save key: `living-earth-diorama-v2`. The prior `living-earth-field-notes-v1` key is read for migration and never overwritten. Existing completed habitats unlock their corresponding collectibles. New saves retain partial activities, collectible ownership, shelf placements, rotations, sound and reduced-motion settings.

Export/restore is available in Settings. Entire imports are validated before replacing state; future versions, duplicate dolls, unknown activity IDs and invalid shelf layouts are rejected. A prior snapshot is kept during restore. Unreadable existing saves and cross-tab conflicts block automatic overwrite. Storage write failures leave recoverable in-memory progress and display a backup message.

## Verification checkpoint

- Node syntax checks: pass for new scripts.
- `node --test tests/progress.mjs`: 7 passed; migration, restart, fresh-profile restore, partial lessons, shelf/rotation persistence, invalid/future imports, duplicate prevention, failed writes, prior snapshots and unreadable-save protection.
- Existing managed preview was occupied by another project. It was not stopped or replaced. Browser testing must identify the deployed 0.3 candidate, not the occupied local preview.
- `node tests/scene.mjs`: source simulation passes scene construction (1,174 real meshes), all six physical navigation/activity/collectible routes, display-cottage entry/return, and route planning around the pond. Uses real Three.js geometry and a stub renderer with disposable state. This is not a browser, WebGL, visual, or phone playtest. The simulator uses the primary runtime's `@napi-rs/canvas` for canvas textures.
- The private deployment opens the new `Living Earth · Little Wonders` entry point. The managed Chrome browser cannot create a WebGL context (`GL_RENDERER = Disabled`), so visual and hands-on browser verification remains blocked in that environment. Existing user saves were not touched during this check.
- Perplexity Computer was opened at Jason's suggestion, but required sign-in, which that service restricts from this cloud browser. No Computer task, source upload, or credit spend occurred.
- Native 3D scene export can be inspected offline; such a render is not an in-game screenshot.
- No historical 0.1 or 0.2 browser pass is claimed for 0.3. Phone layout, physical iPhone/Safari play and Jason's visual/movement acceptance remain unverified.

Next acceptance: new visual design is recognizably different, all six activities yield unique physical dolls, shelves survive restart/restore, and Jason judges movement and appearance. Real iPhone/Safari play remains a separate check.

The 0.3.1 candidate adds obstacle-aware tap navigation, portrait shelf-camera fitting, an upright monarch doll, and backup access even when WebGL is unavailable. Versioned asset URLs ensure an existing playtest tab loads the new renderer and interface.


## Accepted direction and expansion 0.4

Jason accepted the 0.3.1 graphics and gameplay on November 10, 2026. Preserve that 3D style, explorer, camera, and movement. Expansion begins from the existing Sites source `main` at `249145f0361ac04fa7afa398b5ad59d3d1142351`; it does not restart the game or adopt the earlier 2D design.

**Delivery reminder:** With every updated play link, tell Jason to refresh the game screen or close the old game tab and reopen it. Versioned asset URLs also help avoid stale code. This is a continuation/delivery preference, not a timed notification.

Six additional in-world activities bring the total to twelve: Nectar Trail, Acorn Nursery, Quiet Care Corner, Leaf-Litter Loop, Dust Bowl Field and River Recovery. New activities follow their related original lesson. Original activities and photos remain available.

Every physical collectible also earns one optional collector card. The card front uses either the existing real species photograph or an original, explicitly illustrated history scene. The reverse carries the ecological lesson and source. The river otter is a symbolic souvenir; no claim is made that a specific otter returned to the Cuyahoga.

### Shelves and pocket

Keep the original 18-position First finds wall and all its saved placements. Earn an additional 18-position wall when collecting the first item of each type: Insects, Plants, Mammals, Amphibians, Fungi, and Ecological history. Seven walls provide 126 positions. The tray always identifies each owned doll as **In pocket** or **On [wall] · shelf [number]**. Moving a doll preserves ownership; incompatible displaced items return to the pocket rather than an incorrect type wall. Cards remain owned when a doll moves to the pocket.

Schema 3 uses `living-earth-collection-v3`. Both former keys are read for migration and retained unchanged. v1 and v2 backup imports are supported; v2's 18 placements retain their original positions. New backups include all 126 positions, partial tasks, the selected display wall, and rotations. Invalid or unearned type-wall arrangements are rejected before replacement.

### New history sources, read November 10, 2026

- USDA NRCS, “After Setting Roots 90 Years Ago, NRCS Continues to Grow Its Conservation Legacy,” April 21, 2025: https://www.nrcs.usda.gov/our-agency/news/after-setting-roots-90-years-ago-nrcs-continues-to-grow-its-conservation-legacy — supports the Dust Bowl's drought/plowing/wind context and conservation practices.
- USDA NRCS, “NRCS History”: https://www.nrcs.usda.gov/about/history/brief-history-nrcs — supports the 1935 Soil Conservation Service date.
- U.S. EPA, “Safe Water Resources Research Milestones”: https://www.epa.gov/research-milestones/safe-water-resources-research-milestones — supports the 1969 Cuyahoga fire and its significance for public attention.
- U.S. EPA, “Cuyahoga River AOC”: https://www.epa.gov/great-lakes-aocs/cuyahoga-river-aoc — supports sustained pollution-control, habitat-restoration, and monitoring work. Current restoration status/numbers are not converted into permanent game claims.

The history activities are simplified, time-compressed teaching models. They do not claim that a player can undo a historical disaster, make water safe by its appearance, or restore a real river instantly. All research links remain in the optional cards. Source facts and deliberate fictional rewards remain separate.

### Expansion verification

- Save/collection checks: `node --test tests/progress.mjs tests/collection.mjs` — 15 passed at the expansion checkpoint.
- Source simulation: `node tests/scene.mjs` — all twelve activity, physical approach, and unique reward paths; collection entry/return; pond route; and portrait shelf-camera geometry pass. Uses disposable state, real Three.js geometry, and a stub renderer. It is not a browser, GPU, phone-emulation, physical-device, or fun test.
- Jason's 0.3.1 acceptance is retained with that build. It is not relabeled as a 0.4 playtest. The cloud browser's previously diagnosed WebGL limitation remains a separate verification limit. No Perplexity Computer task or credit use was authorized/launched for this expansion.

Next player acceptance: find a new reward, see its pocket label, earn its type shelves, place it, open its optional card, then reload and find it in the same position.


## Tools and connected regions — 0.5

Jason accepted the 0.4 direction and requested deeper character actions and connected map sections on November 11, 2026. This continuation starts from native source `main` at `623ae9d833be881948d00f34a692a237fface6d4`. Keep the approved 3D style, explorer, following camera, movement, original twelve activities, pocket/display labels, seven type walls, real photos, cards, and saves.

### New player outcome

Complete the Garden Workshop: fetch the shovel at the shed, equip it, animate digging two marked beds, take and push the 3D wheelbarrow, load soil/compost, deliver and tip it beside the beds, park it, plant seedlings, fetch/equip the watering can, and water the beds. Tools are held visibly. The load appears in the tray. Digging and watering finish before their progress is credited. Marked sites avoid implying indiscriminate digging in habitat. Plant growth is a simplified time-compressed model; ongoing care and local suitability matter. A toolbelt lets players equip/put away tools, park the barrow, or find its saved location if left behind.

A signed Wetlands arch near the museum leads into an independent rectangular wetland map. The player, follow camera, interactions, collision boundaries, and navigation all change to that region; a return sign goes back to the park. The optional Explore menu also lists both regions. The boardwalk contains a repeatable rain demonstration, litter collection, two shovel-prepared restoration plots, reed planting, and an outgoing-water comparison. Water movement/sediment beads visibly change after planting. New garden and wetland collectibles/cards bring the total to fourteen. Finishing the garden introduces tools before the wetland restoration activity unlocks; the region remains explorable before then.

Desert and ice sections are planned later additions, not delivered biomes or inactive doors in this version. One exact next player acceptance: play the garden tool sequence, take the Wetlands route, finish its restoration, and return with both rewards using the existing controls.

### Persistence

Schema 4 / `living-earth-tools-v4` retains owned/equipped tools, current map and position, wheelbarrow region/position/load/attachment, all 126 shelf positions, collectibles/cards, rotations, partial activity tasks, selected wall, and settings. v1/v2/v3 migration and imports are supported. All three old keys remain unchanged. Tool/region/coordinate/attachment validation rejects malformed imports before replacing progress. Reloading and restoring a loaded wheelbarrow in the wetland resumes in the correct region. The cottage returns to the region/location from which it was opened. Exit saves and barrow movement checkpoints persist local progress; storage conflicts/errors continue to protect older data. No actual player data was read or changed during development checks.

### Ecological references read November 11, 2026

- U.S. EPA, Why are Wetlands Important?: https://www.epa.gov/wetlands/why-are-wetlands-important
- U.S. EPA, Functions and Values of Wetlands: https://www.epa.gov/sites/default/files/2021-01/documents/functions_values_of_wetlands.pdf

These support a simplified lesson that wetlands can store/slow water, trap sediment, and provide habitat. Functions vary with site and conditions. The card and sample feedback explicitly avoid treating clearer water as proof of drinking-water safety.

### Verification for this candidate

- `node --test tests/progress.mjs tests/collection.mjs tests/tools.mjs`: 20 passed. Includes v1/v2/v3 migration with originals retained, restart, fresh-profile backup restore, all fourteen rewards/type walls, tools and wheelbarrow prerequisites, loaded barrow/region persistence, invalid import protection, failed writes, and routes around the wetland's own water.
- `node tests/scene.mjs`: all fourteen physical activity/reward paths pass in source simulation; actual Three.js geometry constructs with finite transforms (2,139 meshes at initial construction), old twelve lessons remain playable through their source handlers, digging/watering timers finish, wheelbarrow load/delivery/parking work, portals isolate regions, cottage return and a new world instance resume loaded wetland state. Seven type walls and portrait shelf-camera geometry also pass. Real geometry, disposable state, stub renderer; **not** a GPU/browser/phone or fun test.
- Source syntax and static entry-point/DOM references checked. Shared Chrome's WebGL renderer is disabled; hands-on 3D and physical iPhone/Safari remain untested here. Jason's acceptance of previous graphics/gameplay belongs to those builds.
- Private publication must use the exact pushed commit from the native Sites source. The separate empty GitHub repository is not claimed as its checkpoint. No sharing changes or new chats.

**Delivery:** refresh the game screen or close the old tab and reopen the updated play link. Preserve this reminder with every update.

## Player-path fixes — 0.5.1 candidate

Continues the accepted v0.5 source (`main` at `6b7243d04a5d1805fa7e81826c41605098a0c2ef`, Sites `21eea143b812ac24f51acce4b645d5afae73540e`) on branch `claude/peaceful-clarke-cbcc7p`. Not merged or deployed. Graphics, controls, activities, rewards, photos and save format are unchanged (still schema 4 / `living-earth-tools-v4`).

Found by playing the real WebGL game in headless Chromium (software rendering) at desktop size and in iPhone 13 emulation:

- At the soil pile the guidance panel switched to The Commons ("Head left along the path to Pollinator Meadow") halfway through the garden. Guidance now stays with an activity while the player works beside its objects. A finished activity or a parked wheelbarrow does not take over The Commons.
- Arriving at the museum from Explore showed no Wetlands label. The arch label now shows from farther away and does not take one of the three nearby label slots.
- In portrait the wheelbarrow and the soil ring sat just off-screen, so a phone player had nothing to tap. A nearby object just past the left or right edge now keeps a tappable label pinned to that edge with an arrow. All labels stay fully on screen. Phone labels behind the bottom panels are hidden.
- On phones the toolbelt covered the objective panel. It is now one row (the wheelbarrow button drops its location text on narrow screens; the location stays in its accessible name).
- After collecting the wetland frog nothing said how to get back. The objective now says to follow the boardwalk to the Home Park sign or use Explore the world. The duplicate "WETLAND BOARDWALK · WETLAND BOARDWALK" heading shows once.
- The Commons hint now says to follow the path past the cottage to the monarch, which matches the camera view.
- Asset URLs use `?v=0.5.1` so an open tab loads the new code after a refresh.

### Verification for 0.5.1

- `node --test tests/progress.mjs tests/collection.mjs tests/tools.mjs`: 20 passed.
- `node tests/scene.mjs`: all prior checks pass, plus a new guidance/arch-label regression that fails on the 0.5 source and passes here. Set `CODEX_PRIMARY_RUNTIME_NODE_MODULES` to a folder containing `@napi-rs/canvas`.
- New `tests/journey.cjs` (serve `dist/` on port 8123, then `node tests/journey.cjs desktop` or `iphone`). Using only visible controls in a fresh browser profile, it runs Explore → Garden Workshop (all nine steps) → collect → museum → Wetlands arch → all eight wetland steps → collect → Home Park → reload, and asserts progress at each step, both rewards and reload persistence. On this candidate: desktop (1024×640) PASS and iPhone 13 emulation PASS, all steps, with no page errors. The phone run also asserts that the toolbelt sits below the objective.
- This is browser and phone-emulation evidence on software WebGL at 3–6 fps. Physical iPhone Safari touch, audio, performance and Jason's judgment of feel remain untested. `tests/smoke.cjs` still targets the retired 2D build and is left unchanged as a historical file.

**Delivery:** refresh the game screen or close the old tab and reopen the updated play link. Preserve this reminder with every update.


## Desert Wash and Sea Ice Edge — 0.6 candidate

On November 21, 2026 Jason asked for the planned levels and features to be built. The README's "desert and ice sections are planned later additions" are now real map sections on branch `claude/le-0.6-desert-ice`. This branch was pushed to GitHub on November 21 with Jason's go-ahead. It is not merged or deployed. It continues the 0.5.1 candidate (`0483959` plus handoff `e7d4fc5`). The graphics, explorer, camera and controls are unchanged, and so are the 14 earlier activities, their IDs, the walls and the guardrails.

Planning and review:

- GPT (LE SETUPv5) approved the scope with teaching adjustments, and those are built in.
- Perplexity checked the teaching statements against NPS, FWS and NASA pages.
- Vibe reviewed the save and gating code and the teaching text (LE SETUPv7).

### New player outcomes

- **Desert Wash.** An arch west of the meadow leads to a separate desert map; Explore the world lists it too.
  - A living soil crust sign by the trail is optional. Stepping onto crust off the trail gives feedback, and so does walking within 3 m of the tortoise.
  - Borrow **binoculars** at the ranger station and watch a desert tortoise from a viewing spot on the trail. Never pick one up.
  - Compare an open, sunny spot with a ranger-prepared plot in a palo verde's shade. The prepared plot needs no digging into roots or intact crust. Plant and water a saguaro seedling there; one watering is described as part of a model.
  - At a contained ranger demonstration tray, pour water, place two model rocks, pour again and compare the runoff. The real wash is scenery with a flash-flood sign. The text says no small barrier makes a flash flood safe.
  - Reward: **Saguaro sprout doll** (Plants wall) and an illustrated card.
- **Sea Ice Edge.** An arch east of the pond leads to a separate sea-ice map.
  - Borrow an **ice drill** at the research hut.
  - Lay matching thin white and dark cards on two matched ice blocks under one lamp, so only reflectivity differs. The dark one melts faster.
  - Drill at two marked research stations. Two holes show local variation and cannot establish safe travel.
  - Watch a polar bear by a seal's breathing hole from a protected viewing hut. Open water crosses the whole map, so there is no walking route to the bear.
  - Record findings in the field notebook.
  - Reward: **Polar bear doll** (Mammals wall) and an illustrated card.
- The desert activity unlocks after the wetland, and the ice activity after the desert. Both maps can be explored at any time.
- There are no new walls: 7 walls × 18 = 126 shelf spaces, as before. No new photographs were downloaded; the two new cards are illustrated.

### Persistence

- Saves use schema 5 on `living-earth-regions-v5`.
- The v4 key `living-earth-tools-v4` and the three older keys are read for migration and never written.
- v4 data may not claim desert or ice content, regions or the new tools.
- A backup that lists every step of an activity but not its completion is now marked complete. Before, that activity became unfinishable. Vibe found this; it predates 0.6.
- All `?v=` query strings moved to `?v=0.6` together.

### Sources read November 21, 2026

- NPS, Biological soil crusts: https://www.nps.gov/articles/000/idkt_biosoils.htm
- NPS Joshua Tree, Desert tortoise: https://www.nps.gov/jotr/learn/nature/tortoise.htm
- NPS Saguaro, Saguaro and nurse plants: https://www.nps.gov/sagu/learn/nature/saguaro.htm; growth: https://home.nps.gov/sagu/learn/nature/saguaro-growth.htm
- USFWS, Reversing erosion (rock structures): https://www.fws.gov/project/reversing-erosion-grassland-ranches
- NASA, Arctic albedo feedback: https://mynasadata.larc.nasa.gov/lesson-plans/positive-feedback-arctic-albedo
- NASA, Polar bears and the sea-ice season: https://science.nasa.gov/science-research/earth-science/climate-science/sea-ice/polar-bears-across-the-arctic-face-shorter-sea-ice-season/
- USFWS, Polar bear safety: https://www.fws.gov/Safety-Polar-Bear-Habitat

The activities are simplified, time-compressed models. Ice thickness readings are model values for those stations.

### Verification for 0.6

All on commit `9b2fa32` unless stated otherwise. Windows 11, Node 26.13.1, Playwright 1.65.1 with GPU Chromium, run on November 21, 2026. Each browser run used a fresh profile with disposable data; no real player saves were used.

- **Unit tests:** `node --test tests/progress.mjs tests/collection.mjs tests/tools.mjs` gives 23/23 passed. Coverage includes:
  - v4 → v5 migration that leaves the v4 key byte-identical;
  - v4 data claiming desert, ice or the new tools is rejected;
  - desert and ice restore;
  - open water crossing the whole ice map, with no route to the bear;
  - tap-to-walk routing off the soil crust;
  - inconsistent-backup repair.
- **Scene simulation:** `tests/scene.mjs` gives 24/24 PASS. It covers:
  - both new routes through their park arches;
  - the optional crust sign with step-on feedback;
  - every next desert and ice target within label range of where the explorer stops;
  - a Home Park sign that is labelled from each section's reward, on the far side from the camera;
  - all earlier checks.

  This uses real Three.js geometry with a stub renderer; it is not a GPU test.
- **Desktop browser journey:** `tests/journey.cjs desktop` (1024×640) PASSES with 49 steps. It runs: Garden Workshop → Wetlands → Desert Wash (with a reload in the middle of the desert) → Sea Ice Edge → Home Park with four rewards and four tools → reload → a real export → restore into a fresh profile → restart and compare. No page errors.
- **iPhone 13 emulation journey:** the same route PASSES with 51 steps on `9e1d333`. That commit has the same game code as `9b2fa32`; only the test's arrival waits changed afterwards. The four-tool toolbelt stays below the objective.
- **Bugs the journeys found and fixed:**
  - next targets were out of label range;
  - tap-to-walk crossed soil crust and then warned the player;
  - the return sign was too far from the rewards;
  - a far-end sign's label covered the demonstration tray's label;
  - route-sign labels hid behind the phone's bottom panels.
- **Reviews:** Vibe LE SETUPv7 (code and save safety: one finding, fixed) and LE SETUPv9 (the rewritten teaching text: no findings).
- **Not tested:** physical iPhone Safari touch, audio, real-device performance, and Jason's judgment of feel and fun. `tests/smoke.cjs` still targets the retired 2D build.

**Delivery:** refresh the game screen, or close the old game tab and reopen the updated play link. Keep this reminder with every update.

## Return visits — 0.7 candidate (local)

GPT chose this outcome in LE SETUPv14: "Return and see the care you gave." When a habitat's own activity is complete, the place keeps showing the care given, and one optional sign explains it:

- **Garden Workshop:** native wildflowers around the planted beds, and a monarch that visits.
- **Wetlands:** established reed clumps along the planted edge. The existing sediment model already shows the water slowing.
- **Desert Wash:** the saguaro stays tiny, marked by a stone ring and a growth stake. There is no time jump and no fast growth. Source: NPS, How Saguaros Grow (about 1 to 1.5 inches in the first eight years).
- **Sea Ice Edge:** a field log posts the player's own readings: about 1.5 m at station 1, thinner at station 2.

All of this comes from existing progress. The save schema, keys, activity IDs, controls, collection and 126 slots are unchanged. Every `?v=` is now `0.7`. The signs avoid suggesting instant recovery, guaranteed wildlife, drinkable water, or that measuring repairs the ice.

**Verification (November 22, 2026):** unit 23/23; scene simulation 25/25. The new scene check confirms that partial progress shows no finished scene, that all four signs open after completion, and that reading them grants nothing. A visual check with a disposable save covered the garden, wetland, desert and ice scenes. On November 23, 2026 the browser journeys passed on `02e9abf` (GPU Chromium, fresh profiles, disposable data): desktop 49/49 steps and iPhone 13 emulation 51/51 steps, with no page errors. That commit includes the Vibe LE SETUPv16 fix, which makes the garden monarch pass by only now and then. Still untested: physical iPhone Safari, audio and real-device performance.

## Celebrate your journey — 0.8 candidate (local)

GPT chose this outcome in LE SETUPv19. When all 16 activities are complete, in any order and whether or not every reward has been collected, the Collection Cottage gains:

- bunting across the shelf frame;
- an optional gold **Celebrate your journey** button, with one gentle hint per session.

The button opens a short thank-you panel. It acknowledges what the player did and keeps the sea-ice research separate from habitat care. It claims no real-world impact. If any thank-yous have not been collected, the panel says they are still waiting. The panel can be skipped with Escape, the close button or **Back to my shelves**, and it can be replayed. Closing it returns focus to the button that opened it. The pennants stay still when Reduce motion is on (in the game or the system), and the chime is silent when sounds are off.

Nothing is saved, collected or rearranged. The save schema, keys and IDs are unchanged. Every `?v=` is now `0.8`. GPT asked to stop adding features here until Jason's playtest finds a concrete need. The field journal and ambient sound are deferred.

**Verification (November 24, 2026):**
- unit tests: 23/23;
- scene simulation: 26/26 (no bunting at 15 complete; bunting at 16, in any order);
- Vibe LE SETUPv21 bounded review: no findings;
- manual keyboard check: Enter opens the panel, Escape closes it, and focus returns to the button;
- browser journeys (GPU Chromium, fresh profiles, disposable data, no page errors): desktop 52/52 on `4279844` and iPhone 13 emulation 54/54 on `7e4947c`. In both, the 16th activity is finished in play from a synthetic save, and the celebration opens, is skipped, is replayed and leaves progress unchanged. The first iPhone attempt on `7e4947c` timed out while tapping a moving garden label on a busy PC; the single rerun passed.

Still untested: physical iPhone Safari, audio and real-device performance.

## 0.8.1 bug fixes (local)

A read-only code review found seven player-facing bugs. All seven are fixed, and every `?v=` is now `0.8.1`:

- when saving is blocked (for example, another tab changed progress), the save error toast appears once instead of replacing every lesson;
- Tab no longer escapes the Settings panel past the hidden backup-file input;
- Space on a focused button presses that button instead of acting in the world;
- the system Reduce motion setting is honored in the 3D world as well as the in-game toggle, and reduced motion now also stills the reward figurine bob and spin, the ice-drill spin and the garden monarch;
- the Celebrate button updates after a backup is restored inside the cottage;
- Explore choices and the wordmark say "Finish this action first." during a timed tool action instead of silently doing nothing;
- tap-to-walk works when the player is already standing on desert soil crust (a new unit test covers this; before the fix, 10 of 56 crust starting points had no route).

**Verification (December 4, 2026):** unit tests 24/24; scene simulation 26/26; browser journeys desktop 52/52 and iPhone 13 emulation 54/54, with no page errors.

## Field journal — 0.9 candidate (local)

GPT named this as the next planned feature in LE SETUPv21. It was not built before (0.8 had deferred it). **Find my next discovery** is now the first choice in **Explore the world**. It also appears at the top of the field guide (⌑), because phones hide Explore inside the cottage.

- The journal lists all 16 activities once, grouped as **In progress**, **Not started yet**, **Thank-yous waiting** and **Places you’ve helped**. Each line shows its map area and the same hint the objective bar uses.
- Choosing an activity shows its map area, "You are here" when you are already there, and the next-step hint. Finished habitats with a return-visit sign also say "Come back here to see what your help changed."
- **Show me there** uses the existing Explore travel, leaving the cottage if needed. **Back to journal**, **Back to exploring**, Escape and the close button return to play, with focus back on the world.
- The journal is derived from progress only. It adds no save fields, science or story claims, or levels. The objective text now comes from one shared `hint(id)` function, so the journal and the objective bar cannot disagree. Every `?v=` is now `0.9`.

**Verification (December 5, 2026):** unit tests 24/24; scene simulation 26/26; new focused browser check `tests/journal.cjs` 6/6 on desktop and 6/6 in iPhone 13 emulation (synthetic save, no page errors, saved progress unchanged). By request, the full journey campaign was not repeated for 0.9. It last passed on 0.8.1 (desktop 52/52, iPhone 54/54).

    node tests/journal.cjs desktop      (or: iphone)

## Section N habitats — 0.10 and 0.11 (local)

Two new map sections on branch `claude/le-0.6-desert-ice`, following the desert/ice pattern. All player-facing wording is **DRAFT pending Jason's review**, and both new cards carry `source:null` until a citable source is verified. No new photographs: all art is code-drawn and both dolls reuse existing meshes (monarch, otter), so `PHOTO-CREDITS.md` is unchanged.

- **0.10 Night Sky Hill** (commit `a6a7232`, 17th activity): a Home Park arch leads to a dark-sky hill — dim the pathway lamp, watch night moths, listen for the silent owl, find two constellation markers, record findings at the sky log. Reward: Moon moth doll. Chains after Sea Ice Edge.
- **0.11 Tide Pool** (commit `eee4872`, 18th activity): a Home Park arch leads to an intertidal pool — read the tide chart, watch anemones, count sea stars, watch a shore crab, compare pool water with a runoff channel (River Recovery tie-in), and return an overturned rock to its marked spot. Reward: Tide pool otter doll. Chains after Night Sky Hill. Every `?v=` moved to `0.11` together.

Save schema, keys and activity IDs are unchanged; old saves load without migration (subset-checked validation, proven by `tests/nightsky.mjs` and `tests/tidepool.mjs`).

**Verification (habitat commit `eee4872`; review follow-up `9c5160b`, parent re-checked 2026-12-19 non-browser):** unit tests 36/36; scene simulation 28 PASS including the full Tide Pool physical route. Commit `eee4872` records the desktop browser journey complete (rc=0) with the 18-activity finale; it was not re-run in the non-browser review batch, which fixed a stale hardcoded activity count in `tests/journal.cjs` (16 → dynamic `IDS.length`) without re-running it (browser hold). Still untested: physical iPhone Safari, audio, real-device performance, and Jason's review of the DRAFT wording.

## Section N defect fix — 0.12 (local)

Two defects found by GPT's browser review of Night Sky Hill, both fixed without touching any held player-facing wording:

- **Region detail titles were lost.** `game.js` merged the Night Sky and Tide Pool detail exports with a flat `Object.assign`, so their `{title,description,actions,prompts}` fields landed at the root of `details` instead of `details.nightsky` / `details.tidepool`, and Tide Pool overwrote Night Sky's fields. The merge is now keyed: `Object.assign(details,expansionDetails,fieldDetails,biomeDetails,{nightsky:nightskyDetails,tidepool:tidepoolDetails})`. New `tests/details.mjs` evaluates the real merge snippet with the real exports and fails if either region's title is missing.
- **Stale-save overwrite guard.** `progress.js` `writeProgress`/`importProgress` now accept an `expectedRaw` and throw `error.code='save-conflict'` when the stored bytes have changed since the tab loaded, preserving current bytes and backups. `game.js` tracks the loaded revision, saves with `{expectedRaw:revision}`, shows a DRAFT-marked conflict notice, and the cross-tab `storage` listener routes through the same conflict path instead of silently reloading. `tests/progress.mjs` covers the revision round-trip and stale write/import refusal.

Every `?v=` moved to `0.12` together (46 occurrences across `dist/` and `tests/`). Save schema, keys and activity IDs are unchanged.

**Verification (0.12, non-browser):** `node --test tests/progress.mjs tests/collection.mjs tests/tools.mjs tests/nightsky.mjs tests/tidepool.mjs tests/details.mjs` → 40/40 pass; scene simulation 28 PASS including the full Tide Pool route. Pre-fix proof: the new tests failed 4/12 before the fix (missing keyed details, missing revision, stale-write acceptance). Browser `journey.cjs`/`journal.cjs` re-run status is recorded in HANDOFF.md.
