@echo off
cd /d "%~dp0"
if not exist node_modules call npm ci || goto fail
if not exist dist\index.html call npm run build || goto fail
py -3.12 server.py --open
:fail
pause
