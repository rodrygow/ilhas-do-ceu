# Lista de conteúdo — Ilhas do Céu v1.3.13

Gerada a partir do código (`src/core.ts`, `src/game.ts`, `src/collection.ts`). Use para revisar e pedir mudanças.

## Regras da partida
- 16 jogadores (2 grupos de 8); grupos: 7 rodadas, vitória 3 pts, empate 1 pt, derrota 0.
- Top 4 de cada grupo passa para a fase de vidas (3 ❤ cada). Quem perde perde 1 vida.
- Cada partida sorteia 3 de 4 classes, 3 de 5 raças e 1 carta neutra (Mercenário).
- A loja vende cartas do deck que respeitam as regras; heróis entram pela loja quando o nível do herói está liberado (Nv 3+).
- Campo: 6 espaços (atacam da esquerda para a direita) · Mão: 7 · Loja: 5 cartas.
- Fusão: 3 cópias iguais viram uma unidade com +1★. Fusão para ★★ gera um Portal na mão; fusão para ★★★ dá um item.
- Portal: escolher 1 entre 3 cartas do nível da loja. As opções ficam travadas ao gerar o Portal. Descarte por 🪙1. Portal não funde nem vende. Com a mão cheia, o Portal fica pendente e entra sozinho quando abrir espaço.
- Compra com a mão cheia só é permitida se a compra completa uma fusão na hora.

## Economia
- Ouro da rodada 1: 🪙3; depois 🪙min(10, 2 + rodada). A sobra não acumula para a próxima rodada.
- Toda carta da loja custa 🪙3, qualquer que seja o nível da carta.
- Atualizar loja: 🪙1 por reroll, sem limite por rodada; descongela a loja.
- Vender carta: 🪙1 (★), 🪙3 (★★), 🪙9 (★★★).
- Loja manual: começa no Nv 1 e só sobe pelo botão Subir loja (Nv 2 = 🪙4, Nv 3 = 🪙6, Nv 4 = 🪙8, Nv 5 = 🪙10). A cada rodada sem subir, o custo cai 🪙1 até 🪙0; ao subir, o desconto zera. Saves antigos sem esse campo usam o nível por rodada (R1 = Nv 1; R2–3 = Nv 2; R4–5 = Nv 3; R6–7 = Nv 4; R8+ = Nv 5).
- Congelar loja: guarda o slot (inclusive vazio) para a rodada seguinte; slots congelados descongelam sozinhos no início da rodada.
- Ao subir o nível da loja: escolher 1 entre 3 itens aleatórios (fica pendente no torneio salvo). A Máscara só entra na escolha se a classe Sombra estiver ativa na partida.
- Robôs: mesmo ouro do jogador; teto de 🪙9 a partir da rodada 10.
- Ghosts (partidas assíncronas): o jogador pode enfrentar o time salvo de outro jogador. O filtro exige mesma economia (RULES_VERSION), mesma rodada (ou até 2 anteriores), regras da partida, teto de cópias por ouro acumulado + 1 folga por unidade ★★/★★★ e MMR próximo (±200, amplia se faltar). Sem auto-ghost e sem repetir o último oponente; se não houver ghost válido, cai no robô.
- Retry do resultado: o mesmo torneio nunca aplica XP, moedas ou MMR duas vezes.
### Pesos da loja por nível (chance de cada Nv de carta)
- Loja Nv 1: Nv1 100%
- Loja Nv 2: Nv1 75% · Nv2 25%
- Loja Nv 3: Nv1 55% · Nv2 30% · Nv3 15%
- Loja Nv 4: Nv1 40% · Nv2 31% · Nv3 18% · Nv4 11%
- Loja Nv 5: Nv1 28% · Nv2 32% · Nv3 21% · Nv4 12% · Nv5 7%
- Boosters (coleção): 6 cartas — 3 comuns, 2 raras e 1 especial (60% rara · 30% épica · 10% lendária). Cópias além de 3 viram fragmentos.
- Fragmentos por repetida: Comum 5 · Rara 10 · Épica 20 · Lendária 40.
- Troca de fragmentos por carta: Comum 10 · Rara 20 · Épica 40 · Lendária 80 (heróis não entram).
- Deck: 10 cartas, até 3 cópias de cada.

## Classes
| id | nome | ícone | 2 unidades | 4 unidades |
|---|---|---|---|---|
| ladina | Sombra | 🗡️ | Sombras ganham +2⚔ | Sombras ganham +4⚔ |
| guardiao | Guarda | 🛡️ | Guardas ganham +4❤; o aliado de menor vida ganha Escudo no início do combate | Guardas ganham +8❤ e Provocar |
| feiticeira | Magia | ✨ | Magias ganham +2⚔ | Magias ganham +4⚔ e +2❤ |
| fera | Fera | 🐾 | Feras ganham +1⚔ e +1❤ | Feras ganham +3⚔ e +3❤ |

## Raças
| id | nome | ícone | 2 unidades | 4 unidades |
|---|---|---|---|---|
| elfo | Elfo | 🧝 | Elfos ganham +1⚔ e +2❤ | Elfos ganham +2⚔ e +4❤ |
| humano | Humano | 🧑 | Humanos ganham +2⚔ | Humanos ganham +2⚔ e +2❤ |
| anao | Anão | 🧔 | Anões ganham +2❤ e Escudo | Anões ganham +6❤ e Escudo |
| besta | Besta | 🐾 | Bestas ganham +1⚔ e +2❤ | Bestas ganham +2⚔ e +4❤ |
| undead | Morto-vivo | 💀 | Mortos-vivos ganham +1⚔ e +1❤ | Mortos-vivos ganham +2⚔ e +2❤ |

Sinergias ativas: o painel mostra só as classes e raças das regras da partida, contagem limitada a 4/4. As cartas no campo mostram o valor final com sinergia e o delta em verde (ex.: ⚔ 9 (+4)). O log de combate registra uma linha por sinergia ativada, dos dois lados (ex.: "Sinergia Sombra 4 ativa: +4⚔").

## Palavras-chave
- **Provocar** — tem de ser atacado antes dos outros.
- **Rajada** — ataca duas vezes.
- **Vampiro** — cura-se com o dano que causa.
- **Escudo** — ignora o primeiro dano.
- **Reviver** — ao cair, volta com 1❤ uma vez.
- **Último suspiro** — ao cair, causa dano igual ao seu ⚔ a um inimigo aleatório.
- **Furtivo** — não pode ser alvo de ataques enquanto houver outro aliado visível vivo; perde o Furtivo ao atacar. Se todos estiverem furtivos, podem ser alvos.

## Habilidades (fora de combate / ao entrar)
- **Cura** — no início do combate e/ou ao atacar, cura o aliado vivo com maior HP faltando, sem passar do HP máximo.
- **Invocar** — coloca uma ficha no campo quando a carta morre ou quando é jogada. A ficha herda classe e raça e multiplica os atributos pelas estrelas. Campo cheio não invoca.
- **Ao Jogar** — efeito que dispara uma vez por rodada, quando a carta entra no campo pela primeira vez. Reposicionar não dispara de novo.
- Heróis têm 1 habilidade cada (ativa com custo em ❤ ou passiva): Rajada de Vento, Forja, Sombra.

## Itens (dados na evolução de estrela e no level-up)
| id | nome | ícone | efeito | restrição |
|---|---|---|---|---|
| mascara | Máscara | 🎭 | Só em Sombra: +2⚔, +2❤ e Vampiro. | só Sombra |
| forca | Bônus de Força | 💪 | +3⚔. | qualquer unidade |
| vigor | Bônus de Vigor | ❤️ | +4❤. | qualquer unidade |
| escudo | Bônus de Escudo | 🛡️ | Dá Escudo. | qualquer unidade |
| rajada | Bônus de Rajada | 💨 | Dá Rajada. | qualquer unidade |
| vampiro | Bônus de Vampiro | 🩸 | Dá Vampiro. | qualquer unidade |
| reviver | Bônus de Reviver | ♻️ | Dá Reviver. | qualquer unidade |
| suspiro | Bônus de Último Suspiro | 💥 | Dá Último suspiro. | qualquer unidade |

## Cartas por nível
### Nv 1 (9 cartas)
| id | nome | raridade | classe | raça | ⚔ | ❤ | palavras-chave | ícone/arte |
|---|---|---|---|---|---|---|---|---|
| asa | Asa de Brisa | Comum | Fera | Besta | 2 | 1 | Rajada | 🪶 |
| broto | Broto de Luz | Comum | Magia | Elfo | 1 | 2 | Reviver | 🌱 |
| escudeiro | Escudeiro | Comum | Guarda | Humano | 1 | 2 | Provocar, Escudo | 🛡️ |
| esqueleto | Esqueleto Lacaio | Comum | Guarda | Morto-vivo | 1 | 2 | Provocar | 🦴 |
| faisca | Faísca | Comum | Sombra | Elfo | 2 | 1 | — | ⚡ / faisca |
| gatuno | Gatuno da Vila | Comum | Sombra | Humano | 2 | 1 | — | 🗡️ |
| pedrinha | Pedrinha Viva | Comum | Guarda | Anão | 1 | 3 | Provocar | 🪨 |
| raposinha | Raposinha Astuta | Comum | Sombra | Besta | 2 | 1 | — | 🦊 / raposa |
| musgo | Musgo Rubro | Rara | Magia | Besta | 1 | 2 | Vampiro, Último suspiro | 🍄 |

### Nv 2 (9 cartas)
| id | nome | raridade | classe | raça | ⚔ | ❤ | palavras-chave | ícone/arte |
|---|---|---|---|---|---|---|---|---|
| cabra | Cabra da Colina | Comum | Fera | Besta | 2 | 3 | Vampiro | 🐐 |
| lobo | Lobo de Névoa | Comum | Fera | Besta | 3 | 2 | — | 🐺 / lobo |
| mestre | Mestre Espadachim | Comum | Sombra | Humano | 3 | 2 | — | ⚔️ |
| tartaruga | Tartaruga de Coral | Comum | Guarda | Besta | 1 | 5 | Provocar | 🐢 |
| zumbi | Zumbi Errante | Comum | Sombra | Morto-vivo | 2 | 2 | Reviver | 🧟 |
| curandeira | Curandeira da Vila | Rara | Magia | Humano | 1 | 3 | Vampiro, Reviver | 🌿 |
| escaravelho | Escaravelho Rúnico | Rara | Guarda | Anão | 2 | 2 | Escudo | 🪲 |
| ladina | Sombra | Rara | Sombra | Elfo | 2 | 2 | Rajada | 🗡️ / ladina |
| ursozinho | Urso Jovem | Rara | Guarda | Besta | 2 | 3 | Último suspiro | 🐻 / urso |

### Nv 3 (10 cartas)
| id | nome | raridade | classe | raça | ⚔ | ❤ | palavras-chave | ícone/arte |
|---|---|---|---|---|---|---|---|---|
| baleia | Baleia das Nuvens | Rara | Magia | Besta | 2 | 6 | Vampiro, Último suspiro | 🐋 |
| cacador | Caçador de Feras | Rara | Fera | Humano | 4 | 2 | Rajada | 🏹 |
| garca | Garça de Papel | Rara | Magia | Elfo | 4 | 3 | Rajada | 🕊️ / garca |
| necrofago | Necrófago | Rara | Fera | Morto-vivo | 3 | 3 | Vampiro | 🦇 |
| ourico | Ouriço de Ferro | Rara | Guarda | Anão | 2 | 3 | Provocar, Escudo | 🦔 |
| raposa | Raposa Astral | Rara | Sombra | Elfo | 3 | 3 | Rajada, Vampiro | 🦊 / raposa |
| tigre | Tigre de Âmbar | Rara | Fera | Besta | 4 | 2 | Escudo | 🐅 |
| urso | Urso de Geada | Rara | Guarda | Besta | 3 | 5 | Provocar, Último suspiro | 🐻 / urso |
| capitao | Capitão da Guarda | Épica | Guarda | Humano | 3 | 5 | Provocar, Reviver | 🛡️ |
| mercenario | Mercenário | Épica | neutro | neutro | 4 | 4 | Escudo | 🪖 |

### Nv 4 (9 cartas)
| id | nome | raridade | classe | raça | ⚔ | ❤ | palavras-chave | ícone/arte |
|---|---|---|---|---|---|---|---|---|
| arcanista | Arcanista Élfico | Rara | Magia | Elfo | 5 | 4 | Rajada | ✨ / faisca |
| cavaleiro_morto | Cavaleiro Morto | Épica | Guarda | Morto-vivo | 4 | 5 | Provocar, Escudo | ⚔️ |
| cometa | Arauto do Cometa | Épica | Magia | Elfo | 5 | 4 | Vampiro, Reviver | ☄️ |
| assassino | Assassino Real | Épica | Sombra | Humano | 6 | 3 | Rajada | 🗡️ |
| lua | Lâmina da Lua | Épica | Sombra | Elfo | 5 | 4 | Rajada | 🌙 |
| lobao | Lobo Alfa | Épica | Fera | Besta | 5 | 5 | Rajada | 🐺 / lobo |
| muralha | Muralha de Nuvem | Épica | Guarda | Anão | 3 | 8 | Provocar, Escudo | 🛡️ |
| onca | Onça das Nuvens | Épica | Fera | Besta | 5 | 5 | Vampiro | 🐆 |
| paladino | Paladino do Céu | Épica | Guarda | Humano | 5 | 6 | Provocar, Último suspiro | 🛡️ |

### Nv 5 (9 cartas)
| id | nome | raridade | classe | raça | ⚔ | ❤ | palavras-chave | ícone/arte |
|---|---|---|---|---|---|---|---|---|
| arquimaga | Arquimaga Élfica | Épica | Magia | Elfo | 6 | 6 | Rajada | ✨ / garca |
| dragao | Dragão das Nuvens | Lendária | Fera | Besta | 8 | 7 | Vampiro | 🐉 |
| estrela | Estrela Cadente | Lendária | Magia | Elfo | 7 | 6 | Rajada, Último suspiro | 🌠 |
| general | General Anão | Lendária | Guarda | Anão | 6 | 9 | Provocar, Último suspiro | 🪓 |
| lich | Lich Rei | Lendária | Feiticeira | Morto-vivo | 6 | 6 | Rajada, Último suspiro | 🔮 |
| mestre_ladrao | Mestre dos Ladrões | Lendária | Sombra | Humano | 7 | 5 | Vampiro, Reviver | 🗡️ |
| mascaras | Rainha das Máscaras | Lendária | Sombra | Elfo | 6 | 5 | Rajada, Vampiro, Último suspiro | 🎭 / ladina |
| raposa_nove | Raposa das Nove Caudas | Lendária | Fera | Elfo | 7 | 6 | Rajada, Reviver | 🦊 / raposa |
| tita | Titã de Névoa | Lendária | Guarda | Anão | 5 | 10 | Provocar, Escudo | 🗿 |

## Heróis (neutros, 1 habilidade cada)
| id | nome | Nv | raridade | tipo | habilidade | ⚔ | ❤ | ícone |
|---|---|---|---|---|---|---|---|---|
| hero_vento | Herói do Vento | 3 | Épica | ativa | Rajada de Vento (ativa, custo 1❤): no início do combate, causa 2⚔ a um inimigo aleatório e ganha +1⚔. | 4 | 4 | 🌪️ |
| hero_forja | Herói da Forja | 3 | Épica | ativa | Forja (ativa, custo 1❤): no início do combate, concede Escudo a 1 aliado. | 2 | 5 | 🔨 |
| hero_sombra | Herói das Sombras | 4 | Lendária | passiva | Sombra (passiva): no início do combate, concede Reviver a 1 aliado aleatório. | 3 | 6 | 🌑 |

## Regras prontas para o futuro
- Heróis: campo `hero` (tipo ativa/passiva, habilidade, custo) e `rarity` já existem no `UnitDef`. Sem passiva + ativa juntas agora.
- Adjacência do campo: `adjacentSlots`, `fieldAdjacencies`, `ADJACENCY_MIN_COST` (3) em `src/core.ts`. Só vale para unidades não-heróis de Nv 3+ (rara ou melhor); ainda sem efeito ativo e nada no T1.

Total: 46 cartas, 3 heróis, 4 classes, 5 raças, 8 itens, 7 palavras-chave e 3 habilidades (Cura, Invocar, Ao Jogar).

## Progressão e online
- MMR: base 1000, mínimo 100. Delta por colocação: #1 +40, #2 +20, #3 +5, #4–#5 −10, #6–#8 −20. Aplicado uma vez por torneio (idempotente por `tournamentId`).
- Torneio em andamento: salvo no servidor a cada ação; "Continuar torneio" na tela inicial; restore tolerante para saves antigos e danificados.
- Contas em Neon Postgres (ou arquivos `data/` sem `DATABASE_URL`).
