@echo off
chcp 65001 >nul
title eBank - Installation des dépendances

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║            🏦 eBank - Installation des dépendances           ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

set PROJECT_DIR=%~dp0
set BACKEND_DIR=%PROJECT_DIR%backend
set FRONTEND_DIR=%PROJECT_DIR%frontend

:: ============================================
:: INSTALLATION BACKEND (Maven)
:: ============================================
echo [1/2] Installation des dépendances Backend (Maven)...
echo.

cd /d "%BACKEND_DIR%"

if exist "mvnw.cmd" (
    echo [INFO] Utilisation de Maven Wrapper
    call mvnw.cmd clean install -DskipTests
) else (
    echo [INFO] Utilisation de Maven global
    call mvn clean install -DskipTests
)

if %errorlevel% neq 0 (
    echo [ERREUR] Échec de l'installation des dépendances Backend
    pause
    exit /b 1
)

echo [OK] Dépendances Backend installées
echo.

:: ============================================
:: INSTALLATION FRONTEND (npm)
:: ============================================
echo [2/2] Installation des dépendances Frontend (npm)...
echo.

cd /d "%FRONTEND_DIR%"

call npm install

if %errorlevel% neq 0 (
    echo [ERREUR] Échec de l'installation des dépendances Frontend
    pause
    exit /b 1
)

echo [OK] Dépendances Frontend installées
echo.

:: ============================================
:: RÉSUMÉ
:: ============================================
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║         🏦 eBank - Installation terminée !                   ║
echo ║                                                              ║
echo ║  Utilisez start-ebank.bat pour démarrer le projet.          ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
pause

