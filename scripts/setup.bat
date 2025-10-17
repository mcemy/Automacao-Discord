@echo off
REM Script de configuração inicial para Windows
REM Automação Discord - Ouvidoria

echo ⚙️ Configuração Inicial - Automação Discord Ouvidoria
echo ======================================================

REM Instala dependências
echo 📦 Instalando dependências...
npm install

REM Verifica se o arquivo .env existe
if not exist ".env" (
    echo 📝 Criando arquivo .env...
    copy ".env.example" ".env" >nul
    echo ✅ Arquivo .env criado com base em .env.example
    echo.
    echo ⚠️  IMPORTANTE: Edite o arquivo .env com suas configurações reais
    echo.
) else (
    echo 📄 Arquivo .env já existe
)

REM Instala Google Apps Script CLI globalmente
echo 🔧 Verificando Google Apps Script CLI...
npm list -g @google/clasp >nul 2>&1
if %errorlevel% neq 0 (
    echo 📥 Instalando @google/clasp globalmente...
    npm install -g @google/clasp
    echo ✅ Google Apps Script CLI instalado
) else (
    echo ✅ Google Apps Script CLI já instalado
)

REM Configuração do Git (se for um repositório Git)
if exist ".git" (
    echo 🔗 Configurando Git...
    
    REM Verifica se origin existe
    git remote get-url origin >nul 2>&1
    if %errorlevel% neq 0 (
        set /p repo_url=🌐 Digite a URL do repositório GitHub (ou pressione Enter para pular): 
        if not "%repo_url%"=="" (
            git remote add origin "%repo_url%"
            echo ✅ Remote origin configurado
        )
    )
) else (
    echo 📂 Inicializando repositório Git...
    git init
    git add .
    git commit -m "Initial commit: Automação Discord Ouvidoria"
    echo ✅ Repositório Git inicializado
    
    set /p repo_url=🌐 Digite a URL do repositório GitHub (ou pressione Enter para pular): 
    if not "%repo_url%"=="" (
        git remote add origin "%repo_url%"
        git branch -M main
        git push -u origin main
        echo ✅ Código enviado para GitHub
    )
)

echo.
echo 🎉 Configuração inicial concluída!
echo.
echo 📋 Próximos passos:
echo 1. Edite o arquivo .env com suas configurações:
echo    - DISCORD_WEBHOOK_URL
echo    - SPREADSHEET_ID
echo.
echo 2. Execute o deploy:
echo    scripts\deploy.bat    (Windows)
echo    ./scripts/deploy.sh   (Linux/Mac)
echo.
echo 3. Configure no Google Apps Script:
echo    - Propriedades do script
echo    - Gatilhos (triggers)
echo.
echo 📖 Consulte docs/setup.md para instruções detalhadas

pause