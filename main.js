/***** CONFIG *****/
const CFG = {
  SHEET_DADOS: 'Ouvidoria',        // aba principal
  SHEET_RESP: 'Responsáveis',      // aba de responsáveis (com acento)
  COL_NOTIF_HASH: 'notif_hash',    // coluna que guarda o hash enviado
  MAX_SEND_PER_RUN: 30             // segurança para não estourar cota
};

// Mapeamento de TAGs → nomes a mencionar (resolvidos na aba "Responsáveis")
const TAG_MENTIONS = {
  'pre arrematacao': ['Graziele Rosa', 'Isadora Pimenta'],
  'triagem': ['Warlley Ribeiro', 'Isabele Costa']
};

/***** NORMALIZAÇÃO *****/
// Normalização básica (remove acentos, colapsa espaços, minúsculas)
const normBasic = s => (s ?? '')
  .toString()
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/\s+/g,' ')
  .trim()
  .toLowerCase();

// Normalização "de chave": remove tudo que não for letra/número; ideal para chaves de busca
const normKey = s => normBasic(s).replace(/[^a-z0-9]+/g,' ').trim();

/***** HELPERS *****/
function simpleHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) { h = ((h << 5) - h) + str.charCodeAt(i); h |= 0; }
  return h.toString();
}

function getScriptProp_(key) {
  return PropertiesService.getScriptProperties().getProperty(key);
}

function getHeaderMap_(sheet) {
  const rng = sheet.getRange(1,1,1, sheet.getLastColumn());
  const headers = rng.getValues()[0];
  const map = {};
  headers.forEach((h, idx) => map[h] = idx);
  return { headers, map };
}

// Busca valor por possíveis variações de nome do cabeçalho (ignora acentos e formatação)
function getVal(rowObj, candidates) {
  const keys = Object.keys(rowObj);
  const nmap = new Map(keys.map(k => [normKey(k), k]));
  for (const cand of candidates) {
    const hit = nmap.get(normKey(cand));
    if (hit) return rowObj[hit];
  }
  // fallback: contém
  const target = normKey(candidates[0]);
  for (const k of keys) if (normKey(k).includes(target)) return rowObj[k];
  return '';
}

// Datas
function fmtDateBR(val) {
  const tz = Session.getScriptTimeZone();
  if (!val) return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val)) {
    return Utilities.formatDate(val, tz, 'dd/MM/yyyy');
  }
  if (typeof val === 'number') {
    const jsDate = new Date(Math.round((val - 25569) * 86400 * 1000));
    return Utilities.formatDate(jsDate, tz, 'dd/MM/yyyy');
  }
  const d = new Date(val);
  return isNaN(d) ? String(val) : Utilities.formatDate(d, tz, 'dd/MM/yyyy');
}

function fmtAnoMes(val) {
  if (!val) return '';
  const s = String(val).trim();
  const m = s.match(/^(\d{4})[\/\-](\d{1,2})$/);
  if (m) return `${m[1]}/${('0' + m[2]).slice(-2)}`;
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val)) {
    const tz = Session.getScriptTimeZone();
    return Utilities.formatDate(val, tz, 'yyyy/MM');
  }
  return s;
}

/***** ÍNDICE E BUSCA POR NOME (fuzzy) *****/
function buildIndexByNome_(sheetResp) {
  const { headers, map } = getHeaderMap_(sheetResp);
  if (sheetResp.getLastRow() < 2) return {};
  const data = sheetResp.getRange(2,1, sheetResp.getLastRow()-1, headers.length).getValues();
  const idx = {}; // chave: normKey(nome) → {nome, discordId}
  data.forEach(row => {
    const nome = row[ map['Nome'] ];
    const discordId = row[ map['Discord User ID'] ];
    if (nome && discordId) idx[normKey(nome)] = { nome, discordId: String(discordId).replace(/[^\d]/g,'') };
  });
  return idx;
}

// Fuzzy match: tenta igualdade por normKey; senão, contains/overlap de tokens
function findByNameFuzzy_(idxByNome, queryName) {
  const q = normKey(queryName);
  if (!q) return null;
  if (idxByNome[q]) return idxByNome[q];

  // procura melhores candidatos por "contains" e tokens
  const keys = Object.keys(idxByNome);
  let best = null, bestScore = 0;
  const qTokens = q.split(' ').filter(Boolean);

  for (const k of keys) {
    const kTokens = k.split(' ').filter(Boolean);
    let score = 0;

    // bônus se um contém o outro
    if (k.includes(q) || q.includes(k)) score += Math.min(k.length, q.length);

    // bônus por tokens em comum
    const setK = new Set(kTokens);
    for (const t of qTokens) if (setK.has(t)) score += t.length;

    if (score > bestScore) { bestScore = score; best = idxByNome[k]; }
  }

  // limite mínimo para evitar falso-positivo (2 chars de overlap)
  return bestScore >= 2 ? best : null;
}

/***** TAGS E PROPRIETÁRIO *****/
function detectTag_(rowObj) {
  // procura em possíveis colunas de tag/etapa/tipo/proprietário
  const candidates = ['Proprietário','Proprietario','Tag','Tags','Categoria','Etapa','Tipo'];
  for (const c of candidates) {
    const val = getVal(rowObj, [c]);
    const k = normKey(val);
    if (!k) continue;
    // pré arrematação: contém "pre" e "arremat"
    if (/\bpre\b/.test(k) && k.includes('arremat')) return 'pre arrematacao';
    // triagem: contém "triag"
    if (k.includes('triag')) return 'triagem';
  }
  return '';
}

// Proprietário: tenta ID direto na Ouvidoria; se não tiver, fuzzy pelo nome na aba Responsáveis
function resolvePropMention_(rowObj, idxByNome) {
  const directId = getVal(rowObj, [
    'Proprietário Discord ID','Discord ID Proprietário','Discord User ID Proprietário',
    'Discord ID Proprietario','Discord User ID Proprietario'
  ]);
  const nomeProp = getVal(rowObj, ['Proprietário','Proprietario']) || 'Proprietário';
  if (directId) return { nome: nomeProp, discordId: String(directId).replace(/[^\d]/g,'') };
  const hit = findByNameFuzzy_(idxByNome, nomeProp);
  return hit ? { nome: hit.nome, discordId: hit.discordId } : null;
}

// Resolve menções finais: se houver TAG reconhecida, usa lista da TAG; senão, proprietário
function resolveMentions_(rowObj, idxByNome) {
  const tag = detectTag_(rowObj);
  if (tag && TAG_MENTIONS[tag]) {
    const list = TAG_MENTIONS[tag];
    const mentions = [];
    list.forEach(nome => {
      const hit = findByNameFuzzy_(idxByNome, nome);
      if (hit?.discordId) mentions.push({ nome: hit.nome, discordId: hit.discordId });
    });
    return mentions;
  }
  const prop = resolvePropMention_(rowObj, idxByNome);
  return prop ? [prop] : [];
}

/***** LIMPEZA DE LINHAS *****/
// Linha totalmente vazia (todas as células vazias)
function isRowBlank_(rowArr) {
  return rowArr.every(v => v === null || v === undefined || String(v).trim() === '');
}

// Linha “sem conteúdo relevante” (evita mensagem lixo: sem proprietário, sem status,
// sem descrição e sem colunas de atualização)
function isEffectivelyEmpty_(rowObj, headers) {
  const coreFields = [
    'Proprietário','Proprietario',
    'Status',
    'Descrição da reclamação/Ação Efetiva a ser Realizada',
    'Descricao da reclamacao/Acao Efetiva a ser Realizada',
    'Setor',
    'Código do Imovel','Codigo do Imovel','Código do Imóvel'
  ];
  const hasCore = coreFields.some(f => normKey(getVal(rowObj, [f])) !== '');

  const hasUpdate = headers.some(h =>
    normKey(h).includes('atualiza') && normKey(rowObj[h]) !== ''
  );

  const hasTag = detectTag_(rowObj) !== '';

  // se não tem nenhum desses sinais, consideramos "vazia" para notificação
  return !hasCore && !hasUpdate && !hasTag;
}

/***** MENSAGEM *****/
function makeDiscordMessage_(rowObj, mentions, headers) {
  const tz = Session.getScriptTimeZone();
  const hoje = new Date();
  const amanha = new Date(hoje); amanha.setDate(amanha.getDate() + 1);
  const dataVenc = Utilities.formatDate(amanha, tz, 'dd/MM/yyyy');
  const horaAtual = Utilities.formatDate(hoje, tz, 'HH:mm');

  const codigoImovel   = getVal(rowObj, ['Código do imovel','Codigo do Imovel','Código do Imóvel']) || 'N/A';
  const setor          = getVal(rowObj, ['Setor']) || 'Não informado'; // só exibição
  const criticidade    = getVal(rowObj, ['Criticidade']) || 'Não informada';
  const status         = getVal(rowObj, ['Status']) || 'Em Atraso';
  const dataAbertura   = fmtDateBR(getVal(rowObj, ['Data Abertura Ouvidoria']));
  const anomesAbertura = fmtAnoMes(getVal(rowObj, ['Ano/mes abertura','Ano/mês abertura']));
  const origem         = getVal(rowObj, ['Origem']) || '';
  const proprietario   = getVal(rowObj, ['Proprietário','Proprietario']) || '';
  const executor       = getVal(rowObj, ['Executor']) || '';
  const lider          = getVal(rowObj, ['Líder','Lider']) || '';
  const assessor       = getVal(rowObj, ['Assessor Smart']) || '';
  const descricao      = getVal(rowObj, ['Descrição da reclamação/Ação Efetiva a ser Realizada','Descricao da reclamacao/Acao Efetiva a ser Realizada']) || 'Sem descrição';
  const acaoEfetiva    = getVal(rowObj, ['Ação efetiva a ser executada para concluir a ouvidoria','Acao efetiva a ser executada para concluir a ouvidoria']) || '';

  const mentionStr = [...new Set(mentions.map(m => m.discordId).filter(Boolean))]
    .map(id => `<@${id}>`)
    .join(' ');

  const respNome = mentions.length
    ? mentions.map(m => m.nome).join(' e ')
    : (proprietario || 'Proprietário');

  // Bloco dinâmico: qualquer coluna que contenha "Atualiza" (ignorando acentos/format.)
  const updateCols = headers.filter(h => normKey(h).includes('atualiza'));
  const updatesLines = updateCols.map(h => {
    const v = rowObj[h];
    if (v == null || String(v).toString().trim() === '') return null;
    let vstr = v;
    if (Object.prototype.toString.call(v) === '[object Date]' && !isNaN(v)) vstr = fmtDateBR(v);
    return `${h}: ${vstr}`;
  }).filter(Boolean);
  const blocoAtualizacoes = updatesLines.length
    ? `\n🗒️ **Atualizações**:\n\`\`\`\n${updatesLines.join('\n')}\n\`\`\`\n`
    : '';

  const msg =
`🔔 **NOVA ATIVIDADE DE OUVIDORIA**

${mentionStr || '(sem @menção)'} você tem uma nova demanda atribuída!

╔════════════════════════════════════════
║ 📋 **INFORMAÇÕES DA ATIVIDADE**
╠════════════════════════════════════════
║ ⚡ **Criticidade:** 🔴 ${criticidade}
║ 📌 **Atividade:** Ouvidoria - Ação Efetiva
║ 🏢 **Setor:** ${setor}
║ 👤 **Responsável:** ${respNome}
║ 📅 **Vencimento:** ${dataVenc}
║ 🏠 **Código do Imóvel:** ${codigoImovel}
║ 📊 **Status:** ${status}
╚════════════════════════════════════════

╔════════════════════════════════════════
║ 📄 **DETALHES DA DEMANDA**
╠════════════════════════════════════════
║ 📆 **Data de Abertura:** ${dataAbertura}
║ 📅 **Ano/Mês Abertura:** ${anomesAbertura}
║ 🕐 **Registrado às:** ${horaAtual}
║ 🔄 **Origem:** ${origem || 'Não informado'}
║ 👥 **Proprietário:** ${proprietario || 'Não informado'}
║ ⚙️ **Executor:** ${executor || 'Não informado'}
║ 👔 **Líder:** ${lider || 'Não informado'}
║ 📱 **Assessor Smart:** ${assessor || 'Não informado'}
╚════════════════════════════════════════

📝 **Descrição da Reclamação:**
\`\`\`
${descricao}
\`\`\`
${acaoEfetiva ? `\n⚙️ **Ação Efetiva a Executar:**\n\`\`\`\n${acaoEfetiva}\n\`\`\`\n` : ''}${blocoAtualizacoes}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔗 *Código do Imóvel: ${codigoImovel}*`;

  return { content: msg };
}

/***** ENVIO *****/
function postToDiscord_(payload) {
  const url = getScriptProp_('DISCORD_WEBHOOK_URL');
  if (!url) throw new Error('Script Property DISCORD_WEBHOOK_URL não configurada.');
  const opts = { method: 'post', contentType: 'application/json', payload: JSON.stringify(payload), muteHttpExceptions: true };
  const res = UrlFetchApp.fetch(url, opts);
  const code = res.getResponseCode();
  if (code < 200 || code >= 300) throw new Error(`Falha no Discord: HTTP ${code} - ${res.getContentText()}`);
}

/***** WORKER PRINCIPAL (com lock, skip resolvida e filtros de “linha vazia”) *****/
function processOuvidoria() {
  // evita execuções concorrentes mandarem duplicado
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) { Logger.log('Outro job em execução. Abortando.'); return; }

  try {
    const ss = SpreadsheetApp.getActive();
    const sh = ss.getSheetByName(CFG.SHEET_DADOS);
    const shResp = ss.getSheetByName(CFG.SHEET_RESP);

    if (!sh || !shResp) {
      const abas = ss.getSheets().map(s => s.getName());
      throw new Error(`Verifique as abas: "${CFG.SHEET_DADOS}" e "${CFG.SHEET_RESP}". Encontradas: ${JSON.stringify(abas)}`);
    }

    const { headers, map } = getHeaderMap_(sh);
    const lastRow = sh.getLastRow();
    if (lastRow < 2) return;

    const idxByNome  = buildIndexByNome_(shResp); // para proprietários / nomes das TAGs

    const data = sh.getRange(2,1, lastRow-1, headers.length).getValues();
    const colNotif = map[CFG.COL_NOTIF_HASH];
    if (colNotif == null) throw new Error(`Coluna "${CFG.COL_NOTIF_HASH}" não encontrada em ${CFG.SHEET_DADOS}.`);

    let sentCount = 0;
    const updates = [];

    for (let i = 0; i < data.length; i++) {
      if (sentCount >= CFG.MAX_SEND_PER_RUN) break;

      const rowArr = data[i];
      if (isRowBlank_(rowArr)) continue; // ① pula linha totalmente vazia

      const rowObj = {}; headers.forEach((h, idx) => rowObj[h] = rowArr[idx]);
      if (isEffectivelyEmpty_(rowObj, headers)) continue; // ② pula “quase vazia”

      // dispara em mudança de Status ou QUALQUER coluna que contenha “Atualiza”
      const baseWatch = ['Status','Atualização','Atualizacao'];
      const watchCols = headers.filter(h =>
        baseWatch.map(normKey).includes(normKey(h)) || normKey(h).includes('atualiza')
      );
      const watchStr  = watchCols.map(h => (rowObj[h] ?? '')).join('|');

      const newHash = simpleHash(watchStr);
      const oldHash = (rowObj[CFG.COL_NOTIF_HASH] ?? '').toString();

      // nada relevante mudou
      if (newHash === oldHash) continue;

      // ③ NÃO ENVIAR se Status for "Resolvida/Resolvido/Resolvidas…"
      const statusKey = normKey(getVal(rowObj, ['Status']));
      const isResolved = /resolvid/.test(statusKey); // pega resolvida/o/as/os
      if (isResolved) {
        // ainda assim grava o novo hash pra não ficar reprocessando
        updates.push({ row: i+2, col: colNotif+1, hash: newHash });
        continue;
      }

      // resolve menções (TAG → nomes; senão → proprietário)
      const mentions = resolveMentions_(rowObj, idxByNome);

      if (!mentions.length) {
        const nomeProp = getVal(rowObj, ['Proprietário','Proprietario']);
        Logger.log(`Linha ${i+2}: sem Discord ID (TAG/Proprietário). Nome: "${nomeProp}". Enviando sem @menção.`);
      }

      postToDiscord_( makeDiscordMessage_(rowObj, mentions, headers) );
      sentCount++;

      // atualiza notif_hash
      updates.push({ row: i+2, col: colNotif+1, hash: newHash });
    }

    // grava hashes
    updates.forEach(u => sh.getRange(u.row, u.col).setValue(u.hash));
  } finally {
    lock.releaseLock();
  }
}

/***** GATILHO SUGERIDO *****/
// Triggers → Add Trigger → processOuvidoria → Time-driven → (ex.: a cada 1–5 minutos)
