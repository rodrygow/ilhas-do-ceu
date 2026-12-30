# Fluxograma do jogo e dicas do que falta

Projeto: **Ilhas do Céu** (codinome) — auto battler por turnos no navegador.
Este arquivo mostra o que já existe e o que dá para fazer depois.

## 1. Fluxograma do que já existe

```mermaid
flowchart TD
    A[Servidor Bun<br/>server.ts] -->|GET /| B[index.html + app.js + style.css]
    A -->|POST /api/account| C[(data/accounts.json<br/>conta, XP, nível, moedas,<br/>coleção e deck)]
    A -->|POST /api/login| C
    A -->|POST /api/account/profile| C
    A -->|POST /api/account/result| C
    A -->|POST /api/shop/booster| C
    A -->|POST /api/deck| C

    B --> L[Tela de carregamento]
    L -->|sem sessão| AUTH[Entrar ou criar conta<br/>usuário, apelido, PIN, avatar]
    L -->|sessão salva| HOME
    AUTH -->|conta criada: 300 moedas,<br/>coleção inicial e deck inicial| HOME

    HOME[Início<br/>perfil, nível, XP, moedas,<br/>títulos e torneios]
    HOME --> LOJA[Loja de boosters<br/>abre booster de 6 cartas<br/>3 comuns + 2 raras + 1 especial<br/>🪙150]
    LOJA -->|carta nova ou repetida| COL[coleção<br/>46 cartas, 4 raridades]
    HOME --> DECK[Editar deck<br/>10 cartas, até 3 cópias<br/>da coleção]
    DECK -->|Salvar deck| SERVER[(servidor valida e salva)]
    HOME -->|perfil| PERFIL[Editar apelido e avatar / Sair]
    HOME -->|▶ Jogar<br/>deck precisa ser válido| LOAD

    LOAD[Carregamento da partida<br/>mostra as 4 classes e as 5 raças<br/>sorteia 3 classes, 3 raças e 1 neutra]
    LOAD -->|Entrar no torneio| TOUR

    subgraph TORNEIO[Torneio: 16 jogadores]
      TOUR[Grupo A: você + 7 robôs<br/>Grupo B: 8 robôs] --> ROD[Rodada:<br/>ouro 3 a 10, loja manual Nv 1 a 5,<br/>robôs treinam e compram]<br/>ghost de jogador real filtrado por<br/>rodada, regras e MMR]
      ROD --> SHOP[Loja da partida<br/>só cartas do seu deck<br/>que respeitam as regras]
      SHOP -->|comprar, atualizar 🪙1,<br/>vender 🪙1/3/9, congelar, arrastar| CAMPO[Campo 6 espaços<br/>mão 7 espaços<br/>itens, fusão de 3 iguais<br/>e Portal (1 de 3 opções)]
      CAMPO -->|Pronto — Lutar!| LUTA[Batalha animada<br/>Provocar, Rajada, Vampiro,<br/>Escudo, Reviver, Último suspiro<br/>sinergias de classe e raça]
      LUTA -->|vitória 3 pts, empate 1, derrota 0| ROD
      LUTA -->|7 rodadas| CORTE[Top 4 de cada grupo passa]
    end

    ROD -.->|7 rodadas de grupos| CORTE
    CORTE -->|top 4 de A e B| VIDAS[Fase de vidas<br/>8 jogadores com 3 ❤<br/>quem perde perde 1 vida]
    CORTE -->|não passou| FIM
    VIDAS -->|perdeu as 3 vidas ou<br/>limite de rodadas| FIM
    VIDAS -->|último de pé| FIM
    FIM[Tela final<br/>colocação, resumo das lutas,<br/>XP e moedas ganhas]
    FIM -->|POST /api/account/result| SERVER
    FIM -->|Jogar de novo| LOAD
    FIM -->|Voltar ao início| HOME
```

## 2. O que já está pronto

| Área | O que existe |
|---|---|
| Conta | usuário, apelido, avatar, PIN com hash, nível por XP, títulos e torneios jogados |
| Economia | XP e moedas por torneio; moedas para boosters na loja; na partida, ouro 3 na rodada 1, +1 por rodada até 10, sem acumular sobra; carta 🪙3, reroll 🪙1, upgrade manual 4/6/8/10 com desconto de 🪙1 por rodada sem subir |
| Portal | fusão ★★ gera Portal; escolher 1 de 3 pelo nível da loja, opções travadas, descarte por 🪙1, fila pendente; Portal não funde; venda 1/3/9 |
| Ghosts e MMR | enfrenta times salvos de outros jogadores (mesma economia, regras da partida, teto de cópias e MMR próximo), sem auto-ghost e sem repetir o último oponente; fallback robô. MMR base 1000, mínimo 100, delta por colocação, aplicado uma vez por torneio |
| Cartas | 46 cartas, 4 classes, 5 raças, 1 neutra (Mercenário), 4 raridades (comum, rara, épica, lendária), 6 palavras-chave |
| Boosters | 6 cartas por booster (3 comuns, 2 raras, 1 especial: 60% rara, 30% épica, 10% lendária), carta nova marcada com "NOVA!" |
| Coleção e deck | coleção por conta, deck de 10 cartas com até 3 cópias, validação no cliente e no servidor |
| Regras da partida | 3 de 4 classes, 3 de 5 raças e 1 carta neutra; a loja da partida vende só cartas do seu deck que respeitam as regras; os robôs também têm deck próprio |
| Torneio | 2 grupos de 8, turno único de 7 rodadas, 3/1/0 pontos, top 4 de cada grupo, fase de vidas com 3 ❤; torneio salvo no servidor a cada ação e "Continuar torneio" na tela inicial (restore tolerante de saves antigos) |
| Batalha | simulação determinística, animação passo a passo, log da luta, Furtivo, Cura, Invocar, Ao Jogar, Reviver, Último suspiro, Escudo, sinergias |
| Testes | `bun run check` cobre regras, keywords, conta, torneio, boosters, deck e regras da partida |
| Online | servidor Bun com suporte a `PORT`/`HOST`, túnel público temporário (pinggy) e arquivos `Dockerfile` e `render.yaml` para hospedar de graça |

## 3. Dicas do que falta fazer

### Curto prazo (mais fácil)
1. ~~**Salvar o torneio em andamento**~~ (feito v1.3.3–v1.3.13): o torneio fica no servidor e o botão "Continuar torneio" aparece na tela inicial.
2. **Salvar o booster aberto no histórico**: mostrar as últimas cartas ganhas e trocar moedas por booster direto na tela final.
3. **Tela de detalhes da carta**: ao tocar na carta, mostrar arte grande, texto das palavras-chave e sinergias.
4. **Tabela de chances da loja**: mostrar a chance de cada nível de carta conforme o nível da loja.
5. **Mais cartas neutras**: hoje só existe o Mercenário; com 3 ou 4 neutras, a "neutra da partida" fica mais interessante.
6. **Ajuste das artes**: criar artes 9:16 para as cartas que ainda usam emoji e para as novas raridades.

### Médio prazo
7. **Partidas online reais entre amigos**: salas com código, cada jogador no seu celular, rodadas sincronizadas e batalhas entre dois humanos.
8. ~~**Hospedagem fixa grátis**~~ (feito): Render com Neon Postgres; sem `DATABASE_URL` o servidor usa arquivos em `data/`.
9. **Coleção compartilhada e trocas**: trocar cartas repetidas com amigos.
10. **Missões diárias e recompensas**: ganhar moedas e boosters por jogar todo dia.
11. **Mais raridades em regras**: limite de lendárias no deck, bônus por raridade ou boosters temáticos por classe.
12. **Balanceamento**: revisar robôs, tamanho do deck, custo dos boosters e taxa de vitória (o `bun run check` imprime a taxa atual; veja o commit de check mais recente).

### Longo prazo
13. **Ranqueada e temporadas**: elo por conta, tabela de líderes e recompensa de fim de temporada.
14. **Modo treino offline**: jogar sem internet com dados no navegador.
15. **Editor de cartas**: criar cartas próprias e testar com os amigos.
16. **Arte e som definitivos**: trilha, efeitos sonoros e animações de ataque por tipo de carta.
17. **Aplicativo instalável (PWA)**: jogar no celular em tela cheia, com ícone na tela inicial.
18. **Testes automáticos no navegador**: testar criar conta, abrir booster, editar deck e jogar uma rodada em cada mudança.

## 4. Onde fica cada coisa

| Arquivo | Conteúdo |
|---|---|
| `src/core.ts` | cartas, raridades, classes, raças, sinergias, itens, regras da partida e combate |
| `src/collection.ts` | boosters, coleção, deck e validação |
| `src/account.ts` | conta, níveis, XP, moedas, recompensas e MMR |
| `src/ghosts.ts` | times salvos de jogadores, filtro de ghost e teto de cópias |
| `src/game.ts` | loja, ouro, mão, campo, itens, robôs e regras da loja |
| `src/tournament.ts` | grupos A/B, pontos 3/1/0, fase de vidas e colocações |
| `src/main.ts` | telas: conta, início, loja, deck, carregamento, jogo, batalha e fim |
| `server.ts` | servidor Bun e API de contas, boosters e deck |
| `scripts/check.ts` | verificações sem navegador |
| `public/style.css` | estilos |
| `Dockerfile` e `render.yaml` | implantação em serviço grátis com Docker (Render, Railway, Fly.io) |
| `docs/FLUXOGRAMA.md` | este fluxograma e as dicas do que falta |
| `docs/CONTEUDO.md` | lista de cartas, classes, raças, itens e regras atuais |
| `docs/DECISOES.md` | regras travadas, direção, roadmap e o que não mexer sem decisão |
