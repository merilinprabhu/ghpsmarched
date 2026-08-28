@echo off
title GHPS Marched School Portal Local Server
echo ========================================================
echo   GHPS MARCHED SCHOOL PORTAL - LOCAL SERVER (PWA READY)
echo ========================================================
echo.
echo Starting local web server on port 8000...
start "" "http://localhost:8000/dashboard.html"
python -m http.server 8000
pause
