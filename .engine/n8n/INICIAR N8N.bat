@echo off
title n8n GabonsRD - no cerrar
set GENERIC_TIMEZONE=Europe/Madrid
set N8N_LISTEN_ADDRESS=127.0.0.1
echo Deja esta ventana abierta (puedes minimizarla).
echo n8n se abre en http://localhost:5678
start "" cmd /c "timeout /t 25 /nobreak >nul & start http://localhost:5678"
call n8n start
pause
