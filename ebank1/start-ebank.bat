@echo off
chcp 65001 >nul
title eBank - Démarrage du projet

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║                    🏦 eBank - Démarrage                      ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

:: Configuration
set PROJECT_DIR=%~dp0
set BACKEND_DIR=%PROJECT_DIR%backend
set FRONTEND_DIR=%PROJECT_DIR%frontend

:: Vérifier que les dossiers existent
if not exist "%BACKEND_DIR%" (
    echo [ERREUR] Dossier backend non trouvé: %BACKEND_DIR%
    pause
    exit /b 1
)

if not exist "%FRONTEND_DIR%" (
    echo [ERREUR] Dossier frontend non trouvé: %FRONTEND_DIR%
    pause
    exit /b 1
)

echo [INFO] Dossier projet: %PROJECT_DIR%
echo [INFO] Backend: %BACKEND_DIR%
echo [INFO] Frontend: %FRONTEND_DIR%
echo.

:: ============================================
:: DÉMARRAGE MYSQL (si nécessaire)
:: ============================================
echo [1/3] Vérification de MySQL...
echo.

:: Vérifier si MySQL est en cours d'exécution sur le port 3361
netstat -an | findstr ":3361" >nul
if %errorlevel%==0 (
    echo [OK] MySQL est déjà en cours d'exécution sur le port 3361
) else (
    echo [ATTENTION] MySQL ne semble pas être en cours d'exécution sur le port 3361
    echo [INFO] Veuillez démarrer MySQL manuellement avant de continuer.
    echo [INFO] Configuration attendue: localhost:3361, base: Bank_db
    echo.
    choice /C ON /M "Continuer quand même (O=Oui, N=Non) "
    if errorlevel 2 (
        echo [INFO] Démarrage annulé.
        pause
        exit /b 1
    )
)
echo.

:: ============================================
:: DÉMARRAGE BACKEND (Spring Boot)
:: ============================================
echo [2/3] Démarrage du Backend Spring Boot...
echo.

cd /d "%BACKEND_DIR%"

:: Vérifier si Maven wrapper existe
if exist "mvnw.cmd" (
    echo [INFO] Utilisation de Maven Wrapper
    start "eBank-Backend" cmd /k "title eBank Backend (Spring Boot) && mvnw.cmd spring-boot:run"
) else (
    echo [INFO] Utilisation de Maven global
    start "eBank-Backend" cmd /k "title eBank Backend (Spring Boot) && mvn spring-boot:run"
)

echo [OK] Backend en cours de démarrage sur http://localhost:8080
echo [INFO] Swagger UI: http://localhost:8080/api/rest/docs-ui
echo.

:: Attendre que le backend démarre
echo [INFO] Attente du démarrage du backend (15 secondes)...
timeout /t 15 /nobreak >nul

:: ============================================
:: DÉMARRAGE FRONTEND (React)
:: ============================================
echo [3/3] Démarrage du Frontend React...
echo.

cd /d "%FRONTEND_DIR%"

:: Vérifier si node_modules existe
if not exist "node_modules" (
    echo [INFO] Installation des dépendances npm...
    call npm install
)

:: Démarrer le frontend
start "eBank-Frontend" cmd /k "title eBank Frontend (React) && npm start"

echo [OK] Frontend en cours de démarrage sur http://localhost:3000
echo.

:: ============================================
:: RÉSUMÉ
:: ============================================
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                    🏦 eBank - Démarré !                      ║
echo ╠══════════════════════════════════════════════════════════════╣
echo ║                                                              ║
echo ║  Backend  : http://localhost:8080                            ║
echo ║  Frontend : http://localhost:3000                            ║
echo ║  Swagger  : http://localhost:8080/api/rest/docs-ui           ║
echo ║                                                              ║
echo ║  Comptes de test:                                            ║
echo ║  - Agent    : agentguichet / agentguichet                    ║
echo ║  - Client   : client / client                                ║
echo ║  - Admin    : admin / admin                                  ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo [INFO] Appuyez sur une touche pour fermer cette fenêtre...
echo [INFO] Les applications continueront à fonctionner en arrière-plan.
echo [INFO] Utilisez stop-ebank.bat pour arrêter le projet.
echo.
pause >nul

