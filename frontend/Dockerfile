# KODEBAEN OFFICE IDE - FRONTEND DOCKERFILE
# Desarrollado por: KODEBAEN Team

# ===============================================
# ETAPA 1: BUILD
# ===============================================
FROM node:18-alpine AS builder

# Información del mantenedor
LABEL maintainer="KODEBAEN Team <team@kodebaen.com>"
LABEL version="2.0.0"
LABEL description="KODEBAEN Office IDE Frontend - Interfaz revolucionaria de productividad empresarial"

# Instalar dependencias del sistema para build
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    git

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos de configuración
COPY package*.json ./
COPY .npmrc* ./

# Instalar dependencias
RUN npm ci && npm cache clean --force

# Copiar código fuente
COPY . .

# Variables de entorno para build
ARG VITE_API_URL=http://localhost:5000
ARG VITE_WS_URL=ws://localhost:5000
ARG VITE_APP_NAME="KODEBAEN Office IDE"
ARG VITE_APP_VERSION="2.0.0"

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_WS_URL=$VITE_WS_URL
ENV VITE_APP_NAME=$VITE_APP_NAME
ENV VITE_APP_VERSION=$VITE_APP_VERSION

# Build de la aplicación
RUN npm run build

# ===============================================
# ETAPA 2: RUNTIME CON NGINX
# ===============================================
FROM nginx:1.25-alpine AS runtime

# Instalar dependencias adicionales
RUN apk add --no-cache \
    curl \
    jq

# Crear usuario no-root
RUN addgroup -g 1001 -S kodebaen && \
    adduser -S kodebaen -u 1001 -G kodebaen

# Copiar archivos build desde la etapa anterior
COPY --from=builder /app/dist /usr/share/nginx/html

# Copiar configuración personalizada de Nginx
COPY nginx.conf /etc/nginx/nginx.conf
COPY nginx-default.conf /etc/nginx/conf.d/default.conf

# Crear directorio para logs
RUN mkdir -p /var/log/nginx && \
    chown -R kodebaen:kodebaen /var/log/nginx /var/cache/nginx /var/run

# Script de inicio personalizado
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

# Cambiar permisos
RUN chown -R kodebaen:kodebaen /usr/share/nginx/html

# Exponer puerto
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1

# Variables de entorno
ENV NGINX_HOST=localhost
ENV NGINX_PORT=3000

# Comando de inicio
ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]

# ===============================================
# ETAPA 3: DESARROLLO (OPCIONAL)
# ===============================================
FROM node:18-alpine AS development

WORKDIR /app

# Instalar dependencias del sistema
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    git

# Copiar archivos de configuración
COPY package*.json ./

# Instalar todas las dependencias (incluyendo dev)
RUN npm install

# Copiar código fuente
COPY . .

# Exponer puerto de desarrollo
EXPOSE 3000

# Variables de entorno para desarrollo
ENV NODE_ENV=development
ENV VITE_API_URL=http://localhost:5000
ENV VITE_WS_URL=ws://localhost:5000

# Comando para desarrollo
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# ===============================================
# METADATA
# ===============================================
LABEL org.opencontainers.image.title="KODEBAEN Office IDE Frontend"
LABEL org.opencontainers.image.description="Frontend del sistema revolucionario de productividad empresarial"
LABEL org.opencontainers.image.version="2.0.0"
LABEL org.opencontainers.image.authors="KODEBAEN Team"
LABEL org.opencontainers.image.url="https://kodebaen.com"
LABEL org.opencontainers.image.source="https://github.com/kodebaen/office-ide"
LABEL org.opencontainers.image.vendor="KODEBAEN"
LABEL org.opencontainers.image.licenses="MIT"