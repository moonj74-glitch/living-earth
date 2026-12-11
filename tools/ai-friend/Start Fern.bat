@echo off
rem Living Earth with Fern, the optional AI field-guide friend.
rem Uses your Claude API credits. The key comes from the user environment variable
rem BACKGROUND_ANTHROPIC_API_KEY. Fern stops for the day at $2.00 unless you change it below.
cd /d "%~dp0"
set FERN_DAILY_CAP=2.00
echo Starting Living Earth with Fern...
py -3 ai_friend.py --max-dollars-per-day %FERN_DAILY_CAP%
if errorlevel 1 (
  echo.
  echo Fern did not start. Read the message above.
  pause
)
