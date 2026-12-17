@echo off
chcp 65001 >nul
title Instalar dependencias - Sistema de Financas (Angular)
cd /d "%~dp0"

echo ============================================
echo  Instalando as bibliotecas do Angular...
echo  Pasta: %CD%
echo ============================================
echo.

where npm >nul 2>nul
if errorlevel 1 (
    echo [ERRO] O npm nao foi encontrado neste computador.
    echo Instale o Node.js em https://nodejs.org e execute este arquivo de novo.
    echo.
    pause
    exit /b 1
)

call npm install

if errorlevel 1 (
    echo.
    echo [ERRO] A instalacao falhou. Veja as mensagens acima.
) else (
    echo.
    echo ============================================
    echo  Pronto! Todas as bibliotecas instaladas.
    echo  Para rodar o sistema: npm start
    echo  Depois abra http://localhost:4200
    echo ============================================
)

echo.
pause
