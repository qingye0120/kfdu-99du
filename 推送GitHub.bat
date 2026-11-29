@echo off
cd /d "%~dp0"
echo.
echo   99du Makerspace - push to GitHub Pages
echo   --------------------------------------
echo   Pushing the full site to:  github.com/<you>/kfdu-99du
echo   (the placeholder README on GitHub will be overwritten - safe)
echo.
set /p GHUSER=Your GitHub username: 
if "%GHUSER%"=="" exit /b 1

git remote remove origin 2>nul
git remote add origin https://github.com/%GHUSER%/kfdu-99du.git
git branch -M main
echo.
echo   Pushing... a browser window may pop up for GitHub login.
echo.
git push -u origin main --force

if %ERRORLEVEL%==0 (
  echo.
  echo   SUCCESS!
  echo   Next: open  https://github.com/%GHUSER%/kfdu-99du/settings/pages
  echo   Source = Deploy from a branch, Branch = main, Folder = / (root), Save
  echo   Your site will be:  https://%GHUSER%.github.io/kfdu-99du/
) else (
  echo.
  echo   FAILED. Check:
  echo     - repo exists and is Public
  echo     - if it asks for a password, use a Personal Access Token
)
echo.
pause
