# Guia de Instalação - Automação Discord Ouvidoria

## 📋 Pré-requisitos

### 1. Conta Google
- Acesso ao Google Drive
- Acesso ao Google Apps Script
- Permissões para criar e editar planilhas

### 2. Servidor Discord
- Permissões de administrador ou gerenciar webhooks
- Canal onde as notificações serão enviadas

### 3. Google Sheets Configurado
- Planilha com as abas necessárias
- Estrutura de dados correta

## 🚀 Instalação Passo a Passo

### Etapa 1: Configurar Discord Webhook

1. **Acesse seu servidor Discord**
2. **Vá para Configurações do Servidor**
3. **Clique em "Integrações"**
4. **Selecione "Webhooks"**
5. **Clique em "Criar Webhook"**
6. **Configure o webhook:**
   - Nome: `Ouvidoria Bot`
   - Canal: Selecione o canal para notificações
   - Avatar: (opcional)
7. **Copie a URL do Webhook**
   - Formato: `https://discord.com/api/webhooks/ID/TOKEN`

### Etapa 2: Preparar Google Sheets

#### 2.1 Criar/Configurar Aba "Ouvidoria"

Colunas obrigatórias:
```
A | B | C | D | E | F | G | H | I | J | K | L | M
Proprietário | Status | Descrição da reclamação/Ação Efetiva a ser Realizada | Código do Imovel | Setor | Criticidade | Data Abertura Ouvidoria | Ano/mes abertura | Origem | Executor | Líder | Assessor Smart | notif_hash
```

#### 2.2 Criar/Configurar Aba "Responsáveis"

Colunas obrigatórias:
```
A | B
Nome | Discord User ID
```

Exemplo de dados:
```
Nome              | Discord User ID
Graziele Rosa     | 123456789012345678
Isadora Pimenta   | 234567890123456789
Warlley Ribeiro   | 345678901234567890
Isabele Costa     | 456789012345678901
```

#### 2.3 Obter Discord User IDs

Para obter o ID de um usuário Discord:
1. Ative o "Modo Desenvolvedor" no Discord:
   - Configurações → Avançado → Modo Desenvolvedor
2. Clique com botão direito no usuário
3. Selecione "Copiar ID"

### Etapa 3: Google Apps Script

#### 3.1 Criar Projeto

1. **Acesse [Google Apps Script](https://script.google.com/)**
2. **Clique em "Novo projeto"**
3. **Renomeie para "Automação Discord Ouvidoria"**

#### 3.2 Adicionar Código

1. **Substitua o código padrão** pelo conteúdo do arquivo `main.js`
2. **Salve o projeto** (Ctrl+S)

#### 3.3 Configurar Propriedades

1. **No menu lateral, clique em "Propriedades"**
2. **Adicione propriedade do script:**
   - Propriedade: `DISCORD_WEBHOOK_URL`
   - Valor: `sua_url_do_webhook_copiada_anteriormente`
3. **Salve a propriedade**

#### 3.4 Vincular Planilha

1. **No código, localize a função que abre a planilha**
2. **Ou configure via ID da planilha nas propriedades do script:**
   - Propriedade: `SPREADSHEET_ID`  
   - Valor: `ID_da_sua_planilha`

Para obter o ID da planilha:
- URL: `https://docs.google.com/spreadsheets/d/ID_DA_PLANILHA/edit`
- O ID fica entre `/d/` e `/edit`

### Etapa 4: Configurar Gatilhos (Triggers)

#### 4.1 Criar Gatilho

1. **No Apps Script, clique em "Gatilhos" (ícone de relógio)**
2. **Clique em "+ Adicionar gatilho"**
3. **Configure:**
   - Função a executar: `processOuvidoria`
   - Origem do evento: `Baseado em tempo`
   - Tipo de gatilho baseado em tempo: `Timer de minutos`
   - Intervalo de minutos: `A cada minuto` ou `A cada 5 minutos`
4. **Salve o gatilho**

#### 4.2 Autorizar Permissões

1. **Execute a função uma vez manualmente:**
   - Selecione `processOuvidoria`
   - Clique em "Executar"
2. **Autorize as permissões solicitadas:**
   - Acesso ao Google Sheets
   - Acesso a serviços externos (Discord)

### Etapa 5: Teste de Funcionamento

#### 5.1 Teste Manual

1. **Adicione uma linha de teste na planilha**
2. **Execute manualmente:**
   ```javascript
   processOuvidoria();
   ```
3. **Verifique se a mensagem aparece no Discord**

#### 5.2 Teste de Atualização

1. **Modifique o status de uma linha existente**
2. **Aguarde o gatilho executar** (ou execute manualmente)
3. **Verifique nova notificação no Discord**

## 🔧 Configurações Avançadas

### Personalizar Tags

Edite o objeto `TAG_MENTIONS` no código:

```javascript
const TAG_MENTIONS = {
  'pre arrematacao': ['Nome1', 'Nome2'],
  'triagem': ['Nome3', 'Nome4'],
  'nova_tag': ['Nome5', 'Nome6']  // Adicione novas tags aqui
};
```

### Ajustar Frequência

Modifique as configurações:

```javascript
const CFG = {
  SHEET_DADOS: 'Ouvidoria',
  SHEET_RESP: 'Responsáveis', 
  COL_NOTIF_HASH: 'notif_hash',
  MAX_SEND_PER_RUN: 30  // Máximo de mensagens por execução
};
```

### Logs e Depuração

Para visualizar logs:
1. **No Apps Script, vá em "Execuções"**
2. **Clique em uma execução para ver detalhes**
3. **Logs aparecem na seção "Logs"**

## ❗ Solução de Problemas Comuns

### Erro: "DISCORD_WEBHOOK_URL não configurada"
- ✅ Verifique se a propriedade foi adicionada corretamente
- ✅ Confirme se o valor não contém espaços extras

### Erro: "Verifique as abas"
- ✅ Certifique-se que existem abas com nomes exatos: "Ouvidoria" e "Responsáveis"
- ✅ Verifique se a planilha está acessível

### Mensagens não são enviadas
- ✅ Teste o webhook diretamente no Discord
- ✅ Verifique se há mudanças nas colunas monitoradas
- ✅ Confirme se o status não é "Resolvida"

### Menções não funcionam
- ✅ Verifique se os Discord IDs estão corretos
- ✅ Confirme se os nomes correspondem exatamente

## 📞 Suporte

Se encontrar problemas:
1. Verifique os logs de execução no Apps Script
2. Teste cada etapa individualmente  
3. Compare com a configuração de exemplo
4. Abra uma issue no GitHub com detalhes do erro

---

**🎉 Instalação concluída! Sua automação está pronta para funcionar.**