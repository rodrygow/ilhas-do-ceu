# Decisões do projeto

## Regras travadas

- Mão máxima 7; compra com mão cheia só se fundir na hora.
- Fundir pra ★★ cria Portal (escolher 1 de 3 pelo nível da loja,
  opções travadas, descarte por 1 de ouro, fila pendente).
  Portal não funde. 3x★★ = ★★★. Venda 1/3/9.
- Economia: ouro 3 na rodada 1, +1/rodada até 10, sem acumular
  sobra; carta 3, reroll 1; upgrade manual 4/6/8/10 com desconto
  de 1 por rodada sem subir; congelar loja.
- Bots: mesmo ouro do jogador, teto 9 a partir da rodada 10.
- Ghosts: só da mesma economia, dentro das regras da partida,
  teto de cópias por ouro acumulado + folga de Portal, sem
  auto-ghost, sem repetir oponente seguido, fallback bot.
- MMR: base 1000, mínimo 100, delta por colocação
  (+40/+20/+5/-10/-20), aplicado uma vez por torneio.
- Habilidades: Furtivo, Cura, Invocar, Ao Jogar, Provocar, Rajada,
  Vampiro, Escudo, Reviver, Último Suspiro.
- Nomes de cartas em pt-BR neutro de gênero; classes Sombra,
  Magia, Guarda, Fera.

## Direção

- Mais Arcane Rush, sem copyright, elementos de Magic e HSBG.
- Dealers = facções/universos com loadout; pool única; unidade
  comum com variantes de raridade maior (habilidade melhor).
- Grátis, sem pay-to-win. Nome final em inglês, linha
  portal/vortex (finalistas Veilvortex e Vortexfall, indeciso).
- Arte: dark fantasy, 3:4, sem texto/borda, paleta bronze/violeta.

## Roadmap da reforma

1. Ghosts justos + MMR (feito v1.3.10)
2. Portal travado/descarte/pendente (feito v1.3.11)
3. Correções de auditoria (feito v1.3.12; reload v1.3.13)
4. Sinergia visível e rebalanceada
5. Itens: bandeja, lembrete, modal legível
6. Artes/ícones/avatares em todas as telas
7. Booster com NOVA, pity, fragmentos em moeda única
8. Dealers/pool única/variantes
9. Heróis pré-partida
10. Cartas novas + arte em lote
11. PT/EN

Playtest fechado depois das etapas 4-5, antes das demais.

## Não mexer sem decisão do Rodrigo

- Balanceamento fora de commit próprio de balanceamento.
- RULES_VERSION só muda quando economia/semântica de ghost mudar.
- Compatibilidade de save antigo (restore tolerante) é sagrada.
- Sem refactor grande de main.ts/server.ts antes do playtest.
- MMR não é ranking público enquanto resultado for client-side.
- Gastar dinheiro (domínio/hosting/marca) só depois de jogadores.
