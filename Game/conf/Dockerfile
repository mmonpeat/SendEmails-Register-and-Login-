FROM node:20-alpine AS builder

WORKDIR /app

COPY conf/package*.json ./
COPY conf/tsconfig.json ./
COPY ./src ./src

RUN npm install

RUN npm run build


FROM node:20-alpine AS runner

WORKDIR /app

COPY conf/package*.json ./
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/server.js"]

#	Command to run internal tests in case it fails
# CMD tail -f /dev/null
