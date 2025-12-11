# STAGE 1: Builder
FROM node:20-alpine AS builder

WORKDIR /app

# Copiar package*.json
COPY conf/package*.json ./
COPY conf/tsconfig.json ./
COPY conf/tailwind.config.js ./
COPY conf/postcss.config.js ./

# Instalar TODAS las dependencias (incluyendo dev) para poder compilar
RUN npm install --no-fund --no-audit --progress=false
  
# Copiar código
COPY src/ ./src/
COPY public/ ./public/

# Ahora tailwindcss está disponible
RUN npx tailwindcss -i ./src/styles/main.css -o ./public/dist/main.css --minify
RUN npx tsc

# STAGE 2: Runner (nginx)
FROM nginx:alpine AS runner

# Solo se copian assets estáticos → ¡0 dependencias de Node!
COPY --from=builder /app/public/ /usr/share/nginx/html/
COPY --from=builder /app/dist/ /usr/share/nginx/html/dist/
COPY conf/nginx-spa.conf /etc/nginx/conf.d/default.conf
    
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
#  CMD tail -f /dev/null
 