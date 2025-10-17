# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

## [1.0.0] - 2025-10-17

### Adicionado
- Sistema completo de automação Discord para ouvidoria
- Integração com Google Sheets via Google Apps Script
- Sistema de tags inteligente para menções automáticas
- Busca fuzzy de nomes para resolução de usuários
- Filtros avançados para evitar notificações duplicadas
- Controle de execução com locks para prevenir concorrência
- Formatação rica das mensagens com emojis e estrutura organizada
- Sistema de hash para controle de duplicatas
- Suporte a múltiplas colunas de atualização dinâmicas
- Configuração via propriedades do Google Apps Script
- Documentação completa (README, setup, configuração, API)
- Scripts de deploy e configuração inicial
- Estrutura de projeto profissional para GitHub

### Funcionalidades
- **Notificações Automáticas**: Monitora mudanças e envia para Discord
- **Tags Reconhecidas**: 
  - `pre arrematacao` → Graziele Rosa, Isadora Pimenta
  - `triagem` → Warlley Ribeiro, Isabele Costa
- **Colunas Monitoradas**: Status e qualquer coluna contendo "atualiza"
- **Filtros**: Linhas vazias, status resolvido, sem conteúdo relevante
- **Busca Inteligente**: Normalização de texto e busca por aproximação
- **Limite de Segurança**: Máximo 30 mensagens por execução
- **Logs Detalhados**: Rastreamento completo de execução

### Estrutura do Projeto
```
├── main.js              # Código principal
├── package.json         # Configurações do projeto  
├── .env/.env.example    # Variáveis de ambiente
├── .gitignore          # Arquivos ignorados
├── README.md           # Documentação principal
├── LICENSE             # Licença MIT
├── CHANGELOG.md        # Este arquivo
├── docs/               # Documentação detalhada
│   ├── setup.md        # Guia de instalação
│   ├── configuration.md # Configuração avançada
│   └── api.md          # Referência da API
└── scripts/            # Scripts de automação
    ├── deploy.sh/.bat  # Deploy para Apps Script
    └── setup.sh/.bat   # Configuração inicial
```

### Tecnologias
- Google Apps Script (runtime principal)
- Google Sheets API (integração com planilhas)
- Discord Webhooks (notificações)
- Node.js/npm (gerenciamento de dependências)
- Git (controle de versão)

### Configuração
- Suporte a variáveis de ambiente (.env)
- Configuração via propriedades do Google Apps Script
- Scripts automatizados para deploy e setup
- Documentação completa de instalação

---

## Versões Futuras

### [1.1.0] - Planejado
- Suporte a mais tipos de tags
- Interface web para configuração
- Relatórios de atividade
- Integração com múltiplos canais Discord

### [1.2.0] - Planejado  
- Dashboard de monitoramento
- Notificações por email como fallback
- Configuração de horários de funcionamento
- Integração com outros sistemas (Jira, Trello, etc.)

---

## Formato das Entries

### Adicionado
Para novas funcionalidades.

### Modificado
Para mudanças em funcionalidades existentes.

### Descontinuado
Para funcionalidades que serão removidas em breve.

### Removido
Para funcionalidades removidas.

### Corrigido
Para correções de bugs.

### Segurança
Em caso de vulnerabilidades.