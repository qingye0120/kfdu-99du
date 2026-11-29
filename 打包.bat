@echo off
cd /d "%~dp0"
echo.
echo   99du Makerspace - build deploy package
echo   -------------------------------------
powershell -NoProfile -ExecutionPolicy Bypass -File "tools\build_deploy.ps1"
echo.
echo   Done. Now open Cloudflare Pages:
echo   Create new deployment  -^>  drag 99du-website.zip  -^>  Deploy
echo.
pause
