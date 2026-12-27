/**
 * Ponto de entrada principal do Add-on Papai Noel IA v1.1 (Minecraft Bedrock Edition).
 *
 * 100% compatível com Minecraft PE 1.21+ SEM precisar ativar APIs Beta nem cheats!
 *
 * Formas de pedir presentes infinitos (+10.786 combinações):
 *  1) Toque com o Saco de Presentes na mão (abre Menu Interativo com texto livre e atalhos!)
 *  2) Toque no Papai Noel ("Pedir Presente" -> abre o mesmo Menu Interativo!)
 *  3) Comando estável no chat: /scriptevent natal:presente <pedido>
 *  4) Suporte automático para !presente <pedido> e /presente <pedido> se a versão suportar
 */

import * as mc from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";

import { calcularEstatisticasCatalogo } from "./catalogo.js";
import { interpretarPedido, FALAS_APARECER, sortear } from "./ia_local.js";
import {
  executarPresente,
  entregarSacoPresentes,
  soltarParticulasNatalinas,
  tocarSomNatalino
} from "./executor.js";

const { world, system, Player } = mc;

// ============================================================================
// CONFIGURAÇÕES PRINCIPAIS (AJUSTE SE DESEJAR)
// ============================================================================
const CONFIG_SPAWN = {
  // Intervalo aleatório do spawn automático (em segundos): padrão 1 a 3 minutos
  minSegundos: 60,
  maxSegundos: 180,
  // Distância mínima e máxima (em blocos) em que o Papai Noel surge do nada
  distanciaMinBlocos: 5,
  distanciaMaxBlocos: 8,
  // Raio em que já considera que existe um Papai Noel por perto (evita duplicatas)
  raioVerificacaoProximo: 24,
  // Distância máxima para apenas animar; se mais longe, teleporta para perto ao entregar
  raioEntregaImediata: 10
};

const ID_PAPAI_NOEL = "natal:papai_noel";
const ANIMACAO_ENTREGAR = "animation.papai_noel.entregar";

const proximoSpawnPorJogador = new Map();
const ultimoToqueMenuPorJogador = new Map();
let loopIniciado = false;

// ============================================================================
// UTILITÁRIOS DE SPAWN E TELEPORTE DO PAPAI NOEL
// ============================================================================

function sortearProximoIntervaloMs() {
  const min = CONFIG_SPAWN.minSegundos;
  const max = Math.max(min, CONFIG_SPAWN.maxSegundos);
  const segundos = min + Math.random() * (max - min);
  return Math.floor(segundos * 1000);
}

function encontrarChaoSeguro(dimensao, x, yBase, z) {
  const xi = Math.floor(x);
  const yi = Math.floor(yBase);
  const zi = Math.floor(z);

  for (let offset = 3; offset >= -4; offset--) {
    const y = yi + offset;
    try {
      const abaixo = dimensao.getBlock({ x: xi, y: y - 1, z: zi });
      const pes = dimensao.getBlock({ x: xi, y, z: zi });
      const cabeca = dimensao.getBlock({ x: xi, y: y + 1, z: zi });

      const chaoValido = abaixo && !abaixo.isAir && !abaixo.isLiquid;
      const espacoLivre = pes && pes.isAir && cabeca && cabeca.isAir;

      if (chaoValido && espacoLivre) {
        return { x: xi + 0.5, y, z: zi + 0.5 };
      }
    } catch {
      // Chunk não carregado ou fora dos limites verticais
    }
  }

  return { x: xi + 0.5, y: yi + 0.5, z: zi + 0.5 };
}

function escolherPosicaoPertoDoJogador(jogador, distMin, distMax, naFrente = false) {
  const base = jogador.location;
  const dim = jogador.dimension;

  if (naFrente) {
    const dir = jogador.getViewDirection();
    const horiz = Math.hypot(dir.x, dir.z) || 1;
    const dist = (distMin + distMax) / 2;
    const tx = base.x + (dir.x / horiz) * dist;
    const tz = base.z + (dir.z / horiz) * dist;
    return encontrarChaoSeguro(dim, tx, base.y, tz);
  }

  for (let tentativa = 0; tentativa < 6; tentativa++) {
    const angulo = Math.random() * Math.PI * 2;
    const distancia = distMin + Math.random() * (distMax - distMin);
    const tx = base.x + Math.cos(angulo) * distancia;
    const tz = base.z + Math.sin(angulo) * distancia;
    const candidato = encontrarChaoSeguro(dim, tx, base.y, tz);
    if (candidato) return candidato;
  }

  return { x: base.x + distMin, y: base.y + 0.5, z: base.z };
}

function buscarPapaiNoelProximo(jogador, raioMaximo) {
  try {
    const encontrados = jogador.dimension.getEntities({
      type: ID_PAPAI_NOEL,
      location: jogador.location,
      maxDistance: raioMaximo,
      closest: 1
    });
    return encontrados.length > 0 ? encontrados[0] : null;
  } catch {
    return null;
  }
}

function orientarParaJogador(noel, jogador) {
  try {
    if (typeof noel.lookAt === "function") {
      noel.lookAt({
        x: jogador.location.x,
        y: jogador.location.y + 1.5,
        z: jogador.location.z
      });
    }
  } catch {
    // Opcional dependendo da versão do Bedrock
  }
}

function garantirPapaiNoelPerto(jogador, modoEntrega = true) {
  const dim = jogador.dimension;
  let noel = buscarPapaiNoelProximo(jogador, CONFIG_SPAWN.raioEntregaImediata);

  if (noel) {
    orientarParaJogador(noel, jogador);
    return noel;
  }

  const posDestino = modoEntrega
    ? escolherPosicaoPertoDoJogador(jogador, 2.5, 4.0, true)
    : escolherPosicaoPertoDoJogador(
        jogador,
        CONFIG_SPAWN.distanciaMinBlocos,
        CONFIG_SPAWN.distanciaMaxBlocos,
        false
      );

  const noelDistante = buscarPapaiNoelProximo(jogador, 64);
  if (noelDistante) {
    try {
      noelDistante.teleport(posDestino, { dimension: dim });
      orientarParaJogador(noelDistante, jogador);
      soltarParticulasNatalinas(dim, posDestino, 14);
      tocarSomNatalino(dim, posDestino, "aparecer");
      return noelDistante;
    } catch {
      // Se falhar teleporte, invoca um novo
    }
  }

  try {
    noel = dim.spawnEntity(ID_PAPAI_NOEL, posDestino);
    noel.nameTag = "§c✦ §fPapai Noel §c✦";
    orientarParaJogador(noel, jogador);
    soltarParticulasNatalinas(dim, posDestino, 16);
    tocarSomNatalino(dim, posDestino, "aparecer");
    return noel;
  } catch {
    return null;
  }
}

function dispararAnimacaoEntregar(noel) {
  if (!noel) return;
  try {
    noel.playAnimation(ANIMACAO_ENTREGAR, { blendOutTime: 0.25 });
  } catch {
    // Fallback silencioso
  }
}

// ============================================================================
// PROCESSAMENTO DE PEDIDOS DE PRESENTES (SEM COOLDOWN E SEM CUSTO)
// ============================================================================

function mostrarAjudaNatalina(jogador) {
  const stats = calcularEstatisticasCatalogo();
  jogador.sendMessage(
    [
      "§c✦ §f=== §aPapai Noel IA (Presentes Infinitos) §f=== §c✦",
      `§7Total: §e${stats.totalCombinacoes.toLocaleString("pt-BR")}§7 combinações offline!`,
      "§fComo pedir presentes:",
      "§71) §aUse o Saco de Presentes §fna mão (ou toque no Papai Noel)!",
      "§72) §fOu digite no chat: §a/scriptevent natal:presente <pedido>",
      "§7Exemplos: §ftv kit completo §7| §fbicicleta §7| §fps5 gamer §7| §ftreno §7| §fquero bichos §7| §ffoguete de pizza"
    ].join("\n")
  );
}

function processarPedidoPresente(jogador, textoPedido) {
  if (!jogador) return;

  const limpo = (textoPedido || "").trim();
  if (/^(ajuda|help|\?)$/i.test(limpo)) {
    mostrarAjudaNatalina(jogador);
    return;
  }

  const noel = garantirPapaiNoelPerto(jogador, true);
  dispararAnimacaoEntregar(noel);

  const plano = interpretarPedido(limpo, jogador);
  executarPresente(jogador, plano, noel);
}

// ============================================================================
// MENU INTERATIVO NATIVO (FUNCIONA 100% NO CELULAR SEM APIs BETA!)
// ============================================================================

function abrirCaixaPedidoLivre(jogador) {
  const modal = new ModalFormData()
    .title("§c✦ Pedir Presente ao Papai Noel")
    .textField(
      "Digite qualquer presente (mais de 10.700 combinações!):",
      "Ex.: ps5 gamer, tv, bicicleta, treno, 5 raposas, foguete de pizza"
    );

  modal.show(jogador).then((res) => {
    if (res.canceled || !res.formValues) return;
    const texto = String(res.formValues[0] || "").trim();
    processarPedidoPresente(jogador, texto || "surpresa");
  }).catch(() => {});
}

function abrirMenuPapaiNoel(jogador) {
  const agora = Date.now();
  const ultimo = ultimoToqueMenuPorJogador.get(jogador.id) || 0;
  if (agora - ultimo < 500) return;
  ultimoToqueMenuPorJogador.set(jogador.id, agora);

  const stats = calcularEstatisticasCatalogo();
  const menu = new ActionFormData()
    .title("§c✦ Papai Noel — Presentes Infinitos")
    .body(`§fHo, ho, ho! Escolha um atalho ou digite §equalquer presente§f (${stats.totalCombinacoes.toLocaleString("pt-BR")} combinações offline):`)
    .button("§a✎ Digitar qualquer presente...")
    .button("§6★ Presente Surpresa!")
    .button("§b📺 Smart TV 4K (Kit Completo)")
    .button("§a🚲 Bicicleta Pro com Fogos")
    .button("§9🎮 PlayStation 5 (PS5 Gamer)")
    .button("§c🛷 Trenó do Papai Noel")
    .button("§e🐾 Bichos Aleatórios")
    .button("§d⚔ Kit Armadura Netherita OP")
    .button("§b💎 Torre de Diamante")
    .button("§6🎂 Banquete de Natal")
    .button("§e♥ Meu Presente Favorito");

  const atalhos = [
    null,
    "surpresa",
    "tv kit completo",
    "bicicleta pro com fogos",
    "ps5 gamer rgb",
    "treno do papai noel",
    "quero bichos",
    "kit armadura de netherita maximo",
    "torre de diamante",
    "banquete de bolo com neve",
    "meu favorito"
  ];

  menu.show(jogador).then((res) => {
    if (res.canceled || res.selection === undefined) return;
    if (res.selection === 0) {
      abrirCaixaPedidoLivre(jogador);
      return;
    }
    const pedido = atalhos[res.selection] || "surpresa";
    processarPedidoPresente(jogador, pedido);
  }).catch(() => {
    // Fallback se UI estiver ocupada: entrega presente surpresa direto
    processarPedidoPresente(jogador, "surpresa");
  });
}

// 1) Usar o Saco de Presentes na mão abre o Menu de Pedidos!
if (world.afterEvents?.itemUse) {
  world.afterEvents.itemUse.subscribe((ev) => {
    const jogador = ev.source;
    const item = ev.itemStack;
    if (!(jogador instanceof Player) || !item || item.typeId !== "natal:saco_presentes") return;
    abrirMenuPapaiNoel(jogador);
  });
}

// 2) Tocar/Interagir direto no Papai Noel abre o Menu de Pedidos!
if (world.afterEvents?.playerInteractWithEntity) {
  world.afterEvents.playerInteractWithEntity.subscribe((ev) => {
    const jogador = ev.player;
    const alvo = ev.target;
    if (!jogador || !alvo || alvo.typeId !== ID_PAPAI_NOEL) return;
    abrirMenuPapaiNoel(jogador);
  });
}

// 3) Comando estável /scriptevent natal:presente <pedido> (funciona em todas as 1.21+ sem Beta!)
if (system.afterEvents?.scriptEventReceive) {
  system.afterEvents.scriptEventReceive.subscribe((ev) => {
    if (ev.id !== "natal:presente") return;
    const jogador = ev.sourceEntity instanceof Player ? ev.sourceEntity : world.getAllPlayers()[0];
    if (!jogador) return;
    processarPedidoPresente(jogador, ev.message || "surpresa");
  });
}

// 4) Suporte opcional automático a /presente (CustomCommandRegistry em 2.1+) sem quebrar em 1.12
try {
  if (system.beforeEvents?.startup && mc.CommandPermissionLevel && mc.CustomCommandParamType && mc.CustomCommandStatus) {
    system.beforeEvents.startup.subscribe((init) => {
      try {
        const registry = init.customCommandRegistry;
        if (!registry || typeof registry.registerCommand !== "function") return;
        const parametrosOpcionais = [
          { name: "pedido1", type: mc.CustomCommandParamType.String },
          { name: "pedido2", type: mc.CustomCommandParamType.String },
          { name: "pedido3", type: mc.CustomCommandParamType.String },
          { name: "pedido4", type: mc.CustomCommandParamType.String },
          { name: "pedido5", type: mc.CustomCommandParamType.String },
          { name: "pedido6", type: mc.CustomCommandParamType.String },
          { name: "pedido7", type: mc.CustomCommandParamType.String },
          { name: "pedido8", type: mc.CustomCommandParamType.String }
        ];
        registry.registerCommand(
          {
            name: "natal:presente",
            description: "Pede um presente infinito ao Papai Noel",
            permissionLevel: mc.CommandPermissionLevel.Any,
            cheatsRequired: false,
            optionalParameters: parametrosOpcionais
          },
          (origin, ...palavras) => {
            const origemJogador = origin.initiator ?? origin.sourceEntity;
            if (!(origemJogador instanceof Player)) {
              return { status: mc.CustomCommandStatus.Failure, message: "Apenas jogadores podem pedir presentes!" };
            }
            const texto = palavras.filter((p) => typeof p === "string" && p.trim().length > 0).join(" ");
            system.run(() => processarPedidoPresente(origemJogador, texto));
            return { status: mc.CustomCommandStatus.Success };
          }
        );
      } catch {
        // Silencioso
      }
    });
  }
} catch {
  // Silencioso
}

// 5) Suporte opcional automático a !presente no chat (caso APIs Beta/chatSend esteja disponível)
try {
  if (world.beforeEvents?.chatSend) {
    world.beforeEvents.chatSend.subscribe((event) => {
      const mensagem = (event.message || "").trim();
      const match = mensagem.match(/^!(?:presente|noel)\b(.*)$/i);
      if (!match) return;
      event.cancel = true;
      const jogador = event.sender;
      const textoPedido = (match[1] || "").trim();
      system.run(() => processarPedidoPresente(jogador, textoPedido));
    });
  }
} catch {
  // Silencioso
}

// ============================================================================
// LOOP DE SPAWN AUTOMÁTICO DO NADA (A CADA 1 A 3 MINUTOS, QUALQUER BIOMA)
// ============================================================================
function iniciarLoopSpawnAutomatico() {
  if (loopIniciado) return;
  loopIniciado = true;

  system.runInterval(() => {
    const agora = Date.now();
    const jogadores = world.getAllPlayers();

    for (const jogador of jogadores) {
      const idJogador = jogador.id;
      let horarioAlvo = proximoSpawnPorJogador.get(idJogador);

      if (!horarioAlvo) {
        proximoSpawnPorJogador.set(idJogador, agora + sortearProximoIntervaloMs());
        continue;
      }

      if (agora < horarioAlvo) continue;

      proximoSpawnPorJogador.set(idJogador, agora + sortearProximoIntervaloMs());

      const jaTemPerto = buscarPapaiNoelProximo(jogador, CONFIG_SPAWN.raioVerificacaoProximo);
      if (jaTemPerto) continue;

      const posSpawn = escolherPosicaoPertoDoJogador(
        jogador,
        CONFIG_SPAWN.distanciaMinBlocos,
        CONFIG_SPAWN.distanciaMaxBlocos,
        false
      );

      try {
        const noel = jogador.dimension.spawnEntity(ID_PAPAI_NOEL, posSpawn);
        noel.nameTag = "§c✦ §fPapai Noel §c✦";
        orientarParaJogador(noel, jogador);
        soltarParticulasNatalinas(jogador.dimension, posSpawn, 16);
        tocarSomNatalino(jogador.dimension, posSpawn, "aparecer");
        jogador.sendMessage(`§c[Papai Noel] §f${sortear(FALAS_APARECER)}`);
      } catch {
        // Ignora durante transição de dimensão ou chunk não carregado
      }
    }
  }, 100);
}

if (world.afterEvents?.playerLeave) {
  world.afterEvents.playerLeave.subscribe((ev) => {
    proximoSpawnPorJogador.delete(ev.playerId);
    ultimoToqueMenuPorJogador.delete(ev.playerId);
  });
}

// Entrega o Saco de Presentes mágico ao entrar pela primeira vez no mundo
if (world.afterEvents?.playerSpawn) {
  world.afterEvents.playerSpawn.subscribe((ev) => {
    if (!ev.initialSpawn) return;
    const jogador = ev.player;
    proximoSpawnPorJogador.set(jogador.id, Date.now() + sortearProximoIntervaloMs());

    system.runTimeout(() => {
      try {
        if (!jogador.getDynamicProperty("natal:recebeu_saco")) {
          entregarSacoPresentes(jogador);
          jogador.setDynamicProperty("natal:recebeu_saco", true);
        }
        jogador.sendMessage(
          "§c✦ §f[Papai Noel IA] §aPronto! §fToque com o §eSaco de Presentes §fna mão (ou toque no Papai Noel) para pedir qualquer um dos §e10.786+ presentes§f!"
        );
      } catch {
        // Silencioso
      }
    }, 60);
  });
}

// Inicia o loop com compatibilidade para v1 (worldInitialize) e v2 (worldLoad)
if (world.afterEvents?.worldInitialize) {
  world.afterEvents.worldInitialize.subscribe(() => iniciarLoopSpawnAutomatico());
}
if (world.afterEvents?.worldLoad) {
  world.afterEvents.worldLoad.subscribe(() => iniciarLoopSpawnAutomatico());
}
system.run(() => iniciarLoopSpawnAutomatico());
