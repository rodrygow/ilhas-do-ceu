# Imagem para hospedar o jogo em um servico gratis (Render, Railway, Fly.io etc.).
# O servidor escuta em HOST=0.0.0.0 e na porta PORT (o servico escolhe a porta).
# Com a variavel DATABASE_URL (Postgres, ex.: Neon), contas e times ficam no banco.
# Sem DATABASE_URL, o servidor usa arquivos JSON em /app/data (perdidos no restart).

FROM oven/bun:latest

WORKDIR /app

COPY package.json ./
COPY server.ts ./
COPY src ./src
COPY public ./public

ENV HOST=0.0.0.0
ENV PORT=4173
EXPOSE 4173

CMD ["bun", "run", "server.ts"]
