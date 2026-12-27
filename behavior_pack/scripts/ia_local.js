/**
 * Cérebro offline (IA local) do Papai Noel para Minecraft Bedrock.
 *
 * Recursos:
 *  - Normalização de texto em português (minúsculas, sem acentos, limpeza de ruído)
 *  - Separação automática de categoria/base, quantidade, modo, modificador e extras
 *  - Correção de erros de digitação por distância de Levenshtein
 *  - Dicionário de sinônimos e reconhecimento de pedidos diretos (com ou sem "quero")
 *  - Memória persistente por jogador via dynamicProperties (favorito e repetições)
 *  - Dezenas de falas natalinas bem-humoradas e variadas
 *  - Modo improviso natalino para pedidos impossíveis (ex.: "foguete de pizza")
 */

import {
  MOBS_BASE,
  MOBS_MODOS,
  MOBS_MODIFICADORES,
  EQUIPAMENTOS_BASE,
  EQUIPAMENTOS_MODOS,
  EQUIPAMENTOS_MODIFICADORES,
  BLOCOS_BASE,
  BLOCOS_MODOS,
  BLOCOS_ENTREGAS,
  CONSUMIVEIS_BASE,
  CONSUMIVEIS_MODOS,
  CONSUMIVEIS_BONUS,
  MODERNOS_BASE,
  MODERNOS_MODOS,
  MODERNOS_BONUS,
  CATEGORIAS_GENERICAS,
  IMPROVISOS_NATALINOS
} from "./catalogo.js";

export const CHAVE_MEMORIA_JOGADOR = "natal:memoria_ia";

// Palavras comuns de conversa que podem ser ignoradas ao buscar o item principal
const PALAVRAS_RUIDO = new Set([
  "quero", "queria", "me", "da", "de", "do", "dos", "das", "dame", "dar",
  "entrega", "entregue", "traz", "traga", "manda", "mande", "ganhar", "pegar",
  "por", "favor", "pfv", "pfvr", "papai", "noel", "velhinho", "senhor",
  "presente", "presentes", "um", "uma", "uns", "umas", "o", "a", "os", "as",
  "pra", "para", "mim", "eu", "gostaria", "preciso", "aqui", "agora", "hoje",
  "com", "sem", "no", "na", "nos", "nas", "em", "bem", "muito", "super"
]);

const NUMEROS_EXTENSO = {
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5,
  seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12,
  quinze: 15, dezesseis: 16, vinte: 20, trinta: 30, cinquenta: 50,
  sessenta: 64, cem: 100, duzentos: 200, mil: 1000
};

// ============================================================================
// FALAS NATALINAS VARIADAS (DEZENAS DE OPÇÕES BEM-HUMORADAS)
// ============================================================================
export const FALAS_APARECER = [
  "Ho, ho, ho! Cheguei do nada só pra saber se você se comportou bem hoje!",
  "Ho, ho, ho! Estacionei o trenó lá em cima das nuvens e vim te fazer uma visita!",
  "Ho, ho, ho! Senti cheiro de aventura por aqui! Quer algum presente? Use !presente ou /presente!",
  "Ho, ho, ho! Nem precisa de neve pra mim aparecer — magia natalina funciona em qualquer bioma!",
  "Ho, ho, ho! Olha eu aqui! Só pedir no chat com !presente <pedido> que o saco mágico nunca acaba!",
  "Ho, ho, ho! Dei uma passadinha rápida! Pode pedir bichos, armas, blocos, TV, bicicleta, PS5 ou até meu trenó!",
  "Ho, ho, ho! Alguém falou em presentes infinitos? Cheguei na hora certa!",
  "Ho, ho, ho! O GPS do Polo Norte me trouxe direitinho até você!"
];

export const FALAS_ENTREGA_GERAL = [
  "Ho, ho, ho! Saindo fresquinho do saco mágico: {resumo}!",
  "Ho, ho, ho! Pedido anotado e entregue na velocidade da luz: {resumo}!",
  "Ho, ho, ho! Você tá na lista dos bonzinhos hoje — toma aí: {resumo}!",
  "Ho, ho, ho! Diretamente da oficina do Polo Norte para você: {resumo}!",
  "Ho, ho, ho! Embrulhado com carinho natalino: {resumo}!",
  "Ho, ho, ho! Seus desejos são ordens! Aqui está: {resumo}!",
  "Ho, ho, ho! Os duendes trabalharam dobrado pra entregar: {resumo}!",
  "Ho, ho, ho! Magia de Natal ativada! Aproveite: {resumo}!",
  "Ho, ho, ho! Sem cobrança, sem fila e sem espera: {resumo}!",
  "Ho, ho, ho! Que presente caprichado! Receba aí: {resumo}!"
];

export const FALAS_POR_CATEGORIA = {
  mobs: [
    "Ho, ho, ho! Cuide bem dos seus novos amiguinhos: {resumo}!",
    "Ho, ho, ho! Abri o cercadinho mágico do trenó e soltei: {resumo}!",
    "Ho, ho, ho! Bichos novinhos em folha chegando pra fazer companhia: {resumo}!",
    "Ho, ho, ho! Só não deixa eles comerem meus biscoitos: {resumo}!"
  ],
  equipamentos: [
    "Ho, ho, ho! Forjado na bigorna gelada do Polo Norte: {resumo}!",
    "Ho, ho, ho! Agora ninguém te segura nas aventuras! Tome: {resumo}!",
    "Ho, ho, ho! Equipamento de respeito saindo do forno mágico: {resumo}!",
    "Ho, ho, ho! Vai encarar qualquer caverna com estilo usando: {resumo}!"
  ],
  blocos: [
    "Ho, ho, ho! Hora de soltar a criatividade e construir! Receba: {resumo}!",
    "Ho, ho, ho! Descarreguei o caminhão natalino de obras: {resumo}!",
    "Ho, ho, ho! Arquitetura aprovada pelo Polo Norte: {resumo}!",
    "Ho, ho, ho! Pediu material? Entreguei caprichado: {resumo}!"
  ],
  consumiveis: [
    "Ho, ho, ho! Saco vazio não para em pé — bom apetite com: {resumo}!",
    "Ho, ho, ho! Direto da cozinha da Mamãe Noel para você: {resumo}!",
    "Ho, ho, ho! Ceia liberada fora de época! Aproveite: {resumo}!",
    "Ho, ho, ho! Energia natalina garantida com: {resumo}!"
  ],
  modernos: [
    "Ho, ho, ho! Presentão top de linha saindo do saco de presentes: {resumo}!",
    "Ho, ho, ho! A fábrica tech do Polo Norte caprichou nesse embrulho: {resumo}!",
    "Ho, ho, ho! Direto da cartinha de Natal pro seu inventário: {resumo}!",
    "Ho, ho, ho! Garantia vitalícia dos duendes! Curta muito: {resumo}!"
  ]
};

export const FALAS_REPETICAO = [
  "Haha, de novo {nome}? Você realmente ama isso, hein!",
  "Já é a {vezes}ª vez que você pede {nome}! Vou até deixar separado na frente do trenó!",
  "Ei, repeteco de {nome}! Pelo jeito esse já é seu xodó oficial!",
  "Mais {nome}?! O estoque do Polo Norte é infinito, pode mandar ver!"
];

export const FALAS_EXAGERO_TRENO = [
  "Whoa! {pedida} é coisa demais — o trenó quase tombou na curva! Trouxe {entregue} pra não travar seu mundo!",
  "Ho, ho, calma lá! {pedida} não cabem nem no saco mágico! Reduzi para {entregue} no capricho pra manter o FPS lisinho!",
  "Eita! Se eu soltar {pedida} aqui, até meu gorro congela de lag! Toma {entregue} bem caprichados!"
];

export const FALAS_CAOS_BLOQUEADO = [
  "Ho, ho, ops! {nome} é perigoso demais e pode destruir seu mapa! Como o modoCaos está desligado, troquei por um presente seguro super legal!",
  "Eita! {nome} faz bagunça demais nas construções! Por segurança (modoCaos = false), mandei uma surpresa pacífica no lugar!"
];

export const NOMES_COLORIDOS_MOBS = [
  "§c★ §fAmigo do Noel §c★",
  "§a❄ §ePresente Vivo §a❄",
  "§b✦ §fBicho Natalino §b✦",
  "§6★ §cEstrela do Trenó §6★",
  "§d♥ §fXodó do Polo Norte §d♥",
  "§e✨ §aDuende Disfarçado §e✨"
];

// ============================================================================
// UTILITÁRIOS DE TEXTO E LEVENSHTEIN
// ============================================================================

/**
 * Normaliza texto em português: minúsculas, remove acentos e caracteres especiais.
 */
export function normalizarTexto(texto) {
  if (!texto || typeof texto !== "string") return "";
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Calcula distância de Levenshtein entre duas strings (correção de digitação).
 */
export function distanciaLevenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = new Array(b.length + 1);
  const curr = new Array(b.length + 1);

  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,      // deleção
        curr[j - 1] + 1,  // inserção
        prev[j - 1] + custo // substituição
      );
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }

  return prev[b.length];
}

export function sortear(lista, rng = Math.random) {
  return lista[Math.floor(rng() * lista.length)];
}

// ============================================================================
// ÍNDICE DE BUSCA PRÉ-CONSTRUÍDO DO CATÁLOGO
// ============================================================================
function construirIndice() {
  const entradas = [];

  const adicionarLista = (categoria, lista) => {
    for (const item of lista) {
      const termos = new Set([normalizarTexto(item.nome)]);
      for (const s of item.sinonimos || []) {
        termos.add(normalizarTexto(s));
      }
      for (const termo of termos) {
        if (!termo) continue;
        entradas.push({
          categoria,
          item,
          termo,
          palavras: termo.split(" ")
        });
      }
    }
  };

  adicionarLista("mobs", MOBS_BASE);
  adicionarLista("equipamentos", EQUIPAMENTOS_BASE);
  adicionarLista("blocos", BLOCOS_BASE);
  adicionarLista("consumiveis", CONSUMIVEIS_BASE);
  adicionarLista("modernos", MODERNOS_BASE);

  // Ordena termos mais longos primeiro para priorizar correspondências específicas (ex.: "espada de diamante" antes de "diamante")
  entradas.sort((a, b) => b.termo.length - a.termo.length);
  return entradas;
}

const INDICE_CATALOGO = construirIndice();

// Vocabulário de palavras individuais do catálogo para corrigir digitação em frases compostas
// (ex.: "espda de diamnte" -> "espada de diamante")
const VOCABULARIO_PALAVRAS = (() => {
  const mapa = new Set();
  for (const ent of INDICE_CATALOGO) {
    for (const p of ent.palavras) {
      if (p.length >= 4 && !PALAVRAS_RUIDO.has(p)) {
        mapa.add(p);
      }
    }
  }
  return Array.from(mapa);
})();

const PALAVRAS_OPCOES_CONHECIDAS = (() => {
  const set = new Set();
  const listas = [
    MOBS_MODOS, MOBS_MODIFICADORES,
    EQUIPAMENTOS_MODOS, EQUIPAMENTOS_MODIFICADORES,
    BLOCOS_MODOS, BLOCOS_ENTREGAS,
    CONSUMIVEIS_MODOS, CONSUMIVEIS_BONUS,
    MODERNOS_MODOS, MODERNOS_BONUS
  ];
  for (const lista of listas) {
    for (const op of lista) {
      for (const p of op.palavras || []) {
        for (const sub of normalizarTexto(p).split(" ")) {
          if (sub) set.add(sub);
        }
      }
    }
  }
  return set;
})();

/**
 * Corrige palavras com pequenos erros de digitação usando Levenshtein contra o vocabulário do catálogo.
 */
function corrigirTokensPorVocabulario(tokens) {
  const corrigidos = [];
  const correcoes = [];

  for (const tk of tokens) {
    if (
      tk.length < 4 ||
      /^\d+$/.test(tk) ||
      PALAVRAS_RUIDO.has(tk) ||
      PALAVRAS_OPCOES_CONHECIDAS.has(tk) ||
      VOCABULARIO_PALAVRAS.includes(tk)
    ) {
      corrigidos.push(tk);
      continue;
    }

    let melhorPalavra = null;
    let melhorDist = Infinity;
    let melhorSim = 0;

    for (const ref of VOCABULARIO_PALAVRAS) {
      if (Math.abs(tk.length - ref.length) > 2) continue;
      const maxDist = ref.length >= 7 ? 2 : 1;
      const dist = distanciaLevenshtein(tk, ref);
      if (dist > 0 && dist <= maxDist) {
        const sim = 1 - dist / Math.max(tk.length, ref.length);
        // Evita falsos positivos curtos (ex.: "pizza" não vira "peixe" nem "pao")
        if (tk[0] !== ref[0] && sim < 0.8) continue;
        if (sim < 0.72) continue;

        if (dist < melhorDist || (dist === melhorDist && sim > melhorSim)) {
          melhorDist = dist;
          melhorSim = sim;
          melhorPalavra = ref;
        }
      }
    }

    if (melhorPalavra) {
      corrigidos.push(melhorPalavra);
      correcoes.push({ de: tk, para: melhorPalavra });
    } else {
      corrigidos.push(tk);
    }
  }

  return {
    tokensCorrigidos: corrigidos,
    textoCorrigido: corrigidos.join(" "),
    correcoes
  };
}

/**
 * Calcula bônus contextual conforme palavras de modo típicas de cada categoria.
 */
function calcularBonusContextual(texto, categoria) {
  if (categoria === "consumiveis" && /\b(banquete|ceia|combo|lanche|comer|fome|pocao|elixir)\b/.test(texto)) return 25;
  if (categoria === "blocos" && /\b(torre|plataforma|bau|construir|bloco|blocos|pilha)\b/.test(texto)) return 25;
  if (categoria === "equipamentos" && /\b(kit|armadura|arma|maximo|maxima|encantado|encantada|afiado|inquebravel)\b/.test(texto)) return 25;
  if (categoria === "mobs" && /\b(bando|manada|roda|bebe|filhote|rapido|rapida|resistente|colorido)\b/.test(texto)) return 20;
  if (categoria === "modernos" && /\b(pro|gamer|rgb|luxo|vip|smart|eletrico|eletrica|4k|8k|treno|saco|brinquedo)\b/.test(texto)) return 28;
  return 0;
}

/**
 * Extrai quantidade numérica explícita do pedido (ex.: "5 raposas", "1000 vacas", "tres gatos").
 */
function extrairQuantidade(textoNormalizado) {
  // Procura número arábico primeiro
  const matchNum = textoNormalizado.match(/\b(\d{1,6})\b/);
  if (matchNum) {
    const val = parseInt(matchNum[1], 10);
    if (!Number.isNaN(val) && val > 0) return val;
  }

  // Procura números por extenso
  const tokens = textoNormalizado.split(" ");
  for (const tk of tokens) {
    if (NUMEROS_EXTENSO[tk] !== undefined) {
      return NUMEROS_EXTENSO[tk];
    }
  }
  return null;
}

/**
 * Verifica se alguma palavra da lista aparece no texto (exato ou por Levenshtein).
 */
function detectarOpcaoPorPalavras(textoNormalizado, tokens, opcoes, padraoId) {
  let melhor = null;
  let melhorScore = 0;

  for (const op of opcoes) {
    for (const palavraRaw of op.palavras || []) {
      const palavra = normalizarTexto(palavraRaw);
      if (!palavra) continue;

      // Correspondência exata de frase ou token
      if (palavra.includes(" ")) {
        if (textoNormalizado.includes(palavra)) {
          const score = 100 + palavra.length;
          if (score > melhorScore) {
            melhorScore = score;
            melhor = { opcao: op, corrigidoDe: null, termoAlvo: palavra };
          }
        }
        continue;
      }

      if (tokens.includes(palavra)) {
        const score = 80 + palavra.length;
        if (score > melhorScore) {
          melhorScore = score;
          melhor = { opcao: op, corrigidoDe: null, termoAlvo: palavra };
        }
        continue;
      }

      // Correção de digitação leve para palavras >= 5 letras
      if (palavra.length >= 5) {
        const limite = palavra.length >= 7 ? 2 : 1;
        for (const tk of tokens) {
          if (tk.length < 4 || PALAVRAS_RUIDO.has(tk)) continue;
          const dist = distanciaLevenshtein(tk, palavra);
          if (dist > 0 && dist <= limite) {
            const score = 50 - dist * 10 + palavra.length;
            if (score > melhorScore) {
              melhorScore = score;
              melhor = { opcao: op, corrigidoDe: tk, termoAlvo: palavra };
            }
          }
        }
      }
    }
  }

  if (melhor) return melhor;
  const padrao = opcoes.find((o) => o.id === padraoId) || opcoes[0];
  return { opcao: padrao, corrigidoDe: null, termoAlvo: null, foiPadrao: true };
}

/**
 * Busca o melhor item/mob/bloco/consumível no catálogo usando correspondência exata,
 * pré-correção de tokens (Levenshtein) e pontuação contextual.
 */
function buscarItemNoCatalogo(textoNormalizado, tokensOriginais, tokensLimpos) {
  const buscarEmTexto = (texto, distanciaBase, correcaoRef) => {
    const textoComEspacos = ` ${texto} `;
    let melhor = null;

    for (const ent of INDICE_CATALOGO) {
      const alvo = ` ${ent.termo} `;
      const idx = textoComEspacos.indexOf(alvo);
      if (idx === -1) continue;

      // Penaliza termos que vêm logo após "com " (normalmente são bônus/modificadores: "bolo com neve", "espada com fogo")
      const veioAposCom = textoComEspacos.slice(Math.max(0, idx - 4), idx + 1) === " com ";
      const penalidadeCom = veioAposCom ? -60 : 0;

      // Bônus para termos multi-palavra e para compatibilidade com palavras de modo
      const bonusComposto = ent.palavras.length > 1 ? 55 : 0;
      const bonusContexto = calcularBonusContextual(texto, ent.categoria);
      // Leve preferência pelo substantivo que aparece mais cedo na frase
      const bonusPosicao = Math.max(0, 15 - Math.floor(idx / 4));

      const score = 100 + bonusComposto + bonusContexto + bonusPosicao + ent.termo.length + penalidadeCom - distanciaBase * 10;

      if (!melhor || score > melhor.score) {
        melhor = {
          ...ent,
          score,
          distancia: distanciaBase,
          corrigidoDe: correcaoRef
        };
      }
    }
    return melhor;
  };

  // 1) Tenta correspondência exata no texto original
  const exatoDireto = buscarEmTexto(textoNormalizado, 0, null);

  // 2) Tenta com tokens corrigidos por Levenshtein (resolve frases com 1 ou mais erros, ex.: "espda de diamnte")
  const { textoCorrigido, correcoes } = corrigirTokensPorVocabulario(tokensOriginais);
  let achadoCorrigido = null;
  if (correcoes.length > 0) {
    const corDesc = correcoes.map((c) => c.de).join(" / ");
    achadoCorrigido = buscarEmTexto(textoCorrigido, 1, corDesc);
    if (achadoCorrigido) {
      achadoCorrigido.paraCorrigido = correcoes.map((c) => c.para).join(" / ");
    }
  }

  // Se o texto corrigido encontrou uma expressão composta melhor (ex.: "espada de diamante"), prioriza!
  if (exatoDireto && achadoCorrigido) {
    if (achadoCorrigido.palavras.length > exatoDireto.palavras.length && achadoCorrigido.score >= exatoDireto.score - 5) {
      return achadoCorrigido;
    }
    return exatoDireto;
  }

  if (exatoDireto) return exatoDireto;
  if (achadoCorrigido) return achadoCorrigido;

  // 3) Fallback: tenta aproximação direta em pares de tokens limpos
  const candidatosTexto = [...tokensLimpos];
  for (let i = 0; i < tokensLimpos.length - 1; i++) {
    candidatosTexto.push(`${tokensLimpos[i]} ${tokensLimpos[i + 1]}`);
  }

  let melhorAproximado = null;

  for (const cand of candidatosTexto) {
    if (cand.length < 4 || /^\d+$/.test(cand)) continue;

    for (const ent of INDICE_CATALOGO) {
      const tamRef = ent.termo.length;
      if (Math.abs(cand.length - tamRef) > 2) continue;

      const maxDist = tamRef >= 7 ? 2 : 1;
      const dist = distanciaLevenshtein(cand, ent.termo);
      if (dist > 0 && dist <= maxDist) {
        const similaridade = 1 - dist / Math.max(cand.length, tamRef);
        if (cand[0] !== ent.termo[0] && similaridade < 0.78) continue;

        const score = similaridade * 100 - dist * 12 + (ent.palavras.length > 1 ? 15 : 0);
        if (!melhorAproximado || score > melhorAproximado.score) {
          melhorAproximado = { ...ent, score, distancia: dist, corrigidoDe: cand };
        }
      }
    }
  }

  return melhorAproximado;
}

/**
 * Detecta se o usuário pediu uma categoria genérica (ex.: "quero bichos", "comida", "armas").
 */
function detectarCategoriaGenerica(tokensLimpos) {
  for (const [categoria, sinonimos] of Object.entries(CATEGORIAS_GENERICAS)) {
    for (const sin of sinonimos) {
      if (tokensLimpos.includes(sin)) {
        return { categoria, termo: sin, corrigidoDe: null };
      }
    }
  }

  // Tenta correção de digitação nas categorias genéricas
  for (const tk of tokensLimpos) {
    if (tk.length < 4) continue;
    for (const [categoria, sinonimos] of Object.entries(CATEGORIAS_GENERICAS)) {
      for (const sin of sinonimos) {
        if (sin.length < 4) continue;
        const maxDist = sin.length >= 6 ? 2 : 1;
        const dist = distanciaLevenshtein(tk, sin);
        if (dist > 0 && dist <= maxDist && (tk[0] === sin[0] || dist === 1)) {
          return { categoria, termo: sin, corrigidoDe: tk };
        }
      }
    }
  }

  return null;
}

/**
 * Detecta se o pedido aciona o Modo Improviso Natalino (coisas fora do Minecraft, como "foguete de pizza").
 */
function tentarImprovisoNatalino(textoNormalizado, tokensLimpos, pedidoOriginal) {
  const receitasEncontradas = [];

  for (const rec of IMPROVISOS_NATALINOS) {
    let casou = false;
    for (const gatilho of rec.gatilhos) {
      const g = normalizarTexto(gatilho);
      if (textoNormalizado.includes(g)) {
        casou = true;
        break;
      }
      // Levenshtein leve para gatilhos de improviso (ex.: "piza", "fogete")
      for (const tk of tokensLimpos) {
        if (tk.length >= 4 && g.length >= 4 && !g.includes(" ")) {
          const dist = distanciaLevenshtein(tk, g);
          if (dist <= 1) {
            casou = true;
            break;
          }
        }
      }
      if (casou) break;
    }
    if (casou) {
      receitasEncontradas.push(rec);
    }
  }

  if (receitasEncontradas.length > 0) {
    // Combina itens de todas as receitas casadas (ex.: "foguete de pizza" -> Fogos + Torta de Abóbora!)
    const mapaItens = new Map();
    let mobSubstituto = null;
    let comFogos = false;

    for (const rec of receitasEncontradas) {
      if (rec.mobSubstituto && !mobSubstituto) mobSubstituto = rec.mobSubstituto;
      if (rec.comFogosSeMencionar && rec.comFogosSeMencionar.some((p) => textoNormalizado.includes(p))) {
        comFogos = true;
      }
      for (const it of rec.itens) {
        if (!mapaItens.has(it.id)) {
          mapaItens.set(it.id, { ...it });
        }
      }
    }

    // Caso específico de "foguete de pizza": garante Fogos + Torta de Abóbora em destaque!
    if (receitasEncontradas.length >= 2) {
      comFogos = true;
    }

    const itensFinais = Array.from(mapaItens.values());
    const nomesItens = itensFinais.map((i) => `${i.quantidade}x ${i.nome}`).join(" + ");
    const explicacao =
      receitasEncontradas.length === 1
        ? receitasEncontradas[0].explicacao
        : `Ho, ho, ho! "${pedidoOriginal.trim()}" ainda não existe no Minecraft, mas improvisei uma versão natalina sensacional: ${nomesItens}!`;

    return {
      categoria: "improviso",
      ehImproviso: true,
      pedidoOriginal,
      itens: itensFinais,
      mobSubstituto,
      extras: { comFogos: comFogos || textoNormalizado.includes("fogo"), comNeve: true },
      resumo: nomesItens,
      falaBase: explicacao
    };
  }

  // Fallback criativo para qualquer pedido completamente desconhecido/inventado
  const itensSurpresa = [
    { id: "minecraft:firework_rocket", quantidade: 8, nome: "Fogos de Artifício" },
    { id: "minecraft:cookie", quantidade: 8, nome: "Biscoitos Natalinos" },
    { id: "minecraft:diamond", quantidade: 3, nome: "Diamantes" }
  ];

  return {
    categoria: "improviso",
    ehImproviso: true,
    pedidoOriginal,
    itens: itensSurpresa,
    mobSubstituto: null,
    extras: { comFogos: true, comNeve: true },
    resumo: "8x Fogos de Artifício + 8x Biscoitos Natalinos + 3x Diamantes",
    falaBase: `Ho, ho, ho! Procurei "${pedidoOriginal.trim()}" no saco inteiro e acho que isso ainda não existe no Minecraft — mas improvisei um Kit Natalino Surpresa com Fogos, Biscoitos e Diamantes pra você!`
  };
}

// ============================================================================
// MEMÓRIA POR JOGADOR (DYNAMIC PROPERTIES)
// ============================================================================

/**
 * Lê a memória do jogador (compatível com Player do @minecraft/server e mock nos testes).
 */
export function lerMemoriaJogador(jogador) {
  const padrao = {
    totalPedidos: 0,
    categorias: { mobs: 0, equipamentos: 0, blocos: 0, consumiveis: 0, modernos: 0, improviso: 0 },
    itens: {},
    ultimoItem: null,
    repeticoesSeguidas: 0,
    favorito: null
  };

  if (!jogador || typeof jogador.getDynamicProperty !== "function") {
    return padrao;
  }

  try {
    const bruto = jogador.getDynamicProperty(CHAVE_MEMORIA_JOGADOR);
    if (typeof bruto === "string" && bruto.length > 0) {
      const parsed = JSON.parse(bruto);
      return {
        ...padrao,
        ...parsed,
        categorias: { ...padrao.categorias, ...(parsed.categorias || {}) },
        itens: parsed.itens || {}
      };
    }
  } catch {
    // Se corrompido, reinicia com segurança
  }
  return padrao;
}

/**
 * Atualiza e salva a memória do jogador via dynamicProperties.
 */
export function registrarMemoriaJogador(jogador, categoria, chaveItem, nomeItem) {
  const mem = lerMemoriaJogador(jogador);
  mem.totalPedidos += 1;
  mem.categorias[categoria] = (mem.categorias[categoria] || 0) + 1;

  if (chaveItem) {
    mem.itens[chaveItem] = (mem.itens[chaveItem] || 0) + 1;
    if (mem.ultimoItem === chaveItem) {
      mem.repeticoesSeguidas += 1;
    } else {
      mem.ultimoItem = chaveItem;
      mem.repeticoesSeguidas = 1;
    }

    // Mantém apenas os 15 itens mais pedidos para manter o JSON leve
    const entradas = Object.entries(mem.itens).sort((a, b) => b[1] - a[1]);
    mem.itens = Object.fromEntries(entradas.slice(0, 15));
    if (entradas.length > 0) {
      mem.favorito = { chave: entradas[0][0], vezes: entradas[0][1], nome: nomeItem };
    }
  }

  if (jogador && typeof jogador.setDynamicProperty === "function") {
    try {
      jogador.setDynamicProperty(CHAVE_MEMORIA_JOGADOR, JSON.stringify(mem));
    } catch {
      // Ignora erro silenciosamente caso dynamicProperties não esteja disponível
    }
  }

  return mem;
}

// ============================================================================
// FUNÇÃO PRINCIPAL DA IA LOCAL: INTERPRETAR PEDIDO
// ============================================================================

/**
 * Interpreta uma frase livre em português e retorna um plano completo de presente.
 *
 * @param {string} pedidoBruto Texto digitado pelo jogador após !presente ou /presente
 * @param {object|null} jogador Objeto Player (ou mock com get/setDynamicProperty)
 * @param {function} rng Função aleatória (padrão Math.random; injetável para testes determinísticos)
 */
export function interpretarPedido(pedidoBruto, jogador = null, rng = Math.random) {
  const textoOriginal = (pedidoBruto || "").trim();
  const textoNormalizado = normalizarTexto(textoOriginal);
  const tokens = textoNormalizado ? textoNormalizado.split(" ") : [];
  const tokensLimpos = tokens.filter((t) => !PALAVRAS_RUIDO.has(t));

  const memoriaAntes = lerMemoriaJogador(jogador);

  // Extras universais que podem acompanhar qualquer categoria
  const extras = {
    comFogos: /\b(fogos|foguete|foguetes|festa)\b/.test(textoNormalizado),
    comNeve: /\b(neve|nevando|flocos)\b/.test(textoNormalizado),
    comSomEspecial: /\b(som|sino|sinos|musica)\b/.test(textoNormalizado),
    comAvisoChat: /\b(aviso|anuncio|todos|global)\b/.test(textoNormalizado)
  };

  // Caso 0: Pedido vazio ou "surpresa" / "aleatorio" / "favorito"
  if (!textoNormalizado || /^(surpresa|aleatorio|qualquer|presente|me surpreenda)$/.test(textoNormalizado)) {
    const categorias = ["mobs", "equipamentos", "blocos", "consumiveis", "modernos"];
    const catSorteada = sortear(categorias, rng);
    return montarPedidoPorCategoria(catSorteada, null, textoOriginal || "surpresa", textoNormalizado, tokens, null, extras, jogador, memoriaAntes, rng, true);
  }

  if (/\b(favorito|de sempre|mesmo de antes)\b/.test(textoNormalizado) && memoriaAntes.favorito?.chave) {
    const [catFav, idFav] = memoriaAntes.favorito.chave.split("|");
    const itemEncontrado = encontrarItemPorId(catFav, idFav);
    if (itemEncontrado) {
      return finalizarPlano({
        categoria: catFav,
        itemBase: itemEncontrado,
        textoOriginal,
        textoNormalizado,
        tokens,
        quantidadeSolicitada: extrairQuantidade(textoNormalizado),
        correcao: null,
        extras,
        jogador,
        memoriaAntes,
        rng,
        notaEspecial: "Lembrei do seu presente favorito!"
      });
    }
  }

  const quantidadeSolicitada = extrairQuantidade(textoNormalizado);

  // Caso 1: Verifica primeiro combinações específicas de Improviso Natalino
  // quando há palavras claramente fora do Minecraft (ex.: "foguete de pizza", "carro", "celular")
  const palavrasImprovisoFortes = IMPROVISOS_NATALINOS.flatMap((r) => r.gatilhos.map(normalizarTexto));
  const mencionaImprovisoExplicito = palavrasImprovisoFortes.some((g) => {
    if (g.includes(" ")) return textoNormalizado.includes(g);
    return tokensLimpos.includes(g) || tokensLimpos.some((t) => t.length >= 4 && g.length >= 4 && distanciaLevenshtein(t, g) <= 1);
  });

  // Busca item exato/corrigido no catálogo real
  const achadoCatalogo = buscarItemNoCatalogo(textoNormalizado, tokens, tokensLimpos);

  // Se mencionou algo de improviso (como "pizza" em "foguete de pizza") e não achou item exato do catálogo,
  // prioriza o modo improviso!
  if (mencionaImprovisoExplicito && (!achadoCatalogo || achadoCatalogo.distancia > 0)) {
    const planoImproviso = tentarImprovisoNatalino(textoNormalizado, tokensLimpos, textoOriginal);
    const memoriaDepois = registrarMemoriaJogador(jogador, "improviso", `improviso|${textoNormalizado.slice(0, 24)}`, planoImproviso.resumo);
    return {
      ...planoImproviso,
      quantidadeSolicitada,
      correcaoAplicada: null,
      memoria: memoriaDepois,
      falaFinal: planoImproviso.falaBase
    };
  }

  // Caso 2: Achou item concreto no catálogo!
  if (achadoCatalogo) {
    const correcao = achadoCatalogo.corrigidoDe
      ? { de: achadoCatalogo.corrigidoDe, para: achadoCatalogo.paraCorrigido || achadoCatalogo.termo }
      : null;

    return finalizarPlano({
      categoria: achadoCatalogo.categoria,
      itemBase: achadoCatalogo.item,
      textoOriginal,
      textoNormalizado,
      tokens,
      quantidadeSolicitada,
      correcao,
      extras,
      jogador,
      memoriaAntes,
      rng
    });
  }

  // Caso 3: Pediu uma categoria genérica (ex.: "quero bichos", "bichos", "armas", "blocos", "comida")
  const catGenerica = detectarCategoriaGenerica(tokensLimpos);
  if (catGenerica) {
    const correcao = catGenerica.corrigidoDe
      ? { de: catGenerica.corrigidoDe, para: catGenerica.termo }
      : null;

    return montarPedidoPorCategoria(
      catGenerica.categoria,
      correcao,
      textoOriginal,
      textoNormalizado,
      tokens,
      quantidadeSolicitada,
      extras,
      jogador,
      memoriaAntes,
      rng,
      false,
      catGenerica.termo
    );
  }

  // Caso 4: Nada reconhecido -> Modo Improviso Natalino!
  const planoImproviso = tentarImprovisoNatalino(textoNormalizado, tokensLimpos, textoOriginal);
  const memoriaDepois = registrarMemoriaJogador(jogador, "improviso", `improviso|${textoNormalizado.slice(0, 24)}`, planoImproviso.resumo);
  return {
    ...planoImproviso,
    quantidadeSolicitada,
    correcaoAplicada: null,
    memoria: memoriaDepois,
    falaFinal: planoImproviso.falaBase
  };
}

function encontrarItemPorId(categoria, id) {
  const mapas = {
    mobs: MOBS_BASE,
    equipamentos: EQUIPAMENTOS_BASE,
    blocos: BLOCOS_BASE,
    consumiveis: CONSUMIVEIS_BASE,
    modernos: MODERNOS_BASE
  };
  return (mapas[categoria] || []).find((i) => i.id === id) || null;
}

function montarPedidoPorCategoria(
  categoria,
  correcao,
  textoOriginal,
  textoNormalizado,
  tokens,
  quantidadeSolicitada,
  extras,
  jogador,
  memoriaAntes,
  rng,
  ehSurpresa = false,
  termoGenerico = ""
) {
  let itemBase = null;
  let sorteioMultiplo = false;

  if (categoria === "mobs") {
    // Quando o jogador pede "bichos" ou "animais", sorteia animais amigáveis!
    // Se pedir "monstros", sorteia mobs não-amigáveis seguros (não-destrutivos).
    const querMonstro = /\b(monstro|monstros)\b/.test(textoNormalizado);
    const pool = querMonstro
      ? MOBS_BASE.filter((m) => !m.amigavel && !m.perigoso)
      : MOBS_BASE.filter((m) => m.amigavel);
    itemBase = sortear(pool, rng);
    sorteioMultiplo = !querMonstro && /\b(bichos|animais|bichinhos|pets|fazenda|zoologico)\b/.test(textoNormalizado);
  } else if (categoria === "equipamentos") {
    const pool = EQUIPAMENTOS_BASE.filter((e) => e.tier === "diamante" || e.tier === "netherita" || e.tier === "especial");
    itemBase = sortear(pool, rng);
  } else if (categoria === "blocos") {
    const pool = BLOCOS_BASE.filter((b) => !b.perigoso);
    itemBase = sortear(pool, rng);
  } else if (categoria === "modernos") {
    itemBase = sortear(MODERNOS_BASE, rng);
  } else {
    const querPocao = /\b(pocao|pocoes|elixir|bebida)\b/.test(textoNormalizado);
    const pool = querPocao
      ? CONSUMIVEIS_BASE.filter((c) => c.tipo === "pocao")
      : CONSUMIVEIS_BASE.filter((c) => c.tipo === "comida");
    itemBase = sortear(pool, rng);
  }

  return finalizarPlano({
    categoria,
    itemBase,
    textoOriginal,
    textoNormalizado,
    tokens,
    quantidadeSolicitada,
    correcao,
    extras,
    jogador,
    memoriaAntes,
    rng,
    sorteioMultiplo,
    notaEspecial: ehSurpresa
      ? "Escolhi uma surpresa natalina especial pra você!"
      : sorteioMultiplo
        ? `Sorteei uma turminha variada de ${termoGenerico || "bichos"}!`
        : null
  });
}

function finalizarPlano({
  categoria,
  itemBase,
  textoOriginal,
  textoNormalizado,
  tokens,
  quantidadeSolicitada,
  correcao,
  extras,
  jogador,
  memoriaAntes,
  rng,
  sorteioMultiplo = false,
  notaEspecial = null
}) {
  let modoObj;
  let modObj;
  let quantidade = quantidadeSolicitada;

  if (categoria === "mobs") {
    const detModo = detectarOpcaoPorPalavras(textoNormalizado, tokens, MOBS_MODOS, sorteioMultiplo ? "5" : "1");
    modoObj = detModo.opcao;
    if (quantidade === null) {
      quantidade = modoObj.quantidade;
    } else {
      // Ajusta o rótulo do modo se usuário digitou um número exato e não pediu chuva/roda
      if (detModo.foiPadrao) {
        if (quantidade >= 10) modoObj = MOBS_MODOS.find((m) => m.id === "10");
        else if (quantidade >= 5) modoObj = MOBS_MODOS.find((m) => m.id === "5");
        else if (quantidade >= 3) modoObj = MOBS_MODOS.find((m) => m.id === "3");
        else modoObj = MOBS_MODOS.find((m) => m.id === "1");
      }
    }
    const detMod = detectarOpcaoPorPalavras(textoNormalizado, tokens, MOBS_MODIFICADORES, "normal");
    modObj = detMod.opcao;
    if (!correcao && detMod.corrigidoDe) {
      correcao = { de: detMod.corrigidoDe, para: detMod.termoAlvo };
    }
  } else if (categoria === "equipamentos") {
    const detModo = detectarOpcaoPorPalavras(textoNormalizado, tokens, EQUIPAMENTOS_MODOS, "bom");
    modoObj = detModo.opcao;
    const detMod = detectarOpcaoPorPalavras(textoNormalizado, tokens, EQUIPAMENTOS_MODIFICADORES, "normal");
    modObj = detMod.opcao;
    if (!correcao && detMod.corrigidoDe) {
      correcao = { de: detMod.corrigidoDe, para: detMod.termoAlvo };
    }
    quantidade = quantidade || 1;
  } else if (categoria === "blocos") {
    const detModo = detectarOpcaoPorPalavras(textoNormalizado, tokens, BLOCOS_MODOS, "64");
    modoObj = detModo.opcao;
    const detEnt = detectarOpcaoPorPalavras(
      textoNormalizado,
      tokens,
      BLOCOS_ENTREGAS,
      modoObj.id === "torre" || modoObj.id === "plataforma" || modoObj.id === "bau_cheio" ? "chao" : "inventario"
    );
    modObj = detEnt.opcao;
    if (quantidade === null) {
      quantidade = modoObj.quantidade;
    }
  } else if (categoria === "modernos") {
    const detModo = detectarOpcaoPorPalavras(textoNormalizado, tokens, MODERNOS_MODOS, "padrao");
    modoObj = detModo.opcao;
    const detBonus = detectarOpcaoPorPalavras(textoNormalizado, tokens, MODERNOS_BONUS, "caixa_presente");
    modObj = detBonus.opcao;
    quantidade = quantidade || 1;
  } else {
    const detModo = detectarOpcaoPorPalavras(textoNormalizado, tokens, CONSUMIVEIS_MODOS, "pack");
    modoObj = detModo.opcao;
    const detBonus = detectarOpcaoPorPalavras(textoNormalizado, tokens, CONSUMIVEIS_BONUS, "neve");
    modObj = detBonus.opcao;
    if (quantidade === null) {
      quantidade = modoObj.quantidade;
    }
  }

  // Atualiza memória do jogador
  const chaveItem = `${categoria}|${itemBase.id}`;
  const memoriaDepois = registrarMemoriaJogador(jogador, categoria, chaveItem, itemBase.nome);
  const vezesItem = memoriaDepois.itens[chaveItem] || 1;

  // Monta descrição legível do pedido interpretado
  const partesResumo = [];
  if (categoria === "mobs") {
    partesResumo.push(sorteioMultiplo ? `${quantidade}x Bichos Aleatórios (destaque: ${itemBase.nome})` : `${quantidade}x ${itemBase.nome}`);
    if (modoObj.id === "chuva" || modoObj.id === "roda") partesResumo.push(`(${modoObj.nome})`);
    if (modObj.id !== "normal") partesResumo.push(`[${modObj.nome}]`);
  } else if (categoria === "equipamentos") {
    partesResumo.push(`${itemBase.nome} — ${modoObj.nome}`);
    if (modObj.id !== "normal") partesResumo.push(`[${modObj.nome}]`);
  } else if (categoria === "blocos") {
    partesResumo.push(`${itemBase.nome} — ${modoObj.nome}`);
    if (modoObj.id !== "torre" && modoObj.id !== "plataforma" && modoObj.id !== "bau_cheio") {
      partesResumo.push(`(${quantidade}x, ${modObj.nome})`);
    }
  } else if (categoria === "modernos") {
    const icone = itemBase.icone ? `${itemBase.icone} ` : "";
    partesResumo.push(`${icone}${itemBase.nome} — ${modoObj.nome}`);
    partesResumo.push(`[${modObj.nome}]`);
  } else {
    partesResumo.push(`${itemBase.nome} — ${modoObj.nome}`);
    partesResumo.push(`[${modObj.nome}]`);
  }

  if (extras.comFogos && modObj.id !== "fogos" && modObj.id !== "com_fogos") {
    partesResumo.push("+ Fogos");
  }

  const resumo = partesResumo.join(" ");

  // Escolhe fala bem-humorada combinando categoria + correção + memória
  const poolFalas = [...FALAS_ENTREGA_GERAL, ...(FALAS_POR_CATEGORIA[categoria] || [])];
  let fala = sortear(poolFalas, rng).replace("{resumo}", resumo);

  if (notaEspecial) {
    fala = `Ho, ho, ho! ${notaEspecial} ${fala.replace(/^Ho, ho, ho!\s*/i, "")}`;
  }

  if (correcao) {
    fala += ` (Entendi "${correcao.para}" no lugar de "${correcao.de}"!)`;
  }

  if (memoriaDepois.repeticoesSeguidas >= 2 || (vezesItem >= 3 && memoriaAntes.totalPedidos >= 2)) {
    const comentario = sortear(FALAS_REPETICAO, rng)
      .replace("{nome}", itemBase.nome)
      .replace("{vezes}", String(vezesItem));
    fala += ` ${comentario}`;
  }

  return {
    categoria,
    ehImproviso: false,
    pedidoOriginal: textoOriginal,
    itemBase,
    modo: modoObj,
    modificador: modObj,
    quantidadeSolicitada: quantidade,
    sorteioMultiplo,
    extras,
    correcaoAplicada: correcao,
    memoria: memoriaDepois,
    resumo,
    falaFinal: fala
  };
}
