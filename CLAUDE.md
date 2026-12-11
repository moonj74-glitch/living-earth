# Living Earth · Little Wonders — instructions for Claude Code

This file is the starting point for any Claude Code session on this repository. Read it, then `HANDOFF.md` (current state), then the newest section of `README.md` (what each version added and how it was verified).

## Paired chats

- **GPT side:** the ChatGPT conversation "Living Earth - Work" in Jason's ChatGPT project "Video Games". GPT owns scope and continuity for this game.
- **Oversight:** the ChatGPT conversation "123 - Master Games & Software - Rebuild" coordinates all of Jason's games.
- **Claude side:** whichever Claude Code session is working this repository. Jason asked (December 4, 2026) for most programming to happen on the Claude side and for every change to be pushed to GitHub so GPT can read it.
- **Shared record:** `GPT-CLAUDE-LOG.md`. Each side adds a dated entry saying what it changed, what's next and what it needs from the other. Read the newest entries before editing, and don't overwrite work you didn't make.

## Standing direction from Jason

"I want them finished. Anything we had planned to program, I want it written. I don't want to have to keep testing things to move forward." Build out everything that's planned, run the automated checks yourself, commit and push the work branch. Don't wait on Jason to playtest between steps.

Still needs Jason's own go-ahead: merging into `main`, publishing or deploying anywhere, sharing, purchases or paid services. Jason judges fun and feel; a physical iPhone in Safari is his check.

## Rules that protect the game

- Keep the accepted 3D style, explorer, following camera, movement and controls; all activities, photos, cards and walls; stable activity and doll IDs; and the teaching guardrails (clearer water is never proof it is safe to drink, digging only at marked sites, growth shown as a simplified model, symbolic collectibles stay symbolic).
- Saves: current key `living-earth-regions-v5` (schema 5). Older keys (`living-earth-tools-v4`, `living-earth-collection-v3`, `living-earth-diorama-v2`, `living-earth-field-notes-v1`) are read for migration and never written. Never test with Jason's real saves.
- Source files under `dist/` and most tests use Windows CRLF line endings and long dense lines. Edit by exact string match and keep CRLF. `tests/journey.cjs` stays LF.
- When code changes, bump every `?v=` query string together (in `index.html`, `styles.css` link and every module import) and the version in the field-guide footer in `game.js`.
- Fern, the optional AI friend (`dist/ai-friend.js`, `tools/ai-friend/`): the game must stay exactly as before unless it is opened from the local helper. Never put an API key, a hosted endpoint or any outside address in `dist/`. Fern's instructions live only in `tools/ai-friend/ai_friend.py`; keep the kid-safety rules and the teaching guardrails in them. The key variable is `BACKGROUND_ANTHROPIC_API_KEY`, never `ANTHROPIC_API_KEY`.
- `world.js`, `butterfly-viewer.js` and `tests/smoke.cjs` belong to the retired 2D build. Keep them; don't count `smoke.cjs` either way.

## Checks

- Unit: `node --test tests/progress.mjs tests/collection.mjs tests/tools.mjs tests/ai-friend.mjs`
- Fern's helper: `python -m unittest discover -s tools/ai-friend -p "test_*.py"` (never calls the API)
- Scene simulation: install `@napi-rs/canvas` in a scratch folder, then `CODEX_PRIMARY_RUNTIME_NODE_MODULES=<scratch>/node_modules node tests/scene.mjs`
- Browser journey: serve `dist/` (`npx http-server dist -p 8123 -c-1`), then `node tests/journey.cjs desktop` and `node tests/journey.cjs iphone` (needs Playwright with Chromium).

Report each kind of evidence separately (unit, scene simulation, browser, phone emulation, physical device, Jason's playtest) and tie each result to a commit.

## Delivery reminder

With every updated play link, tell Jason to refresh the game screen, or close the old game tab and reopen it.
