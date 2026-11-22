@echo off
cd /d "%~dp0" || exit /b 1

if not exist "dist\index.html" goto install
if not exist "node_modules\.bin\vite.cmd" goto install

call ".\node_modules\.bin\vite.cmd" preview --open
if errorlevel 1 (
    pause
    exit /b 1
)
exit /b 0

:install
echo Najpierw kliknij dwukrotnie install-game.cmd, aby przygotowac gre.
pause
exit /b 1
