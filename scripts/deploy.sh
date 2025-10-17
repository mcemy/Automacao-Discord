#!/bin/bash

# Script de deploy para Google Apps Script
# Automação Discord - Ouvidoria

echo "🚀 Iniciando deploy da Automação Discord..."

# Verifica se @google/clasp está instalado
if ! command -v clasp &> /dev/null; then
    echo "❌ Google Apps Script CLI não encontrado"
    echo "📦 Instalando @google/clasp..."
    npm install -g @google/clasp
fi

# Verifica se está logado no clasp
echo "🔐 Verificando autenticação..."
if ! clasp login --status &> /dev/null; then
    echo "🔑 Fazendo login no Google Apps Script..."
    clasp login
fi

# Verifica se existe .clasp.json
if [ ! -f ".clasp.json" ]; then
    echo "📝 Arquivo .clasp.json não encontrado"
    echo "🆕 Criando novo projeto Google Apps Script..."
    
    read -p "📋 Digite o título do projeto: " project_title
    if [ -z "$project_title" ]; then
        project_title="Automação Discord Ouvidoria"
    fi
    
    clasp create --type standalone --title "$project_title"
    
    if [ $? -ne 0 ]; then
        echo "❌ Falha ao criar projeto no Google Apps Script"
        exit 1
    fi
    
    echo "✅ Projeto criado com sucesso!"
else
    echo "📂 Projeto existente encontrado"
fi

# Faz backup do .clasp.json se não existir backup
if [ ! -f ".clasp.json.backup" ]; then
    cp .clasp.json .clasp.json.backup
    echo "💾 Backup do .clasp.json criado"
fi

# Push do código para Google Apps Script
echo "📤 Enviando código para Google Apps Script..."
clasp push

if [ $? -eq 0 ]; then
    echo "✅ Deploy realizado com sucesso!"
    
    # Abre o projeto no navegador
    read -p "🌐 Deseja abrir o projeto no navegador? (y/n): " open_browser
    if [ "$open_browser" = "y" ] || [ "$open_browser" = "Y" ]; then
        clasp open
    fi
    
    echo ""
    echo "📋 Próximos passos:"
    echo "1. Configure as propriedades do script (DISCORD_WEBHOOK_URL)"
    echo "2. Execute a função processOuvidoria() uma vez para autorizar permissões"
    echo "3. Configure um gatilho (trigger) para execução automática"
    echo ""
    echo "📖 Consulte docs/setup.md para instruções detalhadas"
    
else
    echo "❌ Falha no deploy"
    echo "🔍 Verifique os logs acima para detalhes do erro"
    exit 1
fi

echo "🎉 Deploy concluído!"