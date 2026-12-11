# Fern, the optional AI field-guide friend

Fern is a talking field-guide friend for Living Earth that uses Jason's Claude API credits. She is **off unless this helper is running**. Opened any other way (GitHub Pages, a file, a phone, another computer), the game is exactly as before and makes no request of any kind.

## How it works

`ai_friend.py` runs on Jason's PC. It serves the game from `dist/` at `http://127.0.0.1:8765/` and answers the game's questions to Fern with the Claude API (model `claude-opus-5-5`, effort low). The API key stays in the helper and never reaches the browser. When the game is opened from that address, an **✿** button appears beside Settings and opens a small chat panel.

## Switching it on (Windows)

1. Install the library once: `py -m pip install anthropic`
2. Add a **user** environment variable named `BACKGROUND_ANTHROPIC_API_KEY` holding an API key from the Claude Console. Don't use the name `ANTHROPIC_API_KEY`: Claude Code on the same PC would then bill your API credits instead of your plan.
3. Double-click `Start Fern.bat` (in this folder). It prints the address; open `http://127.0.0.1:8765/` in your browser yourself. Close the window to stop Fern.

Command-line options: `--max-dollars-per-day` (default 2.00, at most 20), `--per-minute` (questions per minute, default 6), `--port` (default 8765).

## Spending

- Before each question the helper adds the most it could cost (about 4 cents) to today's spending. If that would pass the daily cap, Fern says she needs a rest until tomorrow and nothing is sent. Afterwards the real cost replaces the estimate. A typical question costs well under 1 cent.
- Today's spending is kept in `usage.json` here (ignored by git).
- Server-side fallbacks are on (`fallbacks: "default"`): if Claude declines a question for safety reasons, the API may answer from another model at that model's price. The cap counts that higher price.

## Keeping it safe for kids

- Fern's instructions are fixed in the helper; the game sends only what the child types (300 characters at most), the last six turns and the name of the place on screen. Nothing is saved, and what the child types is never printed or logged.
- Fern keeps to nature and the game, never asks for or repeats personal details, sends worried or hurt kids to a grown-up they trust, says plainly that she is a computer helper, and keeps the game's teaching guardrails (clearer water is never proof it is safe to drink, dig only at marked sites, growth is a simplified model, the dolls and cards are symbolic).
- Replies are shown as plain text, with web addresses removed and length capped.
- Only this computer can connect. A web page from any other site can't use Fern: the helper checks the Host and Origin headers and a per-run token.

## Checks

`python -m unittest discover -s tools/ai-friend -p "test_*.py"` (the API is never called) and `node --test tests/ai-friend.mjs`.
