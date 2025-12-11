FROM alpine:latest

RUN apk update
RUN apk add --no-cache nodejs npm

WORKDIR /usr/src/app

VOLUME /usr/src/app/data

COPY conf/*.json ./
COPY src/ ./src/
COPY .env ./

RUN npm install
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "dev"]
