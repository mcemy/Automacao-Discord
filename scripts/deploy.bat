@echo off
REM Script de deploy para Windows PowerShell
REM Automação Discord - Ouvidoria

echo 🚀 Iniciando deploy da Automação Discord...

REM Verifica se @google/clasp está instalado
npm list -g @google/clasp >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Google Apps Script CLI não encontrado
    echo 📦 Instalando @google/clasp...
    npm install -g @google/clasp
)

REM Verifica se está logado no clasp
echo 🔐 Verificando autenticação...
clasp login --status >nul 2>&1
if %errorlevel% neq 0 (
    echo 🔑 Fazendo login no Google Apps Script...
    clasp login
)

REM Verifica se existe .clasp.json
if not exist ".clasp.json" (
    echo 📝 Arquivo .clasp.json não encontrado
    echo 🆕 Criando novo projeto Google Apps Script...
    
    set /p project_title=📋 Digite o título do projeto: 
    if "%project_title%"=="" set project_title=Automação Discord Ouvidoria
    
    clasp create --type standalone --title "%project_title%"
    
    if %errorlevel% neq 0 (
        echo ❌ Falha ao criar projeto no Google Apps Script
        exit /b 1
    )
    
    echo ✅ Projeto criado com sucesso!
) else (
    echo 📂 Projeto existente encontrado
)

REM Faz backup do .clasp.json se não existir backup
if not exist ".clasp.json.backup" (
    copy ".clasp.json" ".clasp.json.backup" >nul
    echo 💾 Backup do .clasp.json criado
)

REM Push do código para Google Apps Script
echo 📤 Enviando código para Google Apps Script...
clasp push

if %errorlevel% equ 0 (
    echo ✅ Deploy realizado com sucesso!
    
    REM Abre o projeto no navegador
    set /p open_browser=🌐 Deseja abrir o projeto no navegador? (y/n): 
    if /i "%open_browser%"=="y" clasp open
    
    echo.
    echo 📋 Próximos passos:
    echo 1. Configure as propriedades do script (DISCORD_WEBHOOK_URL)
    echo 2. Execute a função processOuvidoria() uma vez para autorizar permissões
    echo 3. Configure um gatilho (trigger) para execução automática
    echo.
    echo 📖 Consulte docs/setup.md para instruções detalhadas
    
) else (
    echo ❌ Falha no deploy
    echo 🔍 Verifique os logs acima para detalhes do erro
    exit /b 1
)

echo 🎉 Deploy concluído!
pause