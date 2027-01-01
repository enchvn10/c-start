@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title C-START 学习站（局域网）
echo.
echo   正在启动 C·START 学习站（局域网模式）...
echo   启动后窗口会显示局域网地址，
echo   手机连同一网络（如手机热点）后，在浏览器输入该地址即可。
echo   判题口令：798798（手机第一次判题时会提示输入）。
echo   首次启动如弹出 Windows 防火墙提示，请勾选允许访问。
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Lan -Pin 798798 %*
if errorlevel 1 (
    echo.
    echo   服务已退出。按任意键关闭窗口。
    pause >nul
)
