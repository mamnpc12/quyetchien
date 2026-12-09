@echo off
chcp 65001 >nul
echo ============================================================
echo   QUYẾT CHIẾN CAO BỒI - 3600 WAYS (COCOS CREATOR 2.4.6 WEBGL)
echo   Đang mở cổng http://localhost:8088 ...
echo ============================================================
start "" "http://localhost:8088"
python -m http.server 8088 --directory "%~dp0build\web-mobile"
