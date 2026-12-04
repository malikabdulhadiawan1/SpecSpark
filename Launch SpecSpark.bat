@echo off
cd /d "%~dp0"
if not exist "dist\index.html" (
  echo Building SpecSpark UI...
  call npm.cmd run build
)
start "" cmd /c "npx.cmd electron ."
