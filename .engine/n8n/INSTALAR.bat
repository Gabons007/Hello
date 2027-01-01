@echo off
setlocal
cd /d "%~dp0"
title Instalar n8n - GabonsRD
if exist "%~dp0instalado.txt" (
  echo Ya esta instalado. Usa "INICIAR N8N.bat".
  pause
  exit /b 0
)
where node >nul 2>nul
if errorlevel 1 goto sinnode
for /f "tokens=1 delims=." %%v in ('node -p "process.versions.node"') do set MAYOR=%%v
if %MAYOR% LSS 24 goto sinnode
echo.
echo [1 de 3] Instalando n8n. Tarda varios minutos, no cierres esta ventana.
call npm install -g n8n@2.50.24
if errorlevel 1 goto fallo
echo.
echo [2 de 3] Preparando el hueco para el permiso de Meta.
call n8n import:credentials --input="%~dp0credencial-vacia.json"
if errorlevel 1 goto fallo
echo.
echo [3 de 3] Cargando el flujo.
call n8n import:workflow --input="%~dp0flujo-gabonsrd.json"
if errorlevel 1 goto fallo
echo instalado> "%~dp0instalado.txt"
echo.
echo LISTO. Ahora abre "INICIAR N8N.bat".
pause
exit /b 0
:sinnode
echo.
echo Hace falta Node.js 24 o superior. Descargalo de https://nodejs.org
echo Instalalo y vuelve a abrir este archivo.
pause
exit /b 1
:fallo
echo.
echo Algo ha fallado. Haz una captura de esta ventana y pasasela a Claude.
pause
exit /b 1
