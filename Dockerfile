# Imagem para hospedar o jogo em um servico gratis (Render, Railway, Fly.io etc.).
# O servidor escuta em HOST=0.0.0.0 e na porta PORT (o servico escolhe a porta).
# As contas ficam em /app/data/accounts.json: monte um disco persistente em /app/data
# para nao perder as contas quando o servico reiniciar.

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
