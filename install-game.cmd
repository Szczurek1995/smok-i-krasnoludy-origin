@echo off
setlocal DisableDelayedExpansion
pushd "%~dp0" || (
    echo Nie udalo sie otworzyc katalogu gry.
    pause
    exit /b 1
)

node --version >nul 2>&1
if errorlevel 1 (
    echo Zainstaluj Node.js 26 lub nowszy z npm i ponownie uruchom ten plik.
    goto failed
)

node -e "if (Number(process.versions.node.split('.')[0]) < 26) { console.error('Wymagany Node.js 26 lub nowszy. Wykryto ' + process.versions.node + '.'); process.exitCode = 1; }"
if errorlevel 1 goto failed

call npm --version >nul 2>&1
if not "%errorlevel%"=="0" (
    echo Nie znaleziono npm. Sprawdz instalacje Node.js i ustawienia PATH.
    goto failed
)

echo Instalowanie zaleznosci gry...
call npm ci --include=dev
if not "%errorlevel%"=="0" goto dependencies_failed
if not exist "node_modules\.bin\vite.cmd" goto dependencies_failed

echo Budowanie gry...
call npm run build
if not "%errorlevel%"=="0" goto failed

echo Gra jest gotowa. Kliknij dwukrotnie game.cmd, aby zagrac.
pause
popd
exit /b 0

:dependencies_failed
echo Nie udalo sie zainstalowac zaleznosci. Budowanie gry zostalo pominiete.
echo Przy bledzie EPERM zamknij terminal gry lub Vite i ponownie uruchom instalator.

:failed
echo Instalacja gry nie powiodla sie.
pause
popd
exit /b 1
