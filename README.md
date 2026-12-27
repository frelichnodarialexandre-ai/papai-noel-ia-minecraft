# Papai Noel IA — Add-on para Minecraft PE (Bedrock Edition)

Add-on 100% offline para celular (Android/iOS) e PC com o **Papai Noel** (com saco de presentes 3D nas costas), **Trenó dirigível** (com saco gigante de presentes na traseira), **Saco de Presentes mágico clicável**, IA local em JavaScript e **10.786 combinações de presentes infinitos** (incluindo **TV, Bicicleta, PS5**, brinquedos, eletrônicos, bichos, armas, blocos, comidas e poções).

---

## Como importar o `.mcaddon` no Minecraft PE

1. Transfira ou baixe o arquivo **`papai_noel_ia.mcaddon`** no seu celular/dispositivo.
2. **Android:** toque no arquivo `.mcaddon` pelo gerenciador de arquivos e escolha **Abrir com Minecraft**.
3. **iOS (iPhone/iPad):** toque no arquivo no app **Arquivos**, toque em **Compartilhar** e selecione **Minecraft**.
4. Aguarde a importação dos dois pacotes (*Papai Noel IA (Comportamento)* e *Papai Noel IA (Recursos)*).

---

## Configurações necessárias ao criar/editar o mundo

1. Em **Pacotes de Comportamento**, ative **Papai Noel IA (Comportamento)**.
2. Em **Pacotes de Recursos**, confirme que **Papai Noel IA (Recursos)** está ativo.
3. Em **Experimentos**, ative:
   - **APIs Beta** (*Beta APIs*) — necessário para o gatilho `!presente <pedido>` no chat.
4. **Versão recomendada:** Minecraft Bedrock **1.21.120 ou superior** (não precisa ativar cheats nem estar em bioma de neve).

---

## Novidades incluídas

- **Trenó do Papai Noel (`natal:treno`):** entidade 3D montável e dirigível (até 2 assentos, controla com analógico/WASD, pula alto e sobe blocos de 1 metro), com ovo de invocação no Criativo ou pelo chat com `!presente treno`.
- **Saco de Presentes (`natal:saco_presentes`):** você já ganha 1 ao entrar no mundo (ou pede com `!presente saco de presentes`). Basta tocar/usar com ele na mão para abrir **presentes aleatórios infinitos** sem consumir o saco! O saco também aparece em 3D nas costas do Papai Noel e na traseira do Trenó.
- **+1.950 novos presentes modernos e brinquedos (total: 10.786 combinações):** Smart TV 4K, TV OLED 8K, Bicicleta, Bicicleta Elétrica, PlayStation 5 (PS5), PS4, Xbox Series X, Nintendo Switch, PC Gamer RGB, Notebook, Celular, Tablet, Fone Gamer, Óculos VR, Drone, Robô, Skate, Patinete, Patins, Carro Esportivo, Moto, LEGO, Bola de Futebol, Violão, Guitarra, Piano, Cama Elástica, Geladeira, Air Fryer e muito mais — cada um com 6 edições (*Clássica, Pro, Gamer RGB, Ouro Luxo, Kit Completo, Especial de Natal*) e 5 embalagens/bônus!

---

## Exemplos de comandos para testar logo ao entrar no jogo

Use **`!presente <pedido>`** no chat ou **`/presente <pedido>`** (também `/natal:presente`):

```text
!presente tv
!presente tv kit completo
!presente bicicleta pro com fogos
!presente ps5 gamer rgb
!presente treno
!presente saco de presentes
!presente pc gamer ouro luxo
!presente drone
!presente skate
!presente quero bichos
!presente 5 raposas rápidas com fogos
!presente torre de diamante
!presente espada de diamante máxima com fogo
!presente banquete de bolo com neve
!presente 1000 vacas
!presente foguete de pizza
!presente meu favorito
!presente ajuda
```

Exemplos com barra `/`:

```text
/presente tv kit completo
/presente ps5 gamer
/presente bicicleta
/presente treno
/presente quero bichos
```

---

## Personalizações opcionais

- **Som opcional `"Ho, ho, ho!"` em `.ogg`:** coloque seu áudio em `resource_pack/sounds/mob/papai_noel/hohoho.ogg` e aponte `natal.papai_noel.hohoho` em `resource_pack/sounds/sound_definitions.json` para `"sounds/mob/papai_noel/hohoho"`.
- **Trava de segurança (`modoCaos`):** `modoCaos = false` por padrão em `behavior_pack/scripts/catalogo.js` (impede Wither, Ender Dragon, TNT, Creeper, etc.).
- **Intervalo do spawn automático:** ajustável em `CONFIG_SPAWN` no topo de `behavior_pack/scripts/main.js` (padrão: 1 a 3 minutos, 5 a 8 blocos do jogador).

---

## Executar os testes (desenvolvimento)

```bash
node tests/validar_addon.mjs
```
