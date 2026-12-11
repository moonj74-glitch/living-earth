# Living Earth — Little Wonders (3D playtest 0.5)

A complete replacement of the prior 2D world, movement, visual interface, characters, animal representation, and mission presentation. Continues the existing Living Earth project and the same six lessons, original photo sources, and save history.

## Player experience

A fully 3D nature park with a smooth following camera and animated 3D explorer. Keyboard, tap-to-walk, and touch thumbstick movement. Interact with actual objects in the world; reading stays in the optional field guide.

- Pollinator Meadow: observe the flying 3D monarch and plant two milkweed beds.
- Forest Trail: plant three locally suitable native saplings at prepared sites.
- Animal Care: follow three sets of pawprints and calmly guide the 3D dog home.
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

On November 21, 2026 Jason asked for the planned levels and features to be built. The README's "desert and ice sections are planned later additions" are now real map sections on branch `claude/le-0.6-desert-ice`. This branch is local only: not pushed, merged or deployed. It continues the 0.5.1 candidate (`0483959` plus handoff `e7d4fc5`). The graphics, explorer, camera and controls are unchanged, and so are the 14 earlier activities, their IDs, the walls and the guardrails.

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

## Phone edge labels — 0.6.1 candidate

Continues the 0.6 candidate (`claude/le-0.6-desert-ice`, `38fe8a7`) on branch `claude/living-earth-dec5`, December 5, 2026. Not merged or deployed. Graphics, controls, activities, rewards, photos and the save format (schema 5, `living-earth-regions-v5`) are unchanged.

- Fixes the open item from 0.5.1: in phone portrait, a label pinned to the left or right screen edge could sit right over the explorer. A phone-sized simulation found it at the wetland rain lever and restoration plot, the desert sunny spot and demonstration tray, the garden soil pile, and four places on the sea ice. A pinned label now moves just above the explorer's hat or below the boots, whichever is closer, and stays tappable.
- All `?v=` query strings and the field-guide footer moved to 0.6.1 together.

### Verification for 0.6.1

Run in a Claude Code cloud container (Linux, Node 22.23.5) on the commits recorded in `GPT-CLAUDE-LOG.md`.

- `node --test tests/progress.mjs tests/collection.mjs tests/tools.mjs`: 23/23 passed.
- `node tests/scene.mjs`: 25/25 PASS. The new check walks the wetland, desert and sea-ice activities at 390×844 with labels sized as a phone draws them and asserts that no edge-pinned label covers the explorer (95 pinned labels checked). It fails on the 0.6 source and passes here. Real Three.js geometry with a stub renderer; not a GPU test.
- **Not run here:** `tests/journey.cjs` (this container couldn't download Playwright's Chromium), physical iPhone Safari, audio, real-device performance and Jason's judgment of feel and fun.

**Delivery:** refresh the game screen, or close the old game tab and reopen the updated play link. Keep this reminder with every update.

## Fern, the optional AI friend — 0.6.2 candidate

Branch `claude/living-earth-ai-friend`, from `claude/living-earth-dec5` at `fe3d72c`, December 11, 2026. Not merged or deployed. Graphics, controls, activities, rewards, photos and the save format (schema 5, `living-earth-regions-v5`) are unchanged.

- New `dist/ai-friend.js`: when the game is opened from Jason's own helper program at `http://127.0.0.1` or `http://localhost`, an ✿ button beside Settings opens a chat with Fern, a field-guide friend who answers with the Claude API. Opened any other way, the file makes no request and adds nothing.
- New `tools/ai-friend/`: the helper (`ai_friend.py`, Python standard library plus the `anthropic` package), `Start Fern.bat`, tests and a README with setup, spending caps and the kid-safety rules. The API key is read from `BACKGROUND_ANTHROPIC_API_KEY` on Jason's PC and never reaches the browser.
- All `?v=` query strings and the field-guide footer moved to 0.6.2 together.

### Verification for 0.6.2

Run in a Claude Code cloud container (Linux, Node 22.23.5, Python 3.10, 3.13 and 3.14). The Claude API was never called.

- `node --test tests/progress.mjs tests/collection.mjs tests/tools.mjs tests/ai-friend.mjs`: 31/31 passed (8 new for Fern, with a stand-in page).
- `python -m unittest discover -s tools/ai-friend -p "test_*.py"`: 30/30 passed, with a fake API client and the real HTTP server on a free port; one test sends a request through the installed Anthropic SDK to a mock transport.
- `node tests/scene.mjs`: all PASS.
- **Not run here:** `tests/journey.cjs` (this container couldn't download Playwright's Chromium), Fern against the live API, physical iPhone Safari, and Jason's judgment of feel and fun.
