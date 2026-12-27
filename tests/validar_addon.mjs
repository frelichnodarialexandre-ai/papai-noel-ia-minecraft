/**
 * Suíte de validação do Add-on Papai Noel IA (Node.js ESM).
 *
 * Verifica:
 *  1. Sintaxe de todos os arquivos JSON do RP e BP + integridade da textura PNG 64x64
 *  2. Unicidade e validade dos UUIDs e vínculo de dependências entre BP e RP
 *  3. Sintaxe JS de todos os scripts em behavior_pack/scripts/
 *  4. Total exato de combinações do catalogo.js (> 8.000)
 *  5. Simulação de 18+ frases reais na IA local (sinônimos, Levenshtein, memória,
 *     pedidos exagerados, modoCaos = false e modo improviso natalino)
 */

import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import {
  calcularEstatisticasCatalogo,
  CONFIG_SEGURANCA,
  obterWhitelists
} from "../behavior_pack/scripts/catalogo.js";
import {
  interpretarPedido,
  CHAVE_MEMORIA_JOGADOR
} from "../behavior_pack/scripts/ia_local.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, "..");
const DIR_BP = path.join(RAIZ, "behavior_pack");
const DIR_RP = path.join(RAIZ, "resource_pack");

const REGEX_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

let falhas = 0;

function checar(condicao, mensagem) {
  if (!condicao) {
    console.error(`  [FALHA] ${mensagem}`);
    falhas++;
  } else {
    console.log(`  [OK] ${mensagem}`);
  }
}

function listarArquivos(dir, extensao) {
  const encontrados = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const completo = path.join(dir, item.name);
    if (item.isDirectory()) {
      encontrados.push(...listarArquivos(completo, extensao));
    } else if (item.name.endsWith(extensao)) {
      encontrados.push(completo);
    }
  }
  return encontrados;
}

function lerDimensoesPng(caminhoPng) {
  const buf = fs.readFileSync(caminhoPng);
  const assinaturaValida =
    buf.length >= 24 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47;
  if (!assinaturaValida) return null;
  return {
    largura: buf.readUInt32BE(16),
    altura: buf.readUInt32BE(20)
  };
}

console.log("=================================================================");
console.log("  TESTE 1: VALIDAÇÃO DE JSONs, TEXTURA PNG E SINTAXE JAVASCRIPT");
console.log("=================================================================");

const todosJsons = [
  ...listarArquivos(DIR_BP, ".json"),
  ...listarArquivos(DIR_RP, ".json")
];

for (const arquivo of todosJsons) {
  const rel = path.relative(RAIZ, arquivo);
  try {
    const conteudo = fs.readFileSync(arquivo, "utf8");
    JSON.parse(conteudo);
    checar(true, `JSON válido: ${rel}`);
  } catch (err) {
    checar(false, `JSON inválido em ${rel}: ${err.message}`);
  }
}

// Verifica texturas reais do Papai Noel (64x64), Trenó (128x128) e Saco de Presentes (16x16)
const texturasEsperadas = [
  [path.join(DIR_RP, "textures", "entity", "papai_noel.png"), 64, 64],
  [path.join(DIR_RP, "textures", "entity", "treno.png"), 128, 128],
  [path.join(DIR_RP, "textures", "items", "saco_presentes.png"), 16, 16]
];
for (const [texPath, w, h] of texturasEsperadas) {
  const rel = path.relative(RAIZ, texPath);
  checar(fs.existsSync(texPath), `Textura ${rel} existe`);
  if (fs.existsSync(texPath)) {
    const dims = lerDimensoesPng(texPath);
    checar(
      dims && dims.largura === w && dims.altura === h,
      `Textura ${path.basename(texPath)} é um PNG real ${dims?.largura}x${dims?.altura} (esperado ${w}x${h})`
    );
  }
}

// Verifica sintaxe JS de todos os scripts do BP usando node --check
const todosScripts = listarArquivos(path.join(DIR_BP, "scripts"), ".js");
for (const script of todosScripts) {
  const rel = path.relative(RAIZ, script);
  try {
    execFileSync(process.execPath, ["--check", script], { stdio: "pipe" });
    checar(true, `Sintaxe JS válida: ${rel}`);
  } catch (err) {
    checar(false, `Erro de sintaxe JS em ${rel}: ${err.stderr?.toString() || err.message}`);
  }
}

console.log("\n=================================================================");
console.log("  TESTE 2: UUIDs ÚNICOS E DEPENDÊNCIAS ENTRE BP E RP");
console.log("=================================================================");

const bpManifest = JSON.parse(fs.readFileSync(path.join(DIR_BP, "manifest.json"), "utf8"));
const rpManifest = JSON.parse(fs.readFileSync(path.join(DIR_RP, "manifest.json"), "utf8"));

const uuidsColetados = [
  ["BP header", bpManifest.header.uuid],
  ["RP header", rpManifest.header.uuid],
  ...bpManifest.modules.map((m, i) => [`BP module[${i}] (${m.type})`, m.uuid]),
  ...rpManifest.modules.map((m, i) => [`RP module[${i}] (${m.type})`, m.uuid])
];

const setUuids = new Set();
for (const [rotulo, u] of uuidsColetados) {
  checar(REGEX_UUID.test(u), `UUID v4 válido em ${rotulo}: ${u}`);
  checar(!setUuids.has(u), `UUID único em ${rotulo}`);
  setUuids.add(u);
}

const depRp = bpManifest.dependencies.find((d) => d.uuid === rpManifest.header.uuid);
checar(Boolean(depRp), "BP declara dependência para o UUID do RP");
checar(
  JSON.stringify(depRp?.version) === JSON.stringify(rpManifest.header.version),
  "Versão da dependência RP no BP coincide com RP header.version"
);

const depServer = bpManifest.dependencies.find((d) => d.module_name === "@minecraft/server");
checar(Boolean(depServer), `BP declara dependência @minecraft/server (${depServer?.version})`);
checar(
  depServer && !String(depServer.version).includes("beta"),
  "Dependência @minecraft/server é 100% estável (não exige APIs Beta)"
);

const depUi = bpManifest.dependencies.find((d) => d.module_name === "@minecraft/server-ui");
checar(Boolean(depUi), `BP declara dependência @minecraft/server-ui (${depUi?.version})`);

checar(
  JSON.stringify(bpManifest.header.min_engine_version) === JSON.stringify([1, 21, 0]) &&
    JSON.stringify(rpManifest.header.min_engine_version) === JSON.stringify([1, 21, 0]),
  "min_engine_version em BP e RP é [1, 21, 0] (máxima compatibilidade 1.21+)"
);

// Confere entidades (Papai Noel + Trenó), is_tamed no Trenó e item customizado (Saco de Presentes)
const entidadesBp = listarArquivos(path.join(DIR_BP, "entities"), ".json").map((f) => path.basename(f)).sort();
checar(
  JSON.stringify(entidadesBp) === JSON.stringify(["papai_noel.json", "treno.json"]),
  `Entidades no BP corretas: ${entidadesBp.join(", ")}`
);
const trenoJson = JSON.parse(fs.readFileSync(path.join(DIR_BP, "entities", "treno.json"), "utf8"));
checar(
  Boolean(trenoJson["minecraft:entity"].components["minecraft:is_tamed"]),
  "treno.json possui minecraft:is_tamed para controle imediato ao montar"
);
const papaiGeo = JSON.parse(fs.readFileSync(path.join(DIR_RP, "models", "entity", "papai_noel.geo.json"), "utf8"));
const trenoGeo = JSON.parse(fs.readFileSync(path.join(DIR_RP, "models", "entity", "treno.geo.json"), "utf8"));
checar(
  papaiGeo.format_version === "1.16.0" && trenoGeo.format_version === "1.16.0",
  "Geometrias 3D usam format_version 1.16.0 (compatível com rotação por cubo)"
);
const itemSacoPath = path.join(DIR_BP, "items", "saco_presentes.json");
checar(fs.existsSync(itemSacoPath), "Item customizado behavior_pack/items/saco_presentes.json existe");

console.log("\n=================================================================");
console.log("  TESTE 3: TOTAL EXATO DE COMBINAÇÕES DO CATÁLOGO");
console.log("=================================================================");

const stats = calcularEstatisticasCatalogo();
console.log(
  `  • Bichos e Mobs     : ${stats.mobs.bases} criaturas × ${stats.mobs.modos} modos × ${stats.mobs.modificadores} modificadores = ${stats.mobs.combinacoes}`
);
console.log(
  `  • Armas e Armaduras : ${stats.equipamentos.bases} equipamentos × ${stats.equipamentos.modos} modos × ${stats.equipamentos.modificadores} modificadores = ${stats.equipamentos.combinacoes}`
);
console.log(
  `  • Blocos            : ${stats.blocos.bases} blocos × ${stats.blocos.modos} modos × ${stats.blocos.entregas} entregas = ${stats.blocos.combinacoes}`
);
console.log(
  `  • Comidas e Poções  : ${stats.consumiveis.bases} consumíveis × ${stats.consumiveis.modos} modos × ${stats.consumiveis.bonus} bônus = ${stats.consumiveis.combinacoes}`
);
console.log(
  `  • Modernos/Brinqued.: ${stats.modernos.bases} presentes × ${stats.modernos.modos} edições × ${stats.modernos.bonus} bônus = ${stats.modernos.combinacoes}`
);
console.log(`  ---------------------------------------------------------------`);
console.log(`  TOTAL EXATO DE COMBINAÇÕES: ${stats.totalCombinacoes}`);

checar(stats.modernos.combinacoes >= 1500, `Nova categoria modernos adiciona ${stats.modernos.combinacoes} presentes (>= 1.500)`);
checar(stats.totalCombinacoes >= 10300, `Total de combinações (${stats.totalCombinacoes}) supera 10.300`);

const whitelists = obterWhitelists();
checar(whitelists.entidades.has("natal:treno"), "Whitelist de entidades inclui natal:treno");
checar(whitelists.itens.has("natal:saco_presentes"), "Whitelist de itens inclui natal:saco_presentes");
checar(CONFIG_SEGURANCA.modoCaos === false, "Trava de segurança modoCaos inicia como false");

console.log("\n=================================================================");
console.log("  TESTE 4: SIMULAÇÃO DE 24 FRASES NA IA LOCAL + MEMÓRIA");
console.log("=================================================================");

// Mock simples de jogador com dynamicProperties igual ao Minecraft Bedrock
function criarJogadorMock(nome = "JogadorTeste") {
  const props = new Map();
  return {
    name: nome,
    getDynamicProperty(chave) {
      return props.get(chave);
    },
    setDynamicProperty(chave, valor) {
      props.set(chave, valor);
    }
  };
}

// RNG determinístico para testes reprodutíveis
let semente = 42;
function rngFixo() {
  semente = (semente * 1664525 + 1013904223) % 4294967296;
  return semente / 4294967296;
}

const jogador = criarJogadorMock("Alex");

const casosDeTeste = [
  {
    frase: "quero bichos",
    validar: (p) => p.categoria === "mobs" && p.sorteioMultiplo === true
  },
  {
    frase: "bichos",
    validar: (p) => p.categoria === "mobs" && p.sorteioMultiplo === true
  },
  {
    frase: "5 raposas rápidas com fogos",
    validar: (p) =>
      p.categoria === "mobs" &&
      p.itemBase.id === "minecraft:fox" &&
      p.quantidadeSolicitada === 5 &&
      p.modificador.id === "rapido" &&
      p.extras.comFogos === true
  },
  {
    frase: "3 cachoro bebe",
    validar: (p) =>
      p.categoria === "mobs" &&
      p.itemBase.id === "minecraft:wolf" &&
      p.quantidadeSolicitada === 3 &&
      p.modificador.id === "bebe" &&
      p.correcaoAplicada !== null
  },
  {
    frase: "torre de diamante",
    validar: (p) =>
      p.categoria === "blocos" &&
      p.itemBase.id === "minecraft:diamond_block" &&
      p.modo.id === "torre"
  },
  {
    frase: "espda de diamnte maxima com fogo",
    validar: (p) =>
      p.categoria === "equipamentos" &&
      p.itemBase.id === "minecraft:diamond_sword" &&
      p.modo.id === "maximo" &&
      p.modificador.id === "fogo" &&
      p.correcaoAplicada !== null
  },
  {
    frase: "1000 vacas",
    validar: (p) =>
      p.categoria === "mobs" &&
      p.itemBase.id === "minecraft:cow" &&
      p.quantidadeSolicitada === 1000
  },
  {
    frase: "foguete de pizza",
    validar: (p) =>
      p.ehImproviso === true &&
      p.itens.some((i) => i.id === "minecraft:pumpkin_pie") &&
      p.itens.some((i) => i.id === "minecraft:firework_rocket")
  },
  {
    frase: "quero um wither",
    validar: (p) =>
      p.categoria === "mobs" &&
      p.itemBase.id === "minecraft:wither" &&
      p.itemBase.perigoso === true
  },
  {
    frase: "64 tnt",
    validar: (p) =>
      p.categoria === "blocos" &&
      p.itemBase.id === "minecraft:tnt" &&
      p.itemBase.perigoso === true
  },
  {
    frase: "banquete de bolo com neve",
    validar: (p) =>
      p.categoria === "consumiveis" &&
      p.itemBase.id === "minecraft:cake" &&
      p.modo.id === "banquete" &&
      p.modificador.id === "neve"
  },
  {
    frase: "pocao de velosidade mega com som",
    validar: (p) =>
      p.categoria === "consumiveis" &&
      p.itemBase.efeito === "speed" &&
      p.modo.id === "mega_efeito" &&
      p.modificador.id === "som_especial"
  },
  {
    frase: "chuva de axolote colorido",
    validar: (p) =>
      p.categoria === "mobs" &&
      p.itemBase.id === "minecraft:axolotl" &&
      p.modo.id === "chuva" &&
      p.modificador.id === "nome_colorido"
  },
  {
    frase: "roda de gato resistente",
    validar: (p) =>
      p.categoria === "mobs" &&
      p.itemBase.id === "minecraft:cat" &&
      p.modo.id === "roda" &&
      p.modificador.id === "resistente"
  },
  {
    frase: "bau cheio de esmeralda",
    validar: (p) =>
      p.categoria === "blocos" &&
      p.itemBase.id === "minecraft:emerald_block" &&
      p.modo.id === "bau_cheio"
  },
  {
    frase: "kit armadura de netherita inquebravel",
    validar: (p) =>
      p.categoria === "equipamentos" &&
      p.itemBase.id === "minecraft:netherite_chestplate" &&
      p.modo.id === "kit" &&
      p.modificador.id === "inquebravel"
  },
  {
    frase: "3 cachorros",
    validar: (p) => p.categoria === "mobs" && p.itemBase.id === "minecraft:wolf"
  },
  {
    frase: "3 cachorros",
    validar: (p) =>
      p.categoria === "mobs" &&
      p.itemBase.id === "minecraft:wolf" &&
      p.memoria.repeticoesSeguidas >= 2
  },
  {
    frase: "celular gamer",
    validar: (p) =>
      p.categoria === "modernos" &&
      p.itemBase.id === "moderno:celular" &&
      p.modo.id === "gamer_rgb"
  },
  {
    frase: "quero uma tv kit completo",
    validar: (p) =>
      p.categoria === "modernos" &&
      p.itemBase.id === "moderno:tv" &&
      p.modo.id === "kit_completo"
  },
  {
    frase: "bicicleta pro com fogos",
    validar: (p) =>
      p.categoria === "modernos" &&
      p.itemBase.id === "moderno:bicicleta" &&
      p.modo.id === "pro" &&
      p.modificador.id === "com_fogos"
  },
  {
    frase: "ps5 gamer rgb",
    validar: (p) =>
      p.categoria === "modernos" &&
      p.itemBase.id === "moderno:ps5" &&
      p.modo.id === "gamer_rgb"
  },
  {
    frase: "treno do papai noel",
    validar: (p) =>
      p.categoria === "modernos" &&
      p.itemBase.id === "moderno:treno" &&
      p.itemBase.entidadeSpawn === "natal:treno"
  },
  {
    frase: "saco de presentes",
    validar: (p) =>
      p.categoria === "modernos" &&
      p.itemBase.id === "moderno:saco_presentes" &&
      p.itemBase.itens.some((i) => i.id === "natal:saco_presentes")
  }
];

let planoMilVacas = null;
let planoWither = null;
let planoTnt = null;

for (let idx = 0; idx < casosDeTeste.length; idx++) {
  const { frase, validar } = casosDeTeste[idx];
  const plano = interpretarPedido(frase, jogador, rngFixo);
  const passou = Boolean(validar(plano));

  if (frase === "1000 vacas") planoMilVacas = plano;
  if (frase === "quero um wither") planoWither = plano;
  if (frase === "64 tnt") planoTnt = plano;

  console.log(`\n  #${String(idx + 1).padStart(2, "0")} Pedido: "!presente ${frase}"`);
  console.log(
    `      -> Categoria: ${plano.categoria} | Item/Resumo: ${plano.resumo}${
      plano.correcaoAplicada ? ` | Corrigido: "${plano.correcaoAplicada.de}" -> "${plano.correcaoAplicada.para}"` : ""
    }`
  );
  console.log(`      -> Fala do Noel: ${plano.falaFinal}`);
  checar(passou, `Interpretação correta para "${frase}"`);
}

// Confirma memória salva em dynamicProperties
const memSalva = JSON.parse(jogador.getDynamicProperty(CHAVE_MEMORIA_JOGADOR));
checar(memSalva.totalPedidos === casosDeTeste.length, `Memória dynamicProperties registrou ${memSalva.totalPedidos} pedidos`);

// Simula as travas de segurança de anti-lag e modoCaos sobre os planos coletados
console.log("\n=================================================================");
console.log("  TESTE 5: SIMULAÇÃO DAS TRAVAS DE SEGURANÇA (ANTI-LAG E CAOS)");
console.log("=================================================================");

// Verifica carregamento real de executor.js e main.js sob mock estrito de @minecraft/server 1.12.0 + @minecraft/server-ui 1.3.0
import { registerHooks } from "node:module";
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@minecraft/server") {
      return {
        shortCircuit: true,
        url: "data:text/javascript,export class ItemStack{};export class Player{};export const EnchantmentTypes={get(){}};export const system={run(fn){fn();},runInterval(){},runTimeout(){},afterEvents:{scriptEventReceive:{subscribe(){}}}};export const world={sendMessage(){},getAllPlayers(){return[];},afterEvents:{itemUse:{subscribe(){}},playerInteractWithEntity:{subscribe(){}},playerLeave:{subscribe(){}},playerSpawn:{subscribe(){}},worldInitialize:{subscribe(){}}}};"
      };
    }
    if (specifier === "@minecraft/server-ui") {
      return {
        shortCircuit: true,
        url: "data:text/javascript,export class ActionFormData{title(){return this;}body(){return this;}button(){return this;}show(){return Promise.resolve({canceled:true});}}export class ModalFormData{title(){return this;}textField(){return this;}show(){return Promise.resolve({canceled:true});}}"
      };
    }
    return nextResolve(specifier, context);
  }
});

const { aplicarTravasSeguranca } = await import("../behavior_pack/scripts/executor.js");
await import("../behavior_pack/scripts/main.js");
checar(true, "executor.js e main.js carregam limpos em @minecraft/server 1.12.0 + @minecraft/server-ui 1.3.0 (sem Beta APIs)");

const resMilVacas = aplicarTravasSeguranca(planoMilVacas, CONFIG_SEGURANCA, rngFixo);
console.log(`  • "1000 vacas" -> quantidade final: ${resMilVacas.quantidadeFinal} | aviso: ${resMilVacas.avisosSeguranca[0]}`);
checar(
  resMilVacas.reduzidoPorAntiLag && resMilVacas.quantidadeFinal === CONFIG_SEGURANCA.maxMobsPorPedido,
  "Trava anti-lag reduziu 1000 vacas para 10 com aviso bem-humorado"
);

const resWither = aplicarTravasSeguranca(planoWither, CONFIG_SEGURANCA, rngFixo);
console.log(`  • "quero um wither" -> substituído por: ${resWither.itemBase.id} | aviso: ${resWither.avisosSeguranca[0]}`);
checar(
  resWither.bloqueadoPorCaos && resWither.itemBase.id !== "minecraft:wither",
  "Trava modoCaos bloqueou Wither e substituiu por mob pacífico"
);

const resTnt = aplicarTravasSeguranca(planoTnt, CONFIG_SEGURANCA, rngFixo);
console.log(`  • "64 tnt" -> substituído por: ${resTnt.itemBase.id} | aviso: ${resTnt.avisosSeguranca[0]}`);
checar(
  resTnt.bloqueadoPorCaos && resTnt.itemBase.id !== "minecraft:tnt",
  "Trava modoCaos bloqueou TNT e substituiu por presente seguro"
);

console.log("\n=================================================================");
if (falhas === 0) {
  console.log("  TODOS OS TESTES PASSARAM COM SUCESSO! (0 falhas)");
} else {
  console.error(`  FALHOU: ${falhas} verificação(ões) com erro.`);
  process.exit(1);
}
console.log("=================================================================");
