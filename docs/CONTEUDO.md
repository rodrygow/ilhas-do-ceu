# Lista de conteúdo — Ilhas do Céu v1.3.0

Gerada a partir do código (`src/core.ts`, `src/game.ts`, `src/collection.ts`). Use para revisar e pedir mudanças.

## Regras da partida
- 16 jogadores (2 grupos de 8); grupos: 7 rodadas, vitória 3 pts, empate 1 pt, derrota 0.
- Top 4 de cada grupo passa para a fase de vidas (3 ❤ cada). Quem perde perde 1 vida.
- Cada partida sorteia 3 de 4 classes, 3 de 4 raças e 1 carta neutra (Mercenário).
- A loja vende cartas do deck que respeitam as regras; heróis entram pela loja quando o nível da carta está liberado.
- Campo: 6 espaços (atacam da esquerda para a direita) · Mão: 6 · Loja: 5 cartas.

## Economia
- Ouro da rodada 1: 🪙5; depois 🪙min(12, 2 + rodada).
- Atualizar loja: 🪙1 em todas as rodadas. Limite por rodada: 2 na rodada 1, sem limite depois.
- Vender carta: 🪙1.
- Nível da loja por rodada: R1 = Nv 1; R2–3 = Nv 2; R4–5 = Nv 3; R6–7 = Nv 4; R8+ = Nv 5.
- Ao subir o nível da loja: escolher 1 entre 3 itens aleatórios (fica pendente no torneio salvo). A Máscara só entra na escolha se a classe Ladina estiver ativa na partida.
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
| ladina | Ladina | 🗡️ | Ladinas ganham +2⚔ | Ladinas ganham +4⚔ |
| guardiao | Guardião | 🛡️ | Guardiões ganham +4❤ | Guardiões ganham +8❤ e Provocar |
| feiticeira | Feiticeira | ✨ | Feiticeiras ganham +2⚔ | Feiticeiras ganham +4⚔ e +2❤ |
| fera | Fera | 🐾 | Feras ganham +1⚔ e +1❤ | Feras ganham +3⚔ e +3❤ |

## Raças
| id | nome | ícone | 2 unidades | 4 unidades |
|---|---|---|---|---|
| elfo | Elfo | 🧝 | Elfos ganham +1⚔ e +2❤ | Elfos ganham +3⚔ e +4❤ |
| humano | Humano | 🧑 | Humanos ganham +2⚔ | Humanos ganham +4⚔ e +2❤ |
| anao | Anão | 🧔 | Anões ganham +3❤ | Anões ganham +6❤ e Escudo |
| besta | Besta | 🐾 | Bestas ganham +2❤ | Bestas ganham +2⚔ e +4❤ |

## Palavras-chave
- **Provocar** — Provocar — tem de ser atacado antes dos outros.
- **Rajada** — Rajada — ataca duas vezes.
- **Vampiro** — Vampiro — cura-se com o dano que causa.
- **Escudo** — Escudo — ignora o primeiro dano.
- **Reviver** — Reviver — ao cair, volta com 1❤ uma vez.
- **Último suspiro** — Último suspiro — ao cair, causa dano igual ao seu ⚔ a um inimigo aleatório.

## Itens (dados na evolução de estrela e no level-up)
| id | nome | ícone | efeito | restrição |
|---|---|---|---|---|
| mascara | Máscara | 🎭 | Só em Ladina: +2⚔, +2❤ e Vampiro. | só Ladina |
| forca | Bônus de Força | 💪 | +3⚔. | qualquer unidade |
| vigor | Bônus de Vigor | ❤️ | +4❤. | qualquer unidade |
| escudo | Bônus de Escudo | 🛡️ | Dá Escudo. | qualquer unidade |
| rajada | Bônus de Rajada | 💨 | Dá Rajada. | qualquer unidade |
| vampiro | Bônus de Vampiro | 🩸 | Dá Vampiro. | qualquer unidade |
| reviver | Bônus de Reviver | ♻️ | Dá Reviver. | qualquer unidade |
| suspiro | Bônus de Último Suspiro | 💥 | Dá Último suspiro. | qualquer unidade |

## Cartas por nível
### Nv 1 (8 cartas)
| id | nome | raridade | classe | raça | ⚔ | ❤ | palavras-chave | ícone/arte |
|---|---|---|---|---|---|---|---|---|
| asa | Asa de Brisa | Comum | Fera | Besta | 2 | 1 | Rajada | 🪶 |
| broto | Broto de Luz | Comum | Feiticeira | Elfo | 1 | 2 | Reviver | 🌱 |
| escudeiro | Escudeiro | Comum | Guardião | Humano | 1 | 2 | Provocar, Escudo | 🛡️ |
| faisca | Faísca | Comum | Ladina | Elfo | 2 | 1 | — | ⚡ / faisca |
| gatuno | Gatuno da Vila | Comum | Ladina | Humano | 2 | 1 | — | 🗡️ |
| pedrinha | Pedrinha Viva | Comum | Guardião | Anão | 1 | 3 | Provocar | 🪨 |
| raposinha | Raposinha Astuta | Comum | Ladina | Besta | 2 | 1 | — | 🦊 / raposa |
| musgo | Musgo Rubro | Rara | Feiticeira | Besta | 1 | 2 | Vampiro, Último suspiro | 🍄 |

### Nv 2 (8 cartas)
| id | nome | raridade | classe | raça | ⚔ | ❤ | palavras-chave | ícone/arte |
|---|---|---|---|---|---|---|---|---|
| cabra | Cabra da Colina | Comum | Fera | Besta | 2 | 3 | Vampiro | 🐐 |
| lobo | Lobo de Névoa | Comum | Fera | Besta | 3 | 2 | — | 🐺 / lobo |
| mestre | Mestre Espadachim | Comum | Ladina | Humano | 3 | 2 | — | ⚔️ |
| tartaruga | Tartaruga de Coral | Comum | Guardião | Besta | 1 | 5 | Provocar | 🐢 |
| curandeira | Curandeira da Vila | Rara | Feiticeira | Humano | 1 | 3 | Vampiro, Reviver | 🌿 |
| escaravelho | Escaravelho Rúnico | Rara | Guardião | Anão | 2 | 2 | Escudo | 🪲 |
| ladina | Ladina | Rara | Ladina | Elfo | 2 | 2 | Rajada | 🗡️ / ladina |
| ursozinho | Urso Jovem | Rara | Guardião | Besta | 2 | 3 | Último suspiro | 🐻 / urso |

### Nv 3 (9 cartas)
| id | nome | raridade | classe | raça | ⚔ | ❤ | palavras-chave | ícone/arte |
|---|---|---|---|---|---|---|---|---|
| baleia | Baleia das Nuvens | Rara | Feiticeira | Besta | 2 | 6 | Vampiro, Último suspiro | 🐋 |
| cacador | Caçador de Feras | Rara | Fera | Humano | 4 | 2 | Rajada | 🏹 |
| garca | Garça de Papel | Rara | Feiticeira | Elfo | 4 | 3 | Rajada | 🕊️ / garca |
| ourico | Ouriço de Ferro | Rara | Guardião | Anão | 2 | 3 | Provocar, Escudo | 🦔 |
| raposa | Raposa Astral | Rara | Ladina | Elfo | 3 | 3 | Rajada, Vampiro | 🦊 / raposa |
| tigre | Tigre de Âmbar | Rara | Fera | Besta | 4 | 2 | Escudo | 🐅 |
| urso | Urso de Geada | Rara | Guardião | Besta | 3 | 5 | Provocar, Último suspiro | 🐻 / urso |
| capitao | Capitão da Guarda | Épica | Guardião | Humano | 3 | 5 | Provocar, Reviver | 🛡️ |
| mercenario | Mercenário | Épica | neutro | neutro | 4 | 4 | Escudo | 🪖 |

### Nv 4 (8 cartas)
| id | nome | raridade | classe | raça | ⚔ | ❤ | palavras-chave | ícone/arte |
|---|---|---|---|---|---|---|---|---|
| arcanista | Arcanista Élfico | Rara | Feiticeira | Elfo | 5 | 4 | Rajada | ✨ / faisca |
| cometa | Arauto do Cometa | Épica | Feiticeira | Elfo | 5 | 4 | Vampiro, Reviver | ☄️ |
| assassino | Assassino Real | Épica | Ladina | Humano | 6 | 3 | Rajada | 🗡️ |
| lua | Lâmina da Lua | Épica | Ladina | Elfo | 5 | 4 | Rajada | 🌙 |
| lobao | Lobo Alfa | Épica | Fera | Besta | 5 | 5 | Rajada | 🐺 / lobo |
| muralha | Muralha de Nuvem | Épica | Guardião | Anão | 3 | 8 | Provocar, Escudo | 🛡️ |
| onca | Onça das Nuvens | Épica | Fera | Besta | 5 | 5 | Vampiro | 🐆 |
| paladino | Paladino do Céu | Épica | Guardião | Humano | 5 | 6 | Provocar, Último suspiro | 🛡️ |

### Nv 5 (8 cartas)
| id | nome | raridade | classe | raça | ⚔ | ❤ | palavras-chave | ícone/arte |
|---|---|---|---|---|---|---|---|---|
| arquimaga | Arquimaga Élfica | Épica | Feiticeira | Elfo | 6 | 6 | Rajada | ✨ / garca |
| dragao | Dragão das Nuvens | Lendária | Fera | Besta | 8 | 7 | Vampiro | 🐉 |
| estrela | Estrela Cadente | Lendária | Feiticeira | Elfo | 7 | 6 | Rajada, Último suspiro | 🌠 |
| general | General Anão | Lendária | Guardião | Anão | 6 | 9 | Provocar, Último suspiro | 🪓 |
| mestre_ladrao | Mestre dos Ladrões | Lendária | Ladina | Humano | 7 | 5 | Vampiro, Reviver | 🗡️ |
| mascaras | Rainha das Máscaras | Lendária | Ladina | Elfo | 6 | 5 | Rajada, Vampiro, Último suspiro | 🎭 / ladina |
| raposa_nove | Raposa das Nove Caudas | Lendária | Fera | Elfo | 7 | 6 | Rajada, Reviver | 🦊 / raposa |
| tita | Titã de Névoa | Lendária | Guardião | Anão | 5 | 10 | Provocar, Escudo | 🗿 |

## Heróis (neutros, 1 habilidade cada)
| id | nome | Nv | raridade | tipo | habilidade | ⚔ | ❤ | ícone |
|---|---|---|---|---|---|---|---|---|
| hero_vento | Herói do Vento | 3 | Épica | ativa | Rajada de Vento (ativa, custo 1❤): no início do combate, causa 2⚔ a um inimigo aleatório e ganha +1⚔. | 4 | 4 | 🌪️ |
| hero_forja | Herói da Forja | 3 | Épica | ativa | Forja (ativa, custo 1❤): no início do combate, concede Escudo a 1 aliado. | 2 | 5 | 🔨 |
| hero_sombra | Herói das Sombras | 4 | Lendária | passiva | Sombra (passiva): no início do combate, concede Reviver a 1 aliado aleatório. | 3 | 6 | 🌑 |

## Regras prontas para o futuro
- Heróis: campo `hero` (tipo ativa/passiva, habilidade, custo) e `rarity` já existem no `UnitDef`. Sem passiva + ativa juntas agora.
- Adjacência do campo: `adjacentSlots`, `fieldAdjacencies`, `ADJACENCY_MIN_COST` (3) em `src/core.ts`. Só vale para unidades não-heróis de Nv 3+ (rara ou melhor); ainda sem efeito ativo e nada no T1.

Total: 41 cartas, 3 heróis, 4 classes, 4 raças, 8 itens, 6 palavras-chave.
