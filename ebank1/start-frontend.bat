@echo off
chcp 65001 >nul
title eBank - Démarrage Frontend uniquement

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║                🏦 eBank - Frontend React                     ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

set PROJECT_DIR=%~dp0
set FRONTEND_DIR=%PROJECT_DIR%frontend

:: Arrêter les processus existants sur le port 3000
echo [INFO] Arrêt des processus existants sur le port 3000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do (
    taskkill /F /PID %%a 2>nul
)

cd /d "%FRONTEND_DIR%"

:: Vérifier si node_modules existe
if not exist "node_modules" (
    echo [INFO] Installation des dépendances npm...
    call npm install
    echo.
)

echo [INFO] Démarrage du Frontend React...
echo [INFO] URL: http://localhost:3000
echo.

call npm start

pause

