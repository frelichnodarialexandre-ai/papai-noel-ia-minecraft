/**
 * Executor de presentes do Papai Noel (Minecraft Bedrock Script API @minecraft/server).
 *
 * Implementa as 3 travas de segurança obrigatórias:
 *  1) Limite anti-lag (máximo de 10 mobs por pedido; reduz pedidos exagerados com humor)
 *  2) Whitelist de IDs válidos e bloqueio de mobs/itens destrutivos quando modoCaos = false
 *  3) Adaptação segura de modificadores (bebê, nome colorido, encantamentos, poções)
 */

import * as mc from "@minecraft/server";

const { ItemStack, EnchantmentTypes, world } = mc;
const Potions = mc.Potions;

import {
  CONFIG_SEGURANCA,
  MOBS_BASE,
  obterWhitelists
} from "./catalogo.js";

import {
  FALAS_EXAGERO_TRENO,
  FALAS_CAOS_BLOQUEADO,
  NOMES_COLORIDOS_MOBS,
  sortear
} from "./ia_local.js";

const WHITELISTS = obterWhitelists();

// ============================================================================
// UTILITÁRIOS DE POSIÇÃO, PARTÍCULAS E SONS
// ============================================================================

/**
 * Calcula uma posição segura à frente do jogador para spawnar mobs ou colocar blocos.
 */
export function calcularPosicaoFrente(jogador, distancia = 3) {
  const pos = jogador.location;
  const dir = jogador.getViewDirection();
  const horiz = Math.hypot(dir.x, dir.z) || 1;
  return {
    x: pos.x + (dir.x / horiz) * distancia,
    y: pos.y + 0.5,
    z: pos.z + (dir.z / horiz) * distancia
  };
}

/**
 * Solta partículas de neve e estrelas verdes (villager_happy) com fallback seguro.
 */
export function soltarParticulasNatalinas(dimensao, local, intensidade = 10) {
  for (let i = 0; i < intensidade; i++) {
    const dx = (Math.random() - 0.5) * 2.2;
    const dy = Math.random() * 2.0 + 0.3;
    const dz = (Math.random() - 0.5) * 2.2;
    const ponto = { x: local.x + dx, y: local.y + dy, z: local.z + dz };

    try {
      dimensao.spawnParticle("minecraft:villager_happy", ponto);
    } catch {
      // Ignora caso partícula falhe fora de chunk carregado
    }

    try {
      dimensao.spawnParticle("minecraft:snowflake_particle", {
        x: ponto.x,
        y: ponto.y + 0.4,
        z: ponto.z
      });
    } catch {
      try {
        dimensao.spawnParticle("minecraft:snowballpoof_particle", ponto);
      } catch {
        // Fallback silencioso
      }
    }
  }
}

/**
 * Toca som natalino/de aldeão existente no jogo (ou o customizado de sound_definitions.json).
 */
export function tocarSomNatalino(dimensao, local, tipo = "entrega") {
  const somPrincipal = tipo === "aparecer" ? "natal.papai_noel.aparecer" : "natal.papai_noel.hohoho";
  const somFallback = tipo === "aparecer" ? "note.bell" : "mob.villager.yes";

  try {
    dimensao.playSound(somPrincipal, local, { volume: 1.0, pitch: tipo === "aparecer" ? 1.15 : 0.85 });
  } catch {
    try {
      dimensao.playSound(somFallback, local, { volume: 1.0, pitch: 0.9 });
    } catch {
      // Ignora em caso de erro de áudio
    }
  }

  if (tipo === "especial") {
    try {
      dimensao.playSound("random.levelup", local, { volume: 0.9, pitch: 1.2 });
    } catch {
      // Silencioso
    }
  }
}

/**
 * Lança fogos de artifício natalinos perto do local indicado.
 */
function soltarFogosNatalinos(dimensao, local, quantidade = 3) {
  const total = Math.min(Math.max(1, quantidade), 5);
  for (let i = 0; i < total; i++) {
    const pos = {
      x: local.x + (Math.random() - 0.5) * 3,
      y: local.y + 1.2,
      z: local.z + (Math.random() - 0.5) * 3
    };
    try {
      dimensao.spawnEntity("minecraft:fireworks_rocket", pos);
    } catch {
      soltarParticulasNatalinas(dimensao, pos, 6);
    }
  }
}

/**
 * Entrega um ItemStack no inventário do jogador; se estiver cheio, dropa no chão.
 */
function entregarItemNoInventarioOuChao(jogador, itemStack, modoEntrega = "inventario") {
  const dim = jogador.dimension;

  if (modoEntrega === "chao") {
    const pos = calcularPosicaoFrente(jogador, 2);
    dim.spawnItem(itemStack, pos);
    return;
  }

  if (modoEntrega === "chuva") {
    const pos = {
      x: jogador.location.x + (Math.random() - 0.5) * 4,
      y: jogador.location.y + 7,
      z: jogador.location.z + (Math.random() - 0.5) * 4
    };
    dim.spawnItem(itemStack, pos);
    return;
  }

  if (modoEntrega === "redor") {
    const ang = Math.random() * Math.PI * 2;
    const pos = {
      x: jogador.location.x + Math.cos(ang) * 2.5,
      y: jogador.location.y + 0.8,
      z: jogador.location.z + Math.sin(ang) * 2.5
    };
    dim.spawnItem(itemStack, pos);
    return;
  }

  // Padrão: inventário do jogador (com sobra no chão)
  try {
    const inv = jogador.getComponent("minecraft:inventory");
    const container = inv?.container;
    if (container) {
      const sobra = container.addItem(itemStack);
      if (sobra) {
        dim.spawnItem(sobra, calcularPosicaoFrente(jogador, 1.8));
      }
      return;
    }
  } catch {
    // Fallback para chão
  }
  dim.spawnItem(itemStack, calcularPosicaoFrente(jogador, 1.8));
}

/**
 * Cria um ItemStack validado contra a whitelist.
 */
function criarItemSeguro(itemId, quantidade = 1) {
  if (!WHITELISTS.itens.has(itemId)) {
    return null;
  }
  const qtdSegura = Math.max(1, Math.min(quantidade, CONFIG_SEGURANCA.maxItensPorPedido));
  try {
    const stack = new ItemStack(itemId, 1);
    const maxStack = stack.maxAmount || 64;
    stack.amount = Math.min(qtdSegura, maxStack);
    return stack;
  } catch {
    return null;
  }
}

// ============================================================================
// VALIDAÇÃO PURA DAS TRAVAS DE SEGURANÇA (USADA TAMBÉM NOS TESTES)
// ============================================================================

/**
 * Aplica as travas 1 (anti-lag) e 2 (whitelist + modoCaos) sobre um plano da IA.
 */
export function aplicarTravasSeguranca(plano, config = CONFIG_SEGURANCA, rng = Math.random) {
  const resultado = {
    ...plano,
    avisosSeguranca: [],
    quantidadeFinal: plano.quantidadeSolicitada || 1,
    bloqueadoPorCaos: false,
    reduzidoPorAntiLag: false
  };

  if (plano.ehImproviso) {
    return resultado;
  }

  // Trava 2A: Whitelist de IDs válidos
  if (plano.categoria === "mobs" && !WHITELISTS.entidades.has(plano.itemBase.id)) {
    resultado.bloqueadoPorCaos = true;
    resultado.itemBase = MOBS_BASE[0];
    resultado.avisosSeguranca.push("ID fora da whitelist substituído por Lobo seguro.");
  }

  if (plano.categoria === "modernos") {
    const itensValidos = (plano.itemBase.itens || []).filter((it) => WHITELISTS.itens.has(it.id));
    if (itensValidos.length === 0 && !plano.itemBase.entidadeSpawn) {
      resultado.bloqueadoPorCaos = true;
      resultado.avisosSeguranca.push("Kit moderno sem itens válidos na whitelist.");
    }
    if (plano.itemBase.entidadeSpawn && !WHITELISTS.entidades.has(plano.itemBase.entidadeSpawn)) {
      resultado.bloqueadoPorCaos = true;
      resultado.avisosSeguranca.push("Entidade de presente moderno fora da whitelist.");
    }
  } else if (plano.categoria !== "mobs" && !WHITELISTS.itens.has(plano.itemBase.id)) {
    resultado.bloqueadoPorCaos = true;
    resultado.avisosSeguranca.push("Item fora da whitelist bloqueado por segurança.");
  }

  // Trava 2B: Bloqueio de mobs/itens destrutivos quando modoCaos === false
  if (plano.itemBase?.perigoso && !config.modoCaos) {
    resultado.bloqueadoPorCaos = true;
    const falaCaos = sortear(FALAS_CAOS_BLOQUEADO, rng).replace("{nome}", plano.itemBase.nome);
    resultado.avisosSeguranca.push(falaCaos);

    if (plano.categoria === "mobs") {
      resultado.itemBase = MOBS_BASE.find((m) => m.id === "minecraft:snow_golem") || MOBS_BASE[0];
    } else {
      // Ex.: TNT bloqueado -> entrega lã vermelha + fogos de artifício
      resultado.itemBase = { id: "minecraft:red_wool", nome: "Lã Vermelha Natalina (substituto seguro da TNT)" };
      resultado.extras = { ...(plano.extras || {}), comFogos: true };
    }
  }

  // Trava 1: Limite anti-lag
  if (plano.categoria === "mobs") {
    const pedida = resultado.quantidadeFinal;
    if (pedida > config.maxMobsPorPedido) {
      resultado.reduzidoPorAntiLag = true;
      resultado.quantidadeFinal = config.maxMobsPorPedido;
      const falaExagero = sortear(FALAS_EXAGERO_TRENO, rng)
        .replace("{pedida}", String(pedida))
        .replace("{entregue}", String(config.maxMobsPorPedido));
      resultado.avisosSeguranca.push(falaExagero);
    }
  } else if (plano.categoria === "blocos") {
    if (plano.modo?.id !== "bau_cheio" && resultado.quantidadeFinal > config.maxItensPorPedido) {
      resultado.reduzidoPorAntiLag = true;
      resultado.quantidadeFinal = config.maxItensPorPedido;
      resultado.avisosSeguranca.push(
        `Reduzi a pilha para ${config.maxItensPorPedido} blocos por vez — pode pedir de novo quantas vezes quiser!`
      );
    }
  } else if (plano.categoria === "consumiveis") {
    if (resultado.quantidadeFinal > config.maxItensPorPedido) {
      resultado.reduzidoPorAntiLag = true;
      resultado.quantidadeFinal = config.maxItensPorPedido;
      resultado.avisosSeguranca.push(
        `O saco entregou ${config.maxItensPorPedido} unidades fresquinhas pra não esfriar a ceia!`
      );
    }
  }

  return resultado;
}

// ============================================================================
// EXECUÇÃO POR CATEGORIA
// ============================================================================

function executarMobs(jogador, planoSeguro) {
  const dim = jogador.dimension;
  const qtd = planoSeguro.quantidadeFinal;
  const padrao = planoSeguro.modo?.padrao || "frente";
  const modId = planoSeguro.modificador?.id || "normal";
  const amigaveis = MOBS_BASE.filter((m) => m.amigavel && !m.perigoso);

  let adaptouModificador = false;

  for (let i = 0; i < qtd; i++) {
    const mobInfo = planoSeguro.sorteioMultiplo ? sortear(amigaveis) : planoSeguro.itemBase;
    if (!WHITELISTS.entidades.has(mobInfo.id)) continue;

    // Calcula posição conforme modo (frente, chuva, roda)
    let pos;
    if (padrao === "chuva") {
      pos = {
        x: jogador.location.x + (Math.random() - 0.5) * 6,
        y: jogador.location.y + 8 + Math.random() * 4,
        z: jogador.location.z + (Math.random() - 0.5) * 6
      };
    } else if (padrao === "roda") {
      const ang = (i / Math.max(1, qtd)) * Math.PI * 2;
      pos = {
        x: jogador.location.x + Math.cos(ang) * 3.5,
        y: jogador.location.y + 0.5,
        z: jogador.location.z + Math.sin(ang) * 3.5
      };
    } else {
      const base = calcularPosicaoFrente(jogador, 3);
      pos = {
        x: base.x + (Math.random() - 0.5) * 2.5,
        y: base.y,
        z: base.z + (Math.random() - 0.5) * 2.5
      };
    }

    let ent;
    try {
      ent = dim.spawnEntity(mobInfo.id, pos);
    } catch {
      continue;
    }

    if (padrao === "chuva") {
      // Queda lenta para os bichos não se machucarem caindo do céu!
      try {
        ent.addEffect("slow_falling", 160, { amplifier: 0, showParticles: true });
      } catch {
        // Ignora se mob não aceitar efeito
      }
    }

    // Trava 3: Adaptação segura de modificadores em mobs
    if (modId === "rapido") {
      try {
        ent.addEffect("speed", 6000, { amplifier: 2, showParticles: true });
      } catch {
        adaptouModificador = true;
      }
    } else if (modId === "resistente") {
      try {
        ent.addEffect("resistance", 6000, { amplifier: 2, showParticles: true });
        ent.addEffect("regeneration", 6000, { amplifier: 1, showParticles: false });
      } catch {
        adaptouModificador = true;
      }
    } else if (modId === "bebe") {
      if (mobInfo.suportaBebe) {
        try {
          ent.triggerEvent("minecraft:entity_born");
        } catch {
          adaptouModificador = true;
          try {
            ent.addEffect("jump_boost", 2400, { amplifier: 1, showParticles: true });
          } catch {
            // Silencioso
          }
        }
      } else {
        adaptouModificador = true;
        try {
          ent.addEffect("jump_boost", 2400, { amplifier: 1, showParticles: true });
        } catch {
          // Silencioso
        }
        soltarParticulasNatalinas(dim, pos, 4);
      }
    } else if (modId === "nome_colorido") {
      try {
        ent.nameTag = sortear(NOMES_COLORIDOS_MOBS);
      } catch {
        adaptouModificador = true;
        soltarParticulasNatalinas(dim, pos, 4);
      }
    } else if (modId === "com_efeito") {
      try {
        ent.addEffect("speed", 3600, { amplifier: 1, showParticles: true });
        ent.addEffect("regeneration", 3600, { amplifier: 1, showParticles: true });
      } catch {
        adaptouModificador = true;
      }
      soltarParticulasNatalinas(dim, pos, 5);
    }
  }

  if (adaptouModificador) {
    planoSeguro.avisosSeguranca.push(
      "Nota natalina: algumas criaturas não suportam esse modificador direto, então apliquei um brilho/efeito mágico alternativo!"
    );
  }
}

/**
 * Aplica encantamentos compatíveis com segurança usando ItemEnchantableComponent.
 */
function aplicarEncantamentosSeguros(itemStack, listaEncantamentos, nivelDesejado) {
  if (!itemStack || !listaEncantamentos?.length || nivelDesejado <= 0) return;
  try {
    const encComp = itemStack.getComponent("minecraft:enchantable");
    if (!encComp) return;

    for (const encId of listaEncantamentos) {
      try {
        const tipo = EnchantmentTypes.get(encId);
        if (!tipo) continue;
        const nivelFinal = Math.min(nivelDesejado, tipo.maxLevel || 1);
        const encObj = { type: tipo, level: nivelFinal };
        if (encComp.canAddEnchantment(encObj)) {
          encComp.addEnchantment(encObj);
        }
      } catch {
        // Ignora encantamento incompatível com este item específico
      }
    }
  } catch {
    // Item não encantável
  }
}

function executarEquipamentos(jogador, planoSeguro) {
  const modo = planoSeguro.modo?.id || "bom";
  const mod = planoSeguro.modificador;
  const nivel = planoSeguro.modo?.nivelBase ?? 2;

  const encantamentosBase = ["unbreaking", "mending"];
  const encantamentosExtras = mod?.encantamentos || [];
  const listaFinal = modo === "simples" ? [] : [...encantamentosExtras, ...encantamentosBase];

  const itensParaEntregar = [];

  if (modo === "kit") {
    // Monta kit completo compatível com o tier do equipamento pedido
    const tier = ["ferro", "ouro", "diamante", "netherita"].includes(planoSeguro.itemBase.tier)
      ? planoSeguro.itemBase.tier
      : "diamond";
    const prefixo =
      tier === "ferro" ? "iron" : tier === "ouro" ? "golden" : tier === "netherita" ? "netherite" : "diamond";

    itensParaEntregar.push(
      `minecraft:${prefixo}_helmet`,
      `minecraft:${prefixo}_chestplate`,
      `minecraft:${prefixo}_leggings`,
      `minecraft:${prefixo}_boots`,
      `minecraft:${prefixo}_sword`,
      `minecraft:${prefixo}_pickaxe`,
      "minecraft:shield"
    );
    if (!itensParaEntregar.includes(planoSeguro.itemBase.id)) {
      itensParaEntregar.unshift(planoSeguro.itemBase.id);
    }
  } else {
    itensParaEntregar.push(planoSeguro.itemBase.id);
  }

  for (const idItem of itensParaEntregar) {
    const stack = criarItemSeguro(idItem, 1);
    if (!stack) continue;
    aplicarEncantamentosSeguros(stack, listaFinal, nivel);
    try {
      stack.nameTag = `§c❄ §f${planoSeguro.itemBase.nome} do Noel`;
    } catch {
      // Alguns itens podem não aceitar nameTag
    }
    entregarItemNoInventarioOuChao(jogador, stack, "inventario");
  }

  // Se for arco ou besta, manda flechas junto de brinde!
  if (planoSeguro.itemBase.id === "minecraft:bow" || planoSeguro.itemBase.id === "minecraft:crossbow") {
    const flechas = criarItemSeguro("minecraft:arrow", 64);
    if (flechas) entregarItemNoInventarioOuChao(jogador, flechas, "inventario");
  }

  // Se for elitro, manda fogos junto pra voar!
  if (planoSeguro.itemBase.id === "minecraft:elytra") {
    const fogos = criarItemSeguro("minecraft:firework_rocket", 32);
    if (fogos) entregarItemNoInventarioOuChao(jogador, fogos, "inventario");
  }

  if (mod?.efeitoJogador) {
    try {
      jogador.addEffect(mod.efeitoJogador, 1200, { amplifier: 1, showParticles: true });
      jogador.addEffect("haste", 1200, { amplifier: 1, showParticles: true });
    } catch {
      // Silencioso
    }
  }
}

function executarBlocos(jogador, planoSeguro) {
  const dim = jogador.dimension;
  const modo = planoSeguro.modo?.id || "64";
  const entrega = planoSeguro.modificador?.id || "inventario";
  const blocoId = planoSeguro.itemBase.id;

  if (modo === "torre") {
    const base = calcularPosicaoFrente(jogador, 3);
    const bx = Math.floor(base.x);
    const by = Math.floor(jogador.location.y);
    const bz = Math.floor(base.z);
    let colocados = 0;

    for (let y = 0; y < 10 && colocados < CONFIG_SEGURANCA.maxBlocosConstrucao; y++) {
      try {
        const bloco = dim.getBlock({ x: bx, y: by + y, z: bz });
        if (bloco && bloco.isAir) {
          bloco.setType(blocoId);
          colocados++;
        }
      } catch {
        // Ignora fora dos limites verticais
      }
    }
    if (colocados === 0) {
      const stack = criarItemSeguro(blocoId, 16);
      if (stack) entregarItemNoInventarioOuChao(jogador, stack, "inventario");
    }
    return;
  }

  if (modo === "plataforma") {
    const base = calcularPosicaoFrente(jogador, 4);
    const cx = Math.floor(base.x);
    const cy = Math.floor(jogador.location.y) - 1;
    const cz = Math.floor(base.z);
    let colocados = 0;

    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (colocados >= CONFIG_SEGURANCA.maxBlocosConstrucao) break;
        try {
          const bloco = dim.getBlock({ x: cx + dx, y: cy, z: cz + dz });
          if (bloco && bloco.isAir) {
            bloco.setType(blocoId);
            colocados++;
          }
        } catch {
          // Ignora fora do mundo
        }
      }
    }
    if (colocados === 0) {
      const stack = criarItemSeguro(blocoId, 25);
      if (stack) entregarItemNoInventarioOuChao(jogador, stack, "inventario");
    }
    return;
  }

  if (modo === "bau_cheio") {
    const posFrente = calcularPosicaoFrente(jogador, 2);
    const bx = Math.floor(posFrente.x);
    const by = Math.floor(jogador.location.y);
    const bz = Math.floor(posFrente.z);
    try {
      const bloco = dim.getBlock({ x: bx, y: by, z: bz });
      if (bloco && bloco.isAir) {
        bloco.setType("minecraft:chest");
        const inv = bloco.getComponent("minecraft:inventory");
        const container = inv?.container;
        if (container) {
          for (let slot = 0; slot < Math.min(27, container.size); slot++) {
            const stack = criarItemSeguro(blocoId, 64);
            if (stack) container.setItem(slot, stack);
          }
          return;
        }
      }
    } catch {
      // Fallback: entrega 4 packs direto no inventário
    }
    for (let p = 0; p < 4; p++) {
      const stack = criarItemSeguro(blocoId, 64);
      if (stack) entregarItemNoInventarioOuChao(jogador, stack, "inventario");
    }
    return;
  }

  // Modos 16 ou 64 com entrega configurada (inventario, chao, chuva, redor)
  const qtd = planoSeguro.quantidadeFinal;
  if (entrega === "chuva" || entrega === "redor") {
    const pacotes = Math.min(8, Math.max(1, Math.ceil(qtd / 8)));
    const porPacote = Math.max(1, Math.floor(qtd / pacotes));
    for (let i = 0; i < pacotes; i++) {
      const stack = criarItemSeguro(blocoId, porPacote);
      if (stack) entregarItemNoInventarioOuChao(jogador, stack, entrega);
    }
  } else {
    const stack = criarItemSeguro(blocoId, qtd);
    if (stack) entregarItemNoInventarioOuChao(jogador, stack, entrega);
  }
}

function criarPocaoSegura(itemBase) {
  try {
    if (Potions && typeof Potions.resolve === "function" && itemBase.pocaoTipo) {
      const pocao = Potions.resolve(itemBase.pocaoTipo, "Normal");
      if (pocao) {
        pocao.nameTag = `§d✦ §f${itemBase.nome}`;
        return pocao;
      }
    }
  } catch {
    // Fallback para frasco padrão com efeito imediato
  }
  const fallback = criarItemSeguro("minecraft:potion", 1);
  if (fallback) {
    try {
      fallback.nameTag = `§d✦ §f${itemBase.nome}`;
    } catch {
      // Silencioso
    }
  }
  return fallback;
}

function executarConsumiveis(jogador, planoSeguro) {
  const modo = planoSeguro.modo?.id || "pack";
  const bonus = planoSeguro.modificador?.id || "neve";
  const itemBase = planoSeguro.itemBase;

  if (itemBase.tipo === "pocao") {
    const qtdPocoes = modo === "unidade" ? 1 : modo === "pack" ? 6 : 3;
    for (let i = 0; i < qtdPocoes; i++) {
      const p = criarPocaoSegura(itemBase);
      if (p) entregarItemNoInventarioOuChao(jogador, p, "inventario");
    }
    // Aplica o efeito mágico imediatamente no modo mega_efeito ou elixires especiais!
    if (itemBase.efeito && (modo === "mega_efeito" || itemBase.pocaoTipo === "water")) {
      try {
        const duracao = itemBase.efeito === "instant_health" ? 20 : 2400;
        const amp = modo === "mega_efeito" ? 2 : 1;
        jogador.addEffect(itemBase.efeito, duracao, { amplifier: amp, showParticles: true });
      } catch {
        // Silencioso
      }
    }
  } else {
    const stack = criarItemSeguro(itemBase.id, planoSeguro.quantidadeFinal);
    if (stack) entregarItemNoInventarioOuChao(jogador, stack, "inventario");

    if (modo === "banquete") {
      const mesa = ["minecraft:cooked_chicken", "minecraft:pumpkin_pie", "minecraft:cake", "minecraft:golden_apple"];
      for (const id of mesa) {
        const extra = criarItemSeguro(id, id === "minecraft:cake" ? 1 : 8);
        if (extra) entregarItemNoInventarioOuChao(jogador, extra, "inventario");
      }
    } else if (modo === "combo") {
      const combo = ["minecraft:cookie", "minecraft:milk_bucket", "minecraft:honey_bottle"];
      for (const id of combo) {
        const extra = criarItemSeguro(id, id === "minecraft:cookie" ? 16 : 1);
        if (extra) entregarItemNoInventarioOuChao(jogador, extra, "inventario");
      }
    } else if (modo === "mega_efeito") {
      try {
        jogador.addEffect("speed", 1800, { amplifier: 1, showParticles: true });
        jogador.addEffect("regeneration", 600, { amplifier: 1, showParticles: true });
        jogador.addEffect("absorption", 1800, { amplifier: 1, showParticles: true });
      } catch {
        // Silencioso
      }
    }
  }

  // Bônus dos consumíveis
  if (bonus === "fogos") {
    soltarFogosNatalinos(jogador.dimension, jogador.location, 3);
  } else if (bonus === "neve") {
    soltarParticulasNatalinas(jogador.dimension, jogador.location, 18);
  } else if (bonus === "som_especial") {
    tocarSomNatalino(jogador.dimension, jogador.location, "especial");
  } else if (bonus === "aviso_chat") {
    try {
      world.sendMessage(`§a❄ §c[Natal] §f${jogador.name} recebeu um banquete especial do Papai Noel: §e${itemBase.nome}§f!`);
    } catch {
      // Silencioso
    }
  }
}

function executarImproviso(jogador, planoSeguro) {
  for (const it of planoSeguro.itens || []) {
    const stack = criarItemSeguro(it.id, it.quantidade || 1);
    if (stack) {
      try {
        stack.nameTag = `§6★ §f${it.nome} (Improviso do Noel)`;
      } catch {
        // Silencioso
      }
      entregarItemNoInventarioOuChao(jogador, stack, "inventario");
    }
  }

  if (planoSeguro.mobSubstituto && WHITELISTS.entidades.has(planoSeguro.mobSubstituto)) {
    try {
      const ent = jogador.dimension.spawnEntity(planoSeguro.mobSubstituto, calcularPosicaoFrente(jogador, 3));
      ent.nameTag = "§6★ §fImproviso do Papai Noel §6★";
    } catch {
      // Silencioso
    }
  }
}

function montarMiniTv(jogador) {
  const dim = jogador.dimension;
  const base = calcularPosicaoFrente(jogador, 3);
  const bx = Math.floor(base.x);
  const by = Math.floor(jogador.location.y);
  const bz = Math.floor(base.z);

  try {
    // Base/rack com soundbar (jukebox) no centro + tela 3x2 de concreto preto em blocos de ar
    const rack = dim.getBlock({ x: bx, y: by, z: bz });
    if (rack && rack.isAir) rack.setType("minecraft:jukebox");

    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = 1; dy <= 2; dy++) {
        const tela = dim.getBlock({ x: bx + dx, y: by + dy, z: bz });
        if (tela && tela.isAir) {
          tela.setType("minecraft:black_concrete");
        }
      }
    }
  } catch {
    // Ignora caso fora de limites ou chunk não carregado
  }
}

function executarModernos(jogador, planoSeguro) {
  const itemBase = planoSeguro.itemBase;
  const modo = planoSeguro.modo || { id: "padrao", nome: "Edição Clássica" };
  const bonus = planoSeguro.modificador?.id || "caixa_presente";
  const icone = itemBase.icone ? `${itemBase.icone} ` : "🎁 ";

  // 1) Spawna entidade especial (ex.: Trenó do Papai Noel dirigível, Drone, Robô, Pelúcia)
  if (itemBase.entidadeSpawn && WHITELISTS.entidades.has(itemBase.entidadeSpawn)) {
    const pos = calcularPosicaoFrente(jogador, 3.5);
    try {
      const ent = jogador.dimension.spawnEntity(itemBase.entidadeSpawn, pos);
      ent.nameTag = `§c${icone}§f${itemBase.nome}`;
      soltarParticulasNatalinas(jogador.dimension, pos, 16);
    } catch {
      // Silencioso
    }
  }

  // 2) Entrega os itens do kit temático renomeados com a edição escolhida
  const sufixoEdicao = modo.id === "padrao" ? "" : ` (${modo.nome})`;
  for (const it of itemBase.itens || []) {
    const stack = criarItemSeguro(it.id, it.quantidade || 1);
    if (!stack) continue;
    try {
      if (it.id !== "natal:saco_presentes") {
        stack.nameTag = `§b${icone}§f${it.nome}${sufixoEdicao}`;
      }
    } catch {
      // Silencioso
    }
    entregarItemNoInventarioOuChao(jogador, stack, "inventario");
  }

  // 3) Extras conforme edição (Gamer RGB, Ouro Luxo, Kit Completo, Especial de Natal)
  if (modo.comLuzRgb) {
    const led = criarItemSeguro("minecraft:redstone_lamp", 4);
    if (led) {
      try {
        led.nameTag = "§d✦ §fFita LED Gamer RGB";
      } catch {
        // Silencioso
      }
      entregarItemNoInventarioOuChao(jogador, led, "inventario");
    }
  }
  if (modo.comOuro) {
    const ouro = criarItemSeguro("minecraft:gold_ingot", 4);
    if (ouro) entregarItemNoInventarioOuChao(jogador, ouro, "inventario");
  }
  if (modo.comBiscoito) {
    const biscoitos = criarItemSeguro("minecraft:cookie", 8);
    if (biscoitos) entregarItemNoInventarioOuChao(jogador, biscoitos, "inventario");
  }
  if (modo.montarSePossivel && itemBase.montarMiniEstrutura === "tv") {
    montarMiniTv(jogador);
  }

  // 4) Efeito temático no jogador (ex.: velocidade na Bicicleta/Skate/Patinete/Carro/Moto)
  if (itemBase.efeitoJogador) {
    try {
      const amp = modo.id === "pro" || modo.id === "ouro_luxo" || modo.id === "gamer_rgb" ? 2 : 1;
      jogador.addEffect(itemBase.efeitoJogador, 2400, { amplifier: amp, showParticles: true });
    } catch {
      // Silencioso
    }
  }

  // 5) Bônus/embalagem do presente moderno
  if (bonus === "com_fogos") {
    soltarFogosNatalinos(jogador.dimension, jogador.location, 3);
  } else if (bonus === "com_neve") {
    soltarParticulasNatalinas(jogador.dimension, jogador.location, 20);
  } else if (bonus === "com_musica") {
    tocarSomNatalino(jogador.dimension, jogador.location, "especial");
  } else if (bonus === "com_efeito_vip") {
    try {
      jogador.addEffect("speed", 1800, { amplifier: 1, showParticles: true });
      jogador.addEffect("regeneration", 600, { amplifier: 1, showParticles: true });
    } catch {
      // Silencioso
    }
  }
}

/**
 * Entrega 1 Saco de Presentes do Papai Noel (item clicável) para o jogador.
 */
export function entregarSacoPresentes(jogador) {
  const stack = criarItemSeguro("natal:saco_presentes", 1);
  if (stack) {
    entregarItemNoInventarioOuChao(jogador, stack, "inventario");
    return true;
  }
  return false;
}

// ============================================================================
// FUNÇÃO PRINCIPAL DO EXECUTOR
// ============================================================================

/**
 * Executa o plano de presente no mundo com todas as travas de segurança e efeitos.
 */
export function executarPresente(jogador, plano, papaiNoel = null) {
  const planoSeguro = aplicarTravasSeguranca(plano, CONFIG_SEGURANCA);

  if (planoSeguro.ehImproviso) {
    executarImproviso(jogador, planoSeguro);
  } else if (planoSeguro.categoria === "mobs") {
    executarMobs(jogador, planoSeguro);
  } else if (planoSeguro.categoria === "equipamentos") {
    executarEquipamentos(jogador, planoSeguro);
  } else if (planoSeguro.categoria === "blocos") {
    executarBlocos(jogador, planoSeguro);
  } else if (planoSeguro.categoria === "consumiveis") {
    executarConsumiveis(jogador, planoSeguro);
  } else if (planoSeguro.categoria === "modernos") {
    executarModernos(jogador, planoSeguro);
  }

  // Extras universais (ex.: "5 raposas rápidas com fogos")
  if (planoSeguro.extras?.comFogos) {
    soltarFogosNatalinos(jogador.dimension, jogador.location, 3);
  }
  if (planoSeguro.extras?.comSomEspecial) {
    tocarSomNatalino(jogador.dimension, jogador.location, "especial");
  }
  if (planoSeguro.extras?.comAvisoChat && planoSeguro.categoria !== "consumiveis") {
    try {
      world.sendMessage(`§c✦ §fO Papai Noel acabou de presentear §e${jogador.name}§f com §a${planoSeguro.resumo}§f!`);
    } catch {
      // Silencioso
    }
  }

  // Efeitos visuais no Papai Noel e no jogador
  const pontoEfeito = papaiNoel ? papaiNoel.location : jogador.location;
  soltarParticulasNatalinas(jogador.dimension, pontoEfeito, 14);
  tocarSomNatalino(jogador.dimension, pontoEfeito, "entrega");

  // Envia a fala do Papai Noel + avisos de segurança no chat
  try {
    jogador.sendMessage(`§c[Papai Noel] §f${planoSeguro.falaFinal}`);
    for (const aviso of planoSeguro.avisosSeguranca) {
      jogador.sendMessage(`§e[Papai Noel] §7${aviso}`);
    }
  } catch {
    // Silencioso
  }

  return planoSeguro;
}
