@echo off
cd /d "%~dp0"
node tools\preview.mjs --open
if errorlevel 1 pause
