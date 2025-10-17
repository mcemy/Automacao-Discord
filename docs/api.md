# API Reference - Automação Discord Ouvidoria

## 📋 Visão Geral

Esta documentação detalha todas as funções, parâmetros e estruturas de dados da automação Discord para ouvidoria.

## 🔧 Funções Principais

### `processOuvidoria()`

**Descrição:** Função principal que processa a planilha e envia notificações.

**Parâmetros:** Nenhum

**Retorno:** `void`

**Exemplo:**
```javascript
processOuvidoria();
```

**Comportamento:**
- Aplica lock para evitar execuções concorrentes
- Lê dados das planilhas configuradas
- Processa linhas com mudanças
- Envia notificações para Discord
- Atualiza hashes de controle

---

## 🛠️ Funções Utilitárias

### `simpleHash(str)`

**Descrição:** Gera hash simples de uma string para controle de duplicatas.

**Parâmetros:**
- `str` (string): String para gerar hash

**Retorno:** `string` - Hash numérico como string

**Exemplo:**
```javascript
const hash = simpleHash("Status|Atualização");
// Retorna: "123456789"
```

### `getScriptProp_(key)`

**Descrição:** Obtém propriedade do script Google Apps Script.

**Parâmetros:**
- `key` (string): Nome da propriedade

**Retorno:** `string|null` - Valor da propriedade

**Exemplo:**
```javascript
const webhookUrl = getScriptProp_('DISCORD_WEBHOOK_URL');
```

### `getHeaderMap_(sheet)`

**Descrição:** Cria mapeamento de cabeçalhos da planilha.

**Parâmetros:**
- `sheet` (Sheet): Objeto da planilha

**Retorno:** `object`
```javascript
{
  headers: string[],  // Array com nomes dos cabeçalhos
  map: object        // Mapa nome → índice da coluna
}
```

**Exemplo:**
```javascript
const { headers, map } = getHeaderMap_(sheet);
console.log(map['Proprietário']); // 0 (índice da coluna)
```

### `getVal(rowObj, candidates)`

**Descrição:** Busca valor por possíveis variações de nome do cabeçalho.

**Parâmetros:**
- `rowObj` (object): Objeto com dados da linha
- `candidates` (string[]): Lista de possíveis nomes da coluna

**Retorno:** `string` - Valor encontrado ou string vazia

**Exemplo:**
```javascript
const proprietario = getVal(rowObj, ['Proprietário', 'Proprietario']);
const status = getVal(rowObj, ['Status', 'Estado']);
```

---

## 📅 Funções de Data

### `fmtDateBR(val)`

**Descrição:** Formata data no padrão brasileiro (dd/MM/yyyy).

**Parâmetros:**
- `val` (Date|number|string): Valor da data

**Retorno:** `string` - Data formatada

**Exemplo:**
```javascript
fmtDateBR(new Date())           // "17/10/2025"
fmtDateBR(45123)               // "17/10/2025" (serial Excel)
fmtDateBR("2025-10-17")        // "17/10/2025"
```

### `fmtAnoMes(val)`

**Descrição:** Formata ano/mês no padrão yyyy/MM.

**Parâmetros:**
- `val` (Date|string): Valor da data

**Retorno:** `string` - Ano/mês formatado

**Exemplo:**
```javascript
fmtAnoMes("2025/10")           // "2025/10"
fmtAnoMes("2025-10")           // "2025/10"
fmtAnoMes(new Date())          // "2025/10"
```

---

## 🔤 Funções de Normalização

### `normBasic(s)`

**Descrição:** Normalização básica - remove acentos, colapsa espaços, minúsculas.

**Parâmetros:**
- `s` (any): Valor para normalizar

**Retorno:** `string` - String normalizada

**Exemplo:**
```javascript
normBasic("José da Silva")     // "jose da silva"
normBasic("  JOÃO   ")         // "joao"
normBasic(null)                // ""
```

### `normKey(s)`

**Descrição:** Normalização para chaves - remove tudo exceto letras/números.

**Parâmetros:**
- `s` (any): Valor para normalizar

**Retorno:** `string` - String normalizada para busca

**Exemplo:**
```javascript
normKey("Proprietário-123")    // "proprietario 123"
normKey("Status (Atual)")      // "status atual"
normKey("José & Maria")        // "jose maria"
```

---

## 👥 Funções de Usuários e Tags

### `buildIndexByNome_(sheetResp)`

**Descrição:** Constrói índice de nomes → Discord IDs da aba Responsáveis.

**Parâmetros:**
- `sheetResp` (Sheet): Planilha de responsáveis

**Retorno:** `object` - Índice normalizado
```javascript
{
  "jose silva": { nome: "José Silva", discordId: "123456789012345678" },
  "maria santos": { nome: "Maria Santos", discordId: "234567890123456789" }
}
```

### `findByNameFuzzy_(idxByNome, queryName)`

**Descrição:** Busca fuzzy de nome no índice.

**Parâmetros:**
- `idxByNome` (object): Índice de nomes
- `queryName` (string): Nome para buscar

**Retorno:** `object|null` - Dados do usuário encontrado

**Exemplo:**
```javascript
const user = findByNameFuzzy_(index, "Jose Silva");
// Retorna: { nome: "José Silva", discordId: "123456789012345678" }

const user2 = findByNameFuzzy_(index, "Silva"); 
// Retorna: { nome: "José Silva", discordId: "123456789012345678" }
```

### `detectTag_(rowObj)`

**Descrição:** Detecta tag/categoria da linha.

**Parâmetros:**
- `rowObj` (object): Dados da linha

**Retorno:** `string` - Tag detectada ou string vazia

**Tags reconhecidas:**
- `"pre arrematacao"` - Contém "pre" e "arremat"  
- `"triagem"` - Contém "triag"

**Exemplo:**
```javascript
detectTag_({Proprietário: "Pre Arrematação"})  // "pre arrematacao"
detectTag_({Tag: "Triagem"})                   // "triagem"
detectTag_({Status: "Normal"})                 // ""
```

### `resolvePropMention_(rowObj, idxByNome)`

**Descrição:** Resolve menção do proprietário.

**Parâmetros:**
- `rowObj` (object): Dados da linha
- `idxByNome` (object): Índice de nomes

**Retorno:** `object|null` - Dados do proprietário

**Exemplo:**
```javascript
const prop = resolvePropMention_(linha, index);
// Retorna: { nome: "José Silva", discordId: "123456789012345678" }
```

### `resolveMentions_(rowObj, idxByNome)`

**Descrição:** Resolve todas as menções finais (tag ou proprietário).

**Parâmetros:**
- `rowObj` (object): Dados da linha  
- `idxByNome` (object): Índice de nomes

**Retorno:** `array` - Lista de menções

**Exemplo:**
```javascript
const mentions = resolveMentions_(linha, index);
// Retorna: [
//   { nome: "José Silva", discordId: "123456789012345678" },
//   { nome: "Maria Santos", discordId: "234567890123456789" }
// ]
```

---

## 🚫 Funções de Filtro

### `isRowBlank_(rowArr)`

**Descrição:** Verifica se linha está totalmente vazia.

**Parâmetros:**
- `rowArr` (array): Array com valores da linha

**Retorno:** `boolean`

**Exemplo:**
```javascript
isRowBlank_([null, "", "  ", undefined])  // true
isRowBlank_(["Jose", "", null])           // false
```

### `isEffectivelyEmpty_(rowObj, headers)`

**Descrição:** Verifica se linha não tem conteúdo relevante.

**Parâmetros:**
- `rowObj` (object): Dados da linha
- `headers` (array): Cabeçalhos da planilha

**Retorno:** `boolean`

**Exemplo:**
```javascript
const empty = isEffectivelyEmpty_({
  Nome: "João",
  Telefone: "123456"
}, headers);  // true (sem campos core)

const notEmpty = isEffectivelyEmpty_({
  Proprietário: "José",
  Status: "Ativo"  
}, headers);  // false (tem campos core)
```

---

## 💬 Funções de Mensagem

### `makeDiscordMessage_(rowObj, mentions, headers)`

**Descrição:** Cria mensagem formatada para Discord.

**Parâmetros:**
- `rowObj` (object): Dados da linha
- `mentions` (array): Lista de menções
- `headers` (array): Cabeçalhos da planilha

**Retorno:** `object` - Payload para Discord
```javascript
{
  content: string  // Mensagem formatada em Markdown
}
```

**Exemplo:**
```javascript
const message = makeDiscordMessage_(linha, mencoes, headers);
// Retorna: { content: "🔔 **NOVA ATIVIDADE DE OUVIDORIA**\n\n..." }
```

### `postToDiscord_(payload)`

**Descrição:** Envia payload para webhook do Discord.

**Parâmetros:**
- `payload` (object): Dados para enviar

**Retorno:** `void`

**Throws:** `Error` se falha no envio

**Exemplo:**
```javascript
postToDiscord_({ content: "Teste de mensagem" });
```

---

## 📊 Estruturas de Dados

### RowObject

**Descrição:** Objeto representando uma linha da planilha.

**Estrutura:**
```javascript
{
  "Proprietário": string,
  "Status": string,
  "Descrição da reclamação/Ação Efetiva a ser Realizada": string,
  "Código do Imovel": string,
  "Setor": string,
  "Criticidade": string,
  "Data Abertura Ouvidoria": Date|string,
  "notif_hash": string,
  // ... outras colunas dinâmicas
}
```

### MentionObject

**Descrição:** Objeto representando uma menção de usuário.

**Estrutura:**
```javascript
{
  nome: string,        // Nome completo do usuário
  discordId: string    // ID numérico do Discord (apenas dígitos)
}
```

### ConfigObject (CFG)

**Descrição:** Configurações globais do sistema.

**Estrutura:**
```javascript
{
  SHEET_DADOS: "Ouvidoria",      // Nome da aba principal
  SHEET_RESP: "Responsáveis",    // Nome da aba de responsáveis  
  COL_NOTIF_HASH: "notif_hash",  // Nome da coluna de controle
  MAX_SEND_PER_RUN: 30           // Limite de envios por execução
}
```

### TagMentionsObject

**Descrição:** Mapeamento de tags para listas de nomes.

**Estrutura:**
```javascript
{
  "pre arrematacao": ["Graziele Rosa", "Isadora Pimenta"],
  "triagem": ["Warlley Ribeiro", "Isabele Costa"]
  // ... outras tags
}
```

---

## ⚠️ Códigos de Erro

### Erros Comuns

| Erro | Descrição | Solução |
|------|-----------|---------|
| `Script Property DISCORD_WEBHOOK_URL não configurada` | Webhook não configurado | Configure propriedade no Apps Script |
| `Verifique as abas: "Ouvidoria" e "Responsáveis"` | Abas não encontradas | Crie/renomeie abas conforme configuração |
| `Coluna "notif_hash" não encontrada` | Coluna de controle ausente | Adicione coluna na planilha |
| `Falha no Discord: HTTP 4xx` | Webhook inválido | Verifique URL do webhook |
| `Outro job em execução. Abortando` | Lock ativo | Aguarde execução anterior terminar |

### Logs de Debug

```javascript
// Para ativar logs detalhados, adicione no início de processOuvidoria():
console.log('Iniciando processamento...');
console.log('Dados encontrados:', data.length, 'linhas');
console.log('Índice construído:', Object.keys(idxByNome).length, 'usuários');
```

---

## 🔗 Integração Externa

### Google Apps Script APIs Utilizadas

- `SpreadsheetApp` - Acesso às planilhas
- `PropertiesService` - Propriedades do script  
- `LockService` - Controle de concorrência
- `UrlFetchApp` - Requisições HTTP
- `Utilities` - Formatação de data
- `Session` - Informações da sessão
- `Logger` - Sistema de logs

### Discord Webhook API

**Endpoint:** `POST https://discord.com/api/webhooks/{id}/{token}`

**Payload:**
```javascript
{
  content: string,     // Mensagem em Markdown (max 2000 chars)
  username?: string,   // Nome do bot (opcional)
  avatar_url?: string  // Avatar do bot (opcional)
}
```

**Response Codes:**
- `200-299`: Sucesso
- `400`: Bad Request (payload inválido)
- `404`: Webhook não encontrado
- `429`: Rate limited

---

**📚 Esta API reference fornece informações completas para desenvolvedores que queiram entender, modificar ou estender a automação.**