#!/bin/bash

# Script de configuração inicial
# Automação Discord - Ouvidoria

echo "⚙️ Configuração Inicial - Automação Discord Ouvidoria"
echo "======================================================"

# Instala dependências
echo "📦 Instalando dependências..."
npm install

# Verifica se o arquivo .env existe
if [ ! -f ".env" ]; then
    echo "📝 Criando arquivo .env..."
    cp .env.example .env
    echo "✅ Arquivo .env criado com base em .env.example"
    echo ""
    echo "⚠️  IMPORTANTE: Edite o arquivo .env com suas configurações reais"
    echo ""
else
    echo "📄 Arquivo .env já existe"
fi

# Instala Google Apps Script CLI globalmente
echo "🔧 Verificando Google Apps Script CLI..."
if ! command -v clasp &> /dev/null; then
    echo "📥 Instalando @google/clasp globalmente..."
    npm install -g @google/clasp
    echo "✅ Google Apps Script CLI instalado"
else
    echo "✅ Google Apps Script CLI já instalado"
fi

# Configuração do Git (se for um repositório Git)
if [ -d ".git" ]; then
    echo "🔗 Configurando Git..."
    
    # Verifica se origin existe
    if ! git remote get-url origin &> /dev/null; then
        read -p "🌐 Digite a URL do repositório GitHub (ou pressione Enter para pular): " repo_url
        if [ ! -z "$repo_url" ]; then
            git remote add origin "$repo_url"
            echo "✅ Remote origin configurado"
        fi
    fi
else
    echo "📂 Inicializando repositório Git..."
    git init
    git add .
    git commit -m "Initial commit: Automação Discord Ouvidoria"
    echo "✅ Repositório Git inicializado"
    
    read -p "🌐 Digite a URL do repositório GitHub (ou pressione Enter para pular): " repo_url
    if [ ! -z "$repo_url" ]; then
        git remote add origin "$repo_url"
        git branch -M main
        git push -u origin main
        echo "✅ Código enviado para GitHub"
    fi
fi

echo ""
echo "🎉 Configuração inicial concluída!"
echo ""
echo "📋 Próximos passos:"
echo "1. Edite o arquivo .env com suas configurações:"
echo "   - DISCORD_WEBHOOK_URL"
echo "   - SPREADSHEET_ID"
echo ""
echo "2. Execute o deploy:"
echo "   ./scripts/deploy.sh   (Linux/Mac)"
echo "   scripts/deploy.bat    (Windows)"
echo ""
echo "3. Configure no Google Apps Script:"
echo "   - Propriedades do script"
echo "   - Gatilhos (triggers)"
echo ""
echo "📖 Consulte docs/setup.md para instruções detalhadas"