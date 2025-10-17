# Configuração Detalhada - Automação Discord Ouvidoria

## 🎛️ Configurações Principais

### CFG - Configuração Global

```javascript
const CFG = {
  SHEET_DADOS: 'Ouvidoria',        // Nome da aba principal
  SHEET_RESP: 'Responsáveis',      // Nome da aba de responsáveis
  COL_NOTIF_HASH: 'notif_hash',    // Coluna para controle de duplicatas
  MAX_SEND_PER_RUN: 30             // Limite de mensagens por execução
};
```

### TAG_MENTIONS - Sistema de Tags

```javascript
const TAG_MENTIONS = {
  'pre arrematacao': ['Graziele Rosa', 'Isadora Pimenta'],
  'triagem': ['Warlley Ribeiro', 'Isabele Costa']
};
```

**Como adicionar novas tags:**
1. Identifique o padrão na coluna de proprietário/tag
2. Adicione entrada no objeto com nomes exatos da aba Responsáveis

## 📊 Estrutura das Planilhas

### Aba "Ouvidoria" - Colunas Reconhecidas

#### Colunas Obrigatórias
- `Proprietário` / `Proprietario` - Responsável pela tarefa
- `Status` - Status atual da demanda
- `Descrição da reclamação/Ação Efetiva a ser Realizada` - Descrição principal
- `Código do Imovel` / `Código do Imóvel` - Identificador do imóvel
- `notif_hash` - Controle interno (não editar manualmente)

#### Colunas Opcionais de Exibição
- `Setor` - Setor responsável
- `Criticidade` - Nível de prioridade
- `Data Abertura Ouvidoria` - Data de abertura
- `Ano/mes abertura` / `Ano/mês abertura` - Período de abertura
- `Origem` - Origem da demanda
- `Executor` - Pessoa que executará
- `Líder` / `Lider` - Líder da equipe
- `Assessor Smart` - Assessor responsável
- `Ação efetiva a ser executada para concluir a ouvidoria` - Ação detalhada

#### Colunas de Atualização (Dinâmicas)
Qualquer coluna contendo "Atualiza" no nome será monitorada:
- `Atualização 1`
- `Última Atualização`
- `Atualização do Status`
- Etc.

#### Colunas de Discord ID (Opcionais)
Para ID direto do Discord:
- `Proprietário Discord ID`
- `Discord ID Proprietário`
- `Discord User ID Proprietário`

### Aba "Responsáveis" - Estrutura

```
| Nome              | Discord User ID        |
|-------------------|------------------------|
| Graziele Rosa     | 123456789012345678    |
| Isadora Pimenta   | 234567890123456789    |
| Warlley Ribeiro   | 345678901234567890    |
| Isabele Costa     | 456789012345678901    |
```

## 🔍 Sistema de Detecção

### Detecção de Tags

O sistema busca em colunas com nomes:
- `Proprietário` / `Proprietario`
- `Tag` / `Tags`
- `Categoria`
- `Etapa`
- `Tipo`

**Padrões reconhecidos:**
- **"pre arrematacao"**: Texto contendo "pre" E "arremat"
- **"triagem"**: Texto contendo "triag"

### Resolução de Menções

**Ordem de prioridade:**
1. **Tag reconhecida** → Usa lista TAG_MENTIONS
2. **ID direto** → Busca Discord ID na própria linha
3. **Nome fuzzy** → Busca nome na aba Responsáveis

### Busca Fuzzy de Nomes

**Algoritmo de busca:**
1. Normalização: remove acentos, espaços extras, minúsculas
2. Busca exata por chave normalizada
3. Busca por contenção de strings
4. Busca por tokens em comum
5. Score mínimo de 2 caracteres para aceitar resultado

## 🚫 Filtros e Exclusões

### Linhas Ignoradas

**Linha totalmente vazia:**
- Todas as células vazias ou apenas espaços

**Linha efetivamente vazia:**
- Sem proprietário, status, descrição, setor ou código do imóvel
- Sem atualizações em colunas monitoradas
- Sem tag reconhecida

**Status resolvido:**
- Status contendo "resolvid" (resolvida/resolvido/resolvidas/resolvidos)
- Hash ainda é atualizado para evitar reprocessamento

### Controle de Duplicatas

**Sistema de Hash:**
- Combina valores de colunas monitoradas
- Gera hash simples da concatenação
- Compara com hash anterior na coluna `notif_hash`
- Só envia se hash mudou

**Colunas monitoradas para hash:**
- `Status`
- `Atualização` / `Atualizacao`
- Qualquer coluna contendo "atualiza"

## 🎨 Personalização de Mensagens

### Formatação de Datas

```javascript
// Data brasileira (dd/MM/yyyy)
function fmtDateBR(val) {
  // Suporta Date objects, números seriais do Excel e strings
}

// Ano/Mês (yyyy/MM)  
function fmtAnoMes(val) {
  // Formata para padrão brasileiro
}
```

### Estrutura da Mensagem

```
🔔 **NOVA ATIVIDADE DE OUVIDORIA**

@menções você tem uma nova demanda atribuída!

╔════════════════════════════════════════
║ 📋 **INFORMAÇÕES DA ATIVIDADE**
╠════════════════════════════════════════
║ ⚡ **Criticidade:** 🔴 {criticidade}
║ 📌 **Atividade:** Ouvidoria - Ação Efetiva  
║ 🏢 **Setor:** {setor}
║ 👤 **Responsável:** {responsavel}
║ 📅 **Vencimento:** {amanha}
║ 🏠 **Código do Imóvel:** {codigo}
║ 📊 **Status:** {status}
╚════════════════════════════════════════

[... mais blocos ...]
```

## ⚙️ Configurações Avançadas

### Propriedades do Script

Configure no Google Apps Script:

```javascript
// Obrigatórias
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...

// Opcionais
SPREADSHEET_ID=seu_id_da_planilha
TIMEZONE=America/Sao_Paulo
```

### Ajustes de Performance

```javascript
const CFG = {
  // Reduza para execuções mais rápidas
  MAX_SEND_PER_RUN: 10,  // Default: 30
  
  // Timeout do lock (30 segundos)
  LOCK_TIMEOUT: 30000
};
```

### Frequência de Execução

**Gatilhos recomendados:**
- **Alta frequência**: A cada 1-2 minutos
- **Frequência normal**: A cada 5 minutos  
- **Baixa frequência**: A cada 15-30 minutos

## 🔧 Manutenção e Monitoramento

### Logs Importantes

```javascript
// Linha ignorada por estar vazia
Logger.log('Linha X: efetivamente vazia, ignorando');

// Usuário sem Discord ID
Logger.log('Linha X: sem Discord ID. Nome: "...". Enviando sem @menção.');

// Execução bloqueada
Logger.log('Outro job em execução. Abortando.');
```

### Métricas de Acompanhamento

- **sentCount**: Número de mensagens enviadas por execução
- **updates.length**: Número de hashes atualizados
- **Tempo de execução**: Visível no painel de execuções

### Limpeza de Dados

**Recomendações:**
1. Limpe colunas `notif_hash` periodicamente para reenviar tudo
2. Monitore logs para identificar nomes não encontrados
3. Mantenha aba Responsáveis atualizada

## 🎯 Casos de Uso Específicos

### Adicionando Nova Tag

```javascript
// 1. Adicione no TAG_MENTIONS
const TAG_MENTIONS = {
  'pre arrematacao': ['Graziele Rosa', 'Isadora Pimenta'],
  'triagem': ['Warlley Ribeiro', 'Isabele Costa'],
  'nova_categoria': ['Usuario1', 'Usuario2']  // Nova tag
};

// 2. Adicione detecção no detectTag_
function detectTag_(rowObj) {
  // ... código existente ...
  
  // Nova lógica de detecção
  if (k.includes('nova') && k.includes('categoria')) return 'nova_categoria';
  
  return '';
}
```

### Adicionando Nova Coluna Monitorada

Qualquer coluna com "atualiza" no nome é automaticamente monitorada. Para outros padrões:

```javascript
// Em processOuvidoria(), modifique watchCols:
const baseWatch = ['Status','Atualização','Atualizacao','NovaColuna'];
```

### Customizando Mensagem

Edite a função `makeDiscordMessage_`:

```javascript
// Adicione novos campos
const novoCampo = getVal(rowObj, ['Nome da Nova Coluna']);

// Inclua na mensagem
const msg = `
🔔 **NOVA ATIVIDADE**
...
║ 🆕 **Novo Campo:** ${novoCampo}
...
`;
```

---

**⚡ Esta configuração garante máxima flexibilidade e robustez do sistema**