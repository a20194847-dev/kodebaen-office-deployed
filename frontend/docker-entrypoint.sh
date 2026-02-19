#!/bin/sh
# KODEBAEN OFFICE IDE - DOCKER ENTRYPOINT SCRIPT
# Desarrollado por: KODEBAEN Team

set -e

echo "🚀 KODEBAEN Office IDE Frontend v2.0.0"
echo "==============================================="

# Función para logging
log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1"
}

# Función para verificar variables de entorno
check_env() {
    log "Verificando variables de entorno..."
    
    # Variables por defecto
    export NGINX_HOST=${NGINX_HOST:-localhost}
    export NGINX_PORT=${NGINX_PORT:-3000}
    export API_URL=${VITE_API_URL:-http://localhost:5000}
    export WS_URL=${VITE_WS_URL:-ws://localhost:5000}
    
    log "✅ Variables de entorno configuradas:"
    log "   - NGINX_HOST: $NGINX_HOST"
    log "   - NGINX_PORT: $NGINX_PORT"
    log "   - API_URL: $API_URL"
    log "   - WS_URL: $WS_URL"
}

# Función para configurar Nginx dinámicamente
configure_nginx() {
    log "Configurando Nginx..."
    
    # Crear configuración dinámica si no existe
    if [ ! -f /etc/nginx/conf.d/default.conf ]; then
        log "Creando configuración de Nginx..."
        cat > /etc/nginx/conf.d/default.conf << EOF
server {
    listen ${NGINX_PORT};
    listen [::]:${NGINX_PORT};
    server_name ${NGINX_HOST};
    root /usr/share/nginx/html;
    index index.html;

    # Configuración de logs
    access_log /var/log/nginx/access.log;
    error_log /var/log/nginx/error.log;

    # Configuración de cache para assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    # Health check
    location /health {
        access_log off;
        return 200 "healthy\\n";
        add_header Content-Type text/plain;
    }

    # SPA configuration
    location / {
        try_files \$uri \$uri/ /index.html;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        add_header Pragma "no-cache";
        add_header Expires "0";
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
}
EOF
    fi
    
    log "✅ Nginx configurado correctamente"
}

# Función para verificar archivos estáticos
check_static_files() {
    log "Verificando archivos estáticos..."
    
    if [ ! -f /usr/share/nginx/html/index.html ]; then
        log "❌ Error: index.html no encontrado"
        log "Creando index.html de fallback..."
        
        cat > /usr/share/nginx/html/index.html << EOF
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>KODEBAEN Office IDE</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            text-align: center;
        }
        .container {
            max-width: 600px;
            padding: 2rem;
        }
        .logo {
            font-size: 4rem;
            margin-bottom: 1rem;
        }
        .title {
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 0.5rem;
        }
        .subtitle {
            font-size: 1.2rem;
            opacity: 0.9;
            margin-bottom: 2rem;
        }
        .status {
            background: rgba(255, 255, 255, 0.1);
            padding: 1rem;
            border-radius: 8px;
            margin-top: 2rem;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">🚀</div>
        <div class="title">KODEBAEN Office IDE</div>
        <div class="subtitle">Sistema Revolucionario de Productividad Empresarial</div>
        <div class="status">
            <p>Frontend iniciando...</p>
            <p>Versión: 2.0.0</p>
        </div>
    </div>
</body>
</html>
EOF
    fi
    
    log "✅ Archivos estáticos verificados"
}

# Función para crear directorios necesarios
create_directories() {
    log "Creando directorios necesarios..."
    
    mkdir -p /var/log/nginx
    mkdir -p /var/cache/nginx
    mkdir -p /var/run
    
    # Cambiar permisos si es necesario
    if [ "$(id -u)" = "0" ]; then
        chown -R nginx:nginx /var/log/nginx /var/cache/nginx /var/run
    fi
    
    log "✅ Directorios creados"
}

# Función para verificar conectividad con el backend
check_backend_connectivity() {
    log "Verificando conectividad con el backend..."
    
    # Extraer host y puerto del API_URL
    BACKEND_HOST=$(echo $API_URL | sed 's|http://||' | sed 's|https://||' | cut -d':' -f1)
    BACKEND_PORT=$(echo $API_URL | sed 's|http://||' | sed 's|https://||' | cut -d':' -f2 | cut -d'/' -f1)
    
    if [ "$BACKEND_PORT" = "$BACKEND_HOST" ]; then
        BACKEND_PORT=80
    fi
    
    log "Intentando conectar a $BACKEND_HOST:$BACKEND_PORT..."
    
    # Intentar conexión (timeout de 5 segundos)
    if timeout 5 nc -z $BACKEND_HOST $BACKEND_PORT 2>/dev/null; then
        log "✅ Backend accesible en $BACKEND_HOST:$BACKEND_PORT"
    else
        log "⚠️  Backend no accesible en $BACKEND_HOST:$BACKEND_PORT"
        log "   El frontend iniciará de todos modos"
    fi
}

# Función para mostrar información del sistema
show_system_info() {
    log "Información del sistema:"
    log "   - Hostname: $(hostname)"
    log "   - Usuario: $(whoami)"
    log "   - Nginx version: $(nginx -v 2>&1)"
    log "   - Timezone: $(date +%Z)"
    log "   - Memoria disponible: $(free -h | grep Mem | awk '{print $7}' 2>/dev/null || echo 'N/A')"
}

# Función para validar configuración de Nginx
validate_nginx_config() {
    log "Validando configuración de Nginx..."
    
    if nginx -t 2>/dev/null; then
        log "✅ Configuración de Nginx válida"
    else
        log "❌ Error en la configuración de Nginx:"
        nginx -t
        exit 1
    fi
}

# Función principal
main() {
    log "Iniciando KODEBAEN Office IDE Frontend..."
    
    # Ejecutar verificaciones
    check_env
    create_directories
    configure_nginx
    check_static_files
    validate_nginx_config
    show_system_info
    check_backend_connectivity
    
    log "✅ Inicialización completada"
    log "🌐 Frontend disponible en http://$NGINX_HOST:$NGINX_PORT"
    log "==============================================="
    
    # Ejecutar el comando pasado como argumentos
    exec "$@"
}

# Manejo de señales para shutdown graceful
trap 'log "Recibida señal de terminación, cerrando..."; exit 0' TERM INT

# Si el script se ejecuta directamente (no sourced)
if [ "${BASH_SOURCE[0]}" = "${0}" ] || [ -z "${BASH_SOURCE[0]}" ]; then
    main "$@"
fi