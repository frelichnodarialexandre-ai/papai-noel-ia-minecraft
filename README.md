# Papai Noel IA v1.1 — Add-on para Minecraft PE (Bedrock Edition)

Add-on **100% offline** para celular (Android/iOS) e PC com o **Papai Noel** (saco de presentes 3D nas costas), **Trenó dirigível**, **Saco de Presentes mágico clicável**, **Menu Interativo com texto livre** e **10.786 combinações de presentes infinitos** (incluindo **TV, Bicicleta, PS5**, bichos, armas, blocos, comidas e poções).

> **Compatibilidade v1.1:** funciona em **qualquer Minecraft Bedrock / PE 1.21 ou superior** **SEM precisar ativar APIs Beta, Experimentos nem Cheats!**

---

## Como baixar e importar no Minecraft PE (Android / iOS)

### Opção 1 (Mais rápida — arquivo único):
1. Baixe **[`papai_noel_ia.mcaddon`](https://github.com/frelichnodarialexandre-ai/papai-noel-ia-minecraft/raw/main/papai_noel_ia.mcaddon)**.
2. **Importante no Android:** se o navegador salvar como `papai_noel_ia.mcaddon.zip`, **renomeie removendo o `.zip`** no final (deixe terminando exatamente em `.mcaddon`).
3. Toque no arquivo (no Android use o gerenciador de arquivos ou **ZArchiver** → **Abrir com Minecraft**; no iOS use o app **Arquivos** → **Compartilhar** → **Minecraft**).

### Opção 2 (Alternativa se o celular não abrir `.mcaddon`):
Baixe e abra os dois pacotes separados no Minecraft:
1. **[`papai_noel_ia_RP.mcpack`](https://github.com/frelichnodarialexandre-ai/papai-noel-ia-minecraft/raw/main/papai_noel_ia_RP.mcpack)** (Recursos / Visual)
2. **[`papai_noel_ia_BP.mcpack`](https://github.com/frelichnodarialexandre-ai/papai-noel-ia-minecraft/raw/main/papai_noel_ia_BP.mcpack)** (Comportamento / Scripts)

---

## Como ativar no mundo

1. Crie ou edite seu mundo no Minecraft.
2. Em **Pacotes de Comportamento**, ative **Papai Noel IA v1.1 (Comportamento)**.
3. Em **Pacotes de Recursos**, confirme que **Papai Noel IA v1.1 (Recursos)** também está ativo.
4. **Não precisa ativar APIs Beta nem Experimentos!** Basta entrar no mundo e jogar!

---

## Como pedir presentes infinitos (3 jeitos fáceis)

1. **Pelo Saco de Presentes na mão (mais fácil no celular!):**
   - Ao entrar no mundo você já recebe automaticamente o **Saco de Presentes do Papai Noel** no inventário (também disponível no Criativo).
   - Toque/use com ele na mão para abrir o **Menu do Papai Noel**, com botões rápidos (**TV 4K, Bicicleta, PS5 Gamer, Trenó, Bichos, Armadura OP, Torre de Diamante, Banquete**) e a opção **"Digitar qualquer presente..."** para escrever qualquer frase livre!
2. **Tocando direto no Papai Noel:**
   - Ele aparece do nada a cada **1 a 3 minutos** em qualquer bioma (ou você pode invocá-lo com o ovo no Criativo). Toque no botão **Pedir Presente** sobre ele!
3. **Pelo chat (comando nativo estável):**
   ```text
   /scriptevent natal:presente tv kit completo
   /scriptevent natal:presente ps5 gamer rgb
   /scriptevent natal:presente bicicleta pro com fogos
   /scriptevent natal:presente treno
   /scriptevent natal:presente quero bichos
   /scriptevent natal:presente 5 raposas rapidas com fogos
   /scriptevent natal:presente 1000 vacas
   /scriptevent natal:presente foguete de pizza
   ```

---

## Exemplos para digitar na caixa de texto do Saco de Presentes

```text
tv kit completo
bicicleta pro com fogos
ps5 gamer rgb
treno
saco de presentes
quero bichos
5 raposas rápidas com fogos
3 cachoro bebe
espada de diamante máxima com fogo
torre de diamante
banquete de bolo com neve
1000 vacas
foguete de pizza
meu favorito
```

---

## Executar testes (desenvolvimento)

```bash
node tests/validar_addon.mjs
```
