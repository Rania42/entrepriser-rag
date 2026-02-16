@echo off
chcp 65001 >nul
title eBank - Arrêt du projet

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║                     🏦 eBank - Arrêt                         ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo [INFO] Arrêt des processus eBank...
echo.

:: ============================================
:: ARRÊT DU FRONTEND (Node.js sur port 3000)
:: ============================================
echo [1/2] Arrêt du Frontend React (port 3000)...

for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do (
    echo [INFO] Arrêt du processus PID: %%a
    taskkill /F /PID %%a >nul 2>&1
)

:: Arrêter tous les processus node qui pourraient être liés au frontend
taskkill /F /IM "node.exe" /FI "WINDOWTITLE eq eBank Frontend*" >nul 2>&1

echo [OK] Frontend arrêté
echo.

:: ============================================
:: ARRÊT DU BACKEND (Java sur port 8080)
:: ============================================
echo [2/2] Arrêt du Backend Spring Boot (port 8080)...

for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8080" ^| findstr "LISTENING"') do (
    echo [INFO] Arrêt du processus PID: %%a
    taskkill /F /PID %%a >nul 2>&1
)

echo [OK] Backend arrêté
echo.

:: ============================================
:: FERMETURE DES FENÊTRES CMD
:: ============================================
echo [INFO] Fermeture des fenêtres de commande...

:: Fermer les fenêtres avec les titres spécifiques
taskkill /F /FI "WINDOWTITLE eq eBank Backend*" >nul 2>&1
taskkill /F /FI "WINDOWTITLE eq eBank Frontend*" >nul 2>&1
taskkill /F /FI "WINDOWTITLE eq eBank-Backend*" >nul 2>&1
taskkill /F /FI "WINDOWTITLE eq eBank-Frontend*" >nul 2>&1

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║                   🏦 eBank - Arrêté !                        ║
echo ║                                                              ║
echo ║  Tous les processus ont été arrêtés.                         ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
pause

