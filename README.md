# Automação Discord - Ouvidoria

![Status](https://img.shields.io/badge/Status-Finalizado-brightgreen)
![Versão](https://img.shields.io/badge/Versão-1.0.0-blue)
![Licença](https://img.shields.io/badge/Licença-MIT-yellow)
![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-V8-red)
![Discord](https://img.shields.io/badge/Discord-Webhook-7289da)

Sistema de automação para notificações no Discord integrado com Google Sheets, desenvolvido para gerenciar atividades de ouvidoria com notificações automáticas e menções direcionadas.

## 📋 Funcionalidades

- **Notificações Automáticas**: Monitora mudanças no Google Sheets e envia notificações no Discord
- **Menções Inteligentes**: Sistema de tags e proprietários com resolução automática de menções
- **Filtros Avançados**: Evita notificações duplicadas e filtra linhas irrelevantes
- **Busca Fuzzy**: Encontra usuários mesmo com pequenas variações nos nomes
- **Formatação Rica**: Mensagens formatadas com emojis e blocos organizados
- **Controle de Execução**: Sistema de locks para evitar execuções concorrentes

## 🚀 Tecnologias

- **Google Apps Script**: Runtime principal
- **Google Sheets API**: Integração com planilhas
- **Discord Webhooks**: Envio de notificações
- **N8N**: Estrutura de automação (origem do projeto)

## 📁 Estrutura do Projeto

```
├── main.js              # Código principal da automação
├── package.json         # Configurações do projeto
├── .env                 # Variáveis de ambiente
├── .env.example         # Exemplo de configuração
├── .gitignore          # Arquivos ignorados pelo Git
├── README.md           # Documentação
├── docs/               # Documentação adicional
│   ├── setup.md        # Guia de instalação
│   ├── configuration.md # Configuração detalhada
│   └── api.md          # Documentação da API
└── scripts/            # Scripts auxiliares
    ├── deploy.sh       # Script de deploy
    └── setup.sh        # Script de configuração inicial
```

## ⚙️ Configuração

### 1. Pré-requisitos

- Conta Google com acesso ao Google Apps Script
- Servidor Discord com permissões para webhooks
- Google Sheets configurado com as abas necessárias

### 2. Variáveis de Ambiente

Copie o arquivo `.env.example` para `.env` e configure:

```env
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/seu_webhook_id/seu_webhook_token
SPREADSHEET_ID=seu_id_da_planilha
SHEET_DADOS=Ouvidoria
SHEET_RESP=Responsáveis
COL_NOTIF_HASH=notif_hash
MAX_SEND_PER_RUN=30
```

### 3. Estrutura das Planilhas

#### Aba "Ouvidoria" (Principal)
Colunas obrigatórias:
- `Proprietário` / `Proprietario`
- `Status`
- `Descrição da reclamação/Ação Efetiva a ser Realizada`
- `Código do Imovel` / `Código do Imóvel`
- `notif_hash` (para controle de duplicatas)

#### Aba "Responsáveis"
Colunas obrigatórias:
- `Nome`
- `Discord User ID`

### 4. Configuração de Tags

O sistema reconhece automaticamente as seguintes tags:

```javascript
const TAG_MENTIONS = {
  'pre arrematacao': ['Graziele Rosa', 'Isadora Pimenta'],
  'triagem': ['Warlley Ribeiro', 'Isabele Costa']
};
```

## 🔧 Instalação

### Opção 1: Google Apps Script (Recomendado)

1. Acesse [Google Apps Script](https://script.google.com/)
2. Crie um novo projeto
3. Cole o código do arquivo `main.js`
4. Configure as propriedades do script:
   - `DISCORD_WEBHOOK_URL`: URL do webhook do Discord
5. Configure gatilhos para execução automática

### Opção 2: Desenvolvimento Local

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/automacao-discord-ouvidoria.git
cd automacao-discord-ouvidoria

# Instale dependências
npm install

# Configure variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas configurações

# Instale Google Apps Script CLI
npm install -g @google/clasp

# Faça login no Google Apps Script
clasp login

# Crie um novo projeto (opcional)
npm run setup

# Deploy para Google Apps Script
npm run deploy
```

## 📖 Como Usar

### Execução Manual

No Google Apps Script:
```javascript
processOuvidoria();
```

### Execução Automática

Configure um gatilho (trigger) no Google Apps Script:
1. Vá em "Gatilhos" (Triggers)
2. Adicione novo gatilho
3. Função: `processOuvidoria`
4. Tipo: Baseado em tempo
5. Frequência: A cada 1-5 minutos (recomendado)

### Formato das Mensagens

As notificações incluem:
- 🔔 **Cabeçalho**: Identificação da nova atividade
- 📋 **Informações**: Criticidade, setor, responsável, vencimento
- 📄 **Detalhes**: Datas, origem, equipe responsável
- 📝 **Descrição**: Conteúdo da reclamação e ações
- 🗒️ **Atualizações**: Mudanças recentes (se houver)

### Sistema de Menções

1. **Por Tag**: Detecta tags como "pre arrematacao" ou "triagem"
2. **Por Proprietário**: Busca Discord ID direto ou nome na aba Responsáveis
3. **Busca Fuzzy**: Encontra nomes mesmo com pequenas variações

## 🔍 Funcionalidades Avançadas

### Filtros Inteligentes

- **Linhas vazias**: Ignora linhas totalmente em branco
- **Conteúdo irrelevante**: Filtra linhas sem informações essenciais
- **Status resolvido**: Não envia notificações para itens já resolvidos
- **Duplicatas**: Sistema de hash para evitar reenvios

### Normalização de Texto

- Remove acentos e caracteres especiais
- Padroniza espaçamentos
- Busca insensível a maiúsculas/minúsculas

### Controle de Execução

- **Lock de script**: Previne execuções concorrentes
- **Limite de envios**: Máximo de mensagens por execução
- **Logs detalhados**: Rastreamento de erros e sucessos

## 🚨 Solução de Problemas

### Erro: "Script Property DISCORD_WEBHOOK_URL não configurada"
- Configure a propriedade no Google Apps Script ou arquivo .env

### Erro: "Verifique as abas"
- Certifique-se que as abas "Ouvidoria" e "Responsáveis" existem

### Mensagens não sendo enviadas
- Verifique se o webhook do Discord está ativo
- Confirme se há mudanças nas colunas monitoradas
- Verifique se o status não é "Resolvida"

### Menções não funcionando
- Confirme se os Discord IDs estão corretos na aba Responsáveis
- Verifique se os nomes nas tags correspondem aos da planilha

## 📝 Logs e Monitoramento

O sistema registra logs detalhados:
- Execuções bloqueadas por lock
- Usuários sem Discord ID encontrado
- Erros de envio para Discord
- Contagem de mensagens enviadas

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

**Desenvolvido com ❤️ para automatizar e melhorar processos de ouvidoria**