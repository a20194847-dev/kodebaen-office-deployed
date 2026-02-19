# KODEBAEN OFFICE IDE - BACKEND DOCKERFILE
# Desarrollado por: KODEBAEN Team

# ===============================================
# ETAPA 1: BUILD
# ===============================================
FROM node:18-alpine AS builder

# Información del mantenedor
LABEL maintainer="KODEBAEN Team <team@kodebaen.com>"
LABEL version="2.0.0"
LABEL description="KODEBAEN Office IDE Backend - Sistema revolucionario de productividad empresarial"

# Instalar dependencias del sistema
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    cairo-dev \
    jpeg-dev \
    pango-dev \
    musl-dev \
    giflib-dev \
    pixman-dev \
    pangomm-dev \
    libjpeg-turbo-dev \
    freetype-dev

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos de configuración
COPY package*.json ./
COPY .npmrc* ./

# Instalar dependencias
RUN npm ci --only=production && npm cache clean --force

# ===============================================
# ETAPA 2: RUNTIME
# ===============================================
FROM node:18-alpine AS runtime

# Instalar dependencias de runtime
RUN apk add --no-cache \
    cairo \
    jpeg \
    pango \
    musl \
    giflib \
    pixman \
    pangomm \
    libjpeg-turbo \
    freetype \
    ttf-dejavu \
    fontconfig \
    dumb-init

# Crear usuario no-root para seguridad
RUN addgroup -g 1001 -S kodebaen && \
    adduser -S kodebaen -u 1001 -G kodebaen

# Establecer directorio de trabajo
WORKDIR /app

# Copiar node_modules desde la etapa de build
COPY --from=builder /app/node_modules ./node_modules

# Copiar código fuente
COPY --chown=kodebaen:kodebaen . .

# Crear directorios necesarios
RUN mkdir -p logs uploads temp backups && \
    chown -R kodebaen:kodebaen /app

# Cambiar al usuario no-root
USER kodebaen

# Exponer puerto
EXPOSE 5000

# Variables de entorno por defecto
ENV NODE_ENV=production
ENV PORT=5000
ENV LOG_LEVEL=INFO

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node healthcheck.js

# Comando de inicio con dumb-init para manejo de señales
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]

# ===============================================
# METADATA
# ===============================================
LABEL org.opencontainers.image.title="KODEBAEN Office IDE Backend"
LABEL org.opencontainers.image.description="Backend del sistema revolucionario de productividad empresarial"
LABEL org.opencontainers.image.version="2.0.0"
LABEL org.opencontainers.image.authors="KODEBAEN Team"
LABEL org.opencontainers.image.url="https://kodebaen.com"
LABEL org.opencontainers.image.source="https://github.com/kodebaen/office-ide"
LABEL org.opencontainers.image.vendor="KODEBAEN"
LABEL org.opencontainers.image.licenses="MIT"