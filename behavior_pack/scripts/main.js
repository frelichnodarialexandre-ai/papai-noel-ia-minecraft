/**
 * Ponto de entrada principal do Add-on Papai Noel IA (Minecraft Bedrock Edition).
 *
 * Responsabilidades:
 *  - Loop de spawn automático aleatório (1 a 3 minutos, configurável) em qualquer bioma
 *  - Spawn ou teleporte sob demanda quando o jogador pede um presente
 *  - Leitura de pedidos pelo comando nativo /presente (/natal:presente) via CustomCommandRegistry
 *  - Leitura de pedidos livres no chat com !presente <pedido> via world.beforeEvents.chatSend
 *  - Integração com ia_local.js e executor.js, disparo da animação "entregar", sons e partículas
 */

import {
  world,
  system,
  Player,
  CommandPermissionLevel,
  CustomCommandParamType,
  CustomCommandStatus
} from "@minecraft/server";

import { calcularEstatisticasCatalogo } from "./catalogo.js";
import { interpretarPedido, FALAS_APARECER, sortear } from "./ia_local.js";
import {
  executarPresente,
  entregarSacoPresentes,
  soltarParticulasNatalinas,
  tocarSomNatalino
} from "./executor.js";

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
  // Distância máxima para apenas caminhar/animar; se mais longe, teleporta para perto ao entregar
  raioEntregaImediata: 10
};

const ID_PAPAI_NOEL = "natal:papai_noel";
const ANIMACAO_ENTREGAR = "animation.papai_noel.entregar";

// Controle de agendamento de spawn automático por jogador (timestamp em ms)
const proximoSpawnPorJogador = new Map();

// ============================================================================
// UTILITÁRIOS DE SPAWN E TELEPORTE DO PAPAI NOEL
// ============================================================================

function sortearProximoIntervaloMs() {
  const min = CONFIG_SPAWN.minSegundos;
  const max = Math.max(min, CONFIG_SPAWN.maxSegundos);
  const segundos = min + Math.random() * (max - min);
  return Math.floor(segundos * 1000);
}

/**
 * Encontra um ponto seguro no chão próximo às coordenadas (x, z), procurando
 * acima e abaixo da altura atual do jogador para evitar sufocar em paredes.
 */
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
      // Fora dos limites verticais ou chunk não carregado
    }
  }

  return { x: xi + 0.5, y: yi + 0.5, z: zi + 0.5 };
}

/**
 * Escolhe um local seguro a uma distância configurada ao redor do jogador.
 */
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

/**
 * Procura o Papai Noel mais próximo do jogador dentro de um raio.
 */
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

/**
 * Garante que o Papai Noel esteja perto do jogador:
 * - Se já houver um bem perto, usa ele;
 * - Se houver um mais afastado (até 48 blocos), teleporta para a frente do jogador;
 * - Senão, invoca um novo Papai Noel com partículas e som!
 */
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

  // Tenta reaproveitar um Papai Noel existente em um raio maior para não lotar o mapa
  const noelDistante = buscarPapaiNoelProximo(jogador, 64);
  if (noelDistante) {
    try {
      noelDistante.teleport(posDestino, { dimension: dim });
      orientarParaJogador(noelDistante, jogador);
      soltarParticulasNatalinas(dim, posDestino, 14);
      tocarSomNatalino(dim, posDestino, "aparecer");
      return noelDistante;
    } catch {
      // Se falhar teleporte, spawna novo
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

/**
 * Faz o Papai Noel olhar diretamente para o jogador quando disponível na API.
 */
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
    // Ignora silenciosamente
  }
}

/**
 * Dispara a animação "entregar" do Papai Noel (levantar braços + pulinho festivo).
 */
function dispararAnimacaoEntregar(noel) {
  if (!noel) return;
  try {
    noel.playAnimation(ANIMACAO_ENTREGAR, {
      blendOutTime: 0.25
    });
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
      `§7Mais de §e${stats.totalCombinacoes.toLocaleString("pt-BR")}§7 combinações offline!`,
      "§fUse §a!presente <pedido> §fou §a/presente <pedido>§f:",
      "§7• §f!presente tv §7| §f!presente bicicleta §7| §f!presente ps5 gamer",
      "§7• §f!presente treno §7| §f!presente saco de presentes",
      "§7• §f!presente quero bichos §7| §f!presente 5 raposas rápidas com fogos",
      "§7• §f!presente espada de diamante máxima com fogo",
      "§7• §f!presente torre de diamante §7| §f!presente banquete de bolo com neve",
      "§7• §f!presente foguete de pizza §8(modo improviso!)",
      "§7• §f!presente meu favorito §8(usa a memória do Papai Noel!)"
    ].join("\n")
  );
}

/**
 * Fluxo completo de atendimento de um pedido:
 *  1) Garante Papai Noel perto do jogador
 *  2) Dispara animação "entregar"
 *  3) Interpreta com a IA local (incluindo memória por jogador)
 *  4) Executa a entrega com as 3 travas de segurança, partículas e som
 */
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
// 1) COMANDO NATIVO /presente (/natal:presente) VIA CustomCommandRegistry
// ============================================================================
if (system.beforeEvents?.startup) {
  system.beforeEvents.startup.subscribe((init) => {
    try {
      const registry = init.customCommandRegistry;
      if (!registry || typeof registry.registerCommand !== "function") return;

      // Aceita até 8 palavras livres sem precisar de aspas, ou frase inteira entre aspas
      const parametrosOpcionais = [
        { name: "pedido1", type: CustomCommandParamType.String },
        { name: "pedido2", type: CustomCommandParamType.String },
        { name: "pedido3", type: CustomCommandParamType.String },
        { name: "pedido4", type: CustomCommandParamType.String },
        { name: "pedido5", type: CustomCommandParamType.String },
        { name: "pedido6", type: CustomCommandParamType.String },
        { name: "pedido7", type: CustomCommandParamType.String },
        { name: "pedido8", type: CustomCommandParamType.String }
      ];

      registry.registerCommand(
        {
          name: "natal:presente",
          description: "Pede um presente infinito ao Papai Noel (ex.: /presente quero bichos)",
          permissionLevel: CommandPermissionLevel.Any,
          cheatsRequired: false,
          optionalParameters: parametrosOpcionais
        },
        (origin, ...palavras) => {
          const origemJogador = origin.initiator ?? origin.sourceEntity;
          if (!(origemJogador instanceof Player)) {
            return {
              status: CustomCommandStatus.Failure,
              message: "Apenas jogadores podem pedir presentes ao Papai Noel!"
            };
          }

          const pedidoTexto = palavras.filter((p) => typeof p === "string" && p.trim().length > 0).join(" ");

          // Sai do modo read-only do callback de comando usando system.run
          system.run(() => {
            processarPedidoPresente(origemJogador, pedidoTexto);
          });

          return {
            status: CustomCommandStatus.Success
          };
        }
      );
    } catch {
      // Se o ambiente não suportar customCommandRegistry, o !presente no chat continua ativo
    }
  });
}

// ============================================================================
// 2) GATILHO DE CHAT !presente <pedido> (MÉTODO PRINCIPAL PARA FRASES LIVRES)
// ============================================================================
if (world.beforeEvents?.chatSend) {
  world.beforeEvents.chatSend.subscribe((event) => {
    const mensagem = (event.message || "").trim();
    const match = mensagem.match(/^!(?:presente|noel)\b(.*)$/i);
    if (!match) return;

    // Cancela o envio público no chat para manter tudo limpo
    event.cancel = true;

    const jogador = event.sender;
    const textoPedido = (match[1] || "").trim();

    // Executa no próximo tick fora do modo read-only do beforeEvents
    system.run(() => {
      processarPedidoPresente(jogador, textoPedido);
    });
  });
}

// ============================================================================
// 3) LOOP DE SPAWN AUTOMÁTICO DO NADA (A CADA 1 A 3 MINUTOS, QUALQUER BIOMA)
// ============================================================================
function iniciarLoopSpawnAutomatico() {
  // Verifica a cada 100 ticks (5 segundos) se está na hora do Papai Noel visitar algum jogador
  system.runInterval(() => {
    const agora = Date.now();
    const jogadores = world.getAllPlayers();

    for (const jogador of jogadores) {
      const idJogador = jogador.id;
      let horarioAlvo = proximoSpawnPorJogador.get(idJogador);

      // Na primeira vez que vê o jogador, agenda entre 1 e 3 minutos
      if (!horarioAlvo) {
        proximoSpawnPorJogador.set(idJogador, agora + sortearProximoIntervaloMs());
        continue;
      }

      if (agora < horarioAlvo) continue;

      // Reagenda a próxima visita (1 a 3 minutos)
      proximoSpawnPorJogador.set(idJogador, agora + sortearProximoIntervaloMs());

      // Só surge do nada se NÃO houver um Papai Noel por perto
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
        // Ignora caso o jogador esteja em transição de dimensão ou chunk não carregado
      }
    }
  }, 100);
}

// ============================================================================
// 4) USO INTERATIVO DO SACO DE PRESENTES (natal:saco_presentes)
// ============================================================================
if (world.afterEvents?.itemUse) {
  world.afterEvents.itemUse.subscribe((ev) => {
    const jogador = ev.source;
    const item = ev.itemStack;
    if (!(jogador instanceof Player) || !item || item.typeId !== "natal:saco_presentes") return;

    // Abre um presente aleatório infinito (incluindo TV, Bicicleta, PS5, bichos, armas, blocos, comidas!)
    const noel = buscarPapaiNoelProximo(jogador, CONFIG_SPAWN.raioEntregaImediata);
    if (noel) dispararAnimacaoEntregar(noel);

    const plano = interpretarPedido("surpresa", jogador);
    executarPresente(jogador, plano, noel);
  });
}

// Limpa o agendamento quando o jogador sai do mundo
if (world.afterEvents?.playerLeave) {
  world.afterEvents.playerLeave.subscribe((ev) => {
    proximoSpawnPorJogador.delete(ev.playerId);
  });
}

// Mensagem de boas-vindas amigável ao entrar no mundo + 1 Saco de Presentes inicial (uma vez por mundo)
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
          "§c✦ §f[Papai Noel IA] §aAtivado! §fUse o §eSaco de Presentes §fna mão ou peça no chat com §e!presente <pedido> §7(ex.: !presente tv, !presente ps5, !presente bicicleta, !presente treno)."
        );
      } catch {
        // Jogador pode ter saído antes dos 3 segundos
      }
    }, 60);
  });
}

// Inicia o loop após o mundo carregar (ou imediatamente como fallback)
if (world.afterEvents?.worldLoad) {
  world.afterEvents.worldLoad.subscribe(() => {
    iniciarLoopSpawnAutomatico();
  });
} else {
  system.run(() => {
    iniciarLoopSpawnAutomatico();
  });
}
