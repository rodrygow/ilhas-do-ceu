# Ilhas do Céu (working title)

Asynchronous browser auto battler. Build your team, fuse units into
stronger stars, and open Portals to draft cards from other worlds.
Free to play, no pay-to-win.

**Play now:** https://ilhas-do-ceu.onrender.com

> Prototype in active development. Accounts use username + 4-digit PIN.
> Progress may reset during balancing.

## How it works

- 16-player asynchronous tournaments: 7 group rounds, then lives phase
- Buy units, fuse 3 copies into ★★ and open a Portal (choose 1 of 3)
- Shop economy: 3 gold round 1, +1/round up to 10, units cost 3
- Ghosts: face saved teams from real players, filtered by round,
  match rules and MMR

## Tech

TypeScript + Bun, zero runtime dependencies, Neon Postgres, Render.
Run locally: `bun install && bun run dev` (JSON fallback in `data/` when
`DATABASE_URL` is not set). Checks: `bun run check`.

## Português

Auto battler assíncrono de navegador. Monte o time, funda unidades
e abra Portais pra escolher cartas de outros mundos. Grátis, sem
pay-to-win. Protótipo em desenvolvimento ativo; progresso pode
resetar durante o balanceamento.

**Jogar agora:** https://ilhas-do-ceu.onrender.com

Para rodar local: `bun install && bun run dev` (os scripts estão no
`package.json`; sem `DATABASE_URL` o servidor usa arquivos em `data/`).
Checagens: `bun run check`.
