@echo off
chcp 65001 >nul
title eBank - Démarrage Backend uniquement

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║              🏦 eBank - Backend Spring Boot                  ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

set PROJECT_DIR=%~dp0
set BACKEND_DIR=%PROJECT_DIR%backend

cd /d "%BACKEND_DIR%"

echo [INFO] Démarrage du Backend Spring Boot...
echo [INFO] URL: http://localhost:8080
echo [INFO] Swagger: http://localhost:8080/api/rest/docs-ui
echo.

:: Vérifier si Maven wrapper existe
if exist "mvnw.cmd" (
    call mvnw.cmd spring-boot:run
) else (
    call mvn spring-boot:run
)

pause

