@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo.
echo   99度创客空间 · 本地预览
echo   ---------------------------------
echo   地址: http://127.0.0.1:8123
echo   关闭窗口即停止服务
echo.

start "" http://127.0.0.1:8123/
python -m http.server 8123 --bind 127.0.0.1

echo.
echo 服务已停止。如果上面提示找不到 python，
echo 也可以直接双击 index.html 打开（功能会少一点）。
pause
