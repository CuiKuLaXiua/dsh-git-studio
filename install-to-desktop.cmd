@echo off
setlocal EnableExtensions

REM ============================================================
REM  dsh-git-studio - DeepSeek Harness Desktop installer (dev link mode)
REM
REM  Same install shape as dsh-quota-widget: link this source dir
REM  into the desktop profile with pnpm's "link:" protocol instead
REM  of copying a tarball. After editing src/, run "npm run build"
REM  and restart the desktop app. No reinstall needed.
REM
REM  Usage:
REM    1. Build first:  npm run build
REM    2. Fully quit DeepSeek Harness Desktop - tray icon, Quit
REM    3. Double-click this script
REM    4. Reopen DeepSeek Harness Desktop
REM
REM  If the desktop app is not at D:\DeepSeek Harness, set
REM  DSH_DESKTOP_DIR to its install directory first.
REM ============================================================

set "PLUGIN_DIR=%~dp0"
set "PLUGIN_NAME=dsh-git-studio"
set "PROFILE=desktop"

if defined DSH_DESKTOP_DIR goto :have_dir
set "DSH_DESKTOP_DIR=D:\DeepSeek Harness"
:have_dir
set "DSH_CLI=%DSH_DESKTOP_DIR%\resources\runtime\cli\bin\dsh.cmd"

echo.
echo [1/4] Checking desktop dsh CLI...
if exist "%DSH_CLI%" goto :cli_ok
echo.
echo [ERROR] Desktop dsh CLI not found:
echo         %DSH_CLI%
echo         Make sure DeepSeek Harness Desktop is installed at D:\DeepSeek Harness,
echo         or set DSH_DESKTOP_DIR to its install directory.
goto :fail

:cli_ok
echo [2/4] Checking whether DeepSeek Harness.exe is running...
tasklist 2>nul | find /I "DeepSeek Harness.exe" >nul
if errorlevel 1 goto :not_running
echo.
echo [ERROR] DeepSeek Harness.exe is currently running.
echo         Fully quit the desktop app first - tray icon, then Quit.
echo         The host half lib/index.js is loaded once at startup, so while
echo         the app runs code changes never take effect and it looks like
echo         the plugin failed to install.
goto :fail

:not_running
echo [3/4] Building lib/ from src/...
pushd "%PLUGIN_DIR%"
call npm run build
set "BUILD_RC=%errorlevel%"
popd
if "%BUILD_RC%"=="0" goto :build_ok
echo.
echo [ERROR] Build failed. See output above.
goto :fail

:build_ok
echo [4/4] Linking into the %PROFILE% profile...
call "%DSH_CLI%" plugin --profile %PROFILE% add "link:%PLUGIN_DIR%"
if errorlevel 1 goto :link_failed

echo.
echo ============================================================
echo  SUCCESS
echo.
echo  Install mode : link - live source dir, rebuild to update
echo  Source dir   : %PLUGIN_DIR%
echo.
echo  Reopen DeepSeek Harness Desktop.
echo  The Git button sits at the top-right of the session header.
echo.
echo  Dev loop: edit src - npm run build - restart the desktop app
echo.
echo  Back to the published package, unlink the source dir:
echo    "%DSH_CLI%" plugin --profile %PROFILE% add %PLUGIN_NAME%
echo ============================================================
pause
exit /b 0

:link_failed
echo.
echo [ERROR] dsh plugin add failed. See output above.
goto :fail

:fail
echo.
echo ============================================================
echo  INSTALL FAILED. See the messages above.
echo ============================================================
pause
exit /b 1
