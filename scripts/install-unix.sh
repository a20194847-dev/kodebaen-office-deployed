#!/bin/bash

# ============================================================================
# KODEBAEN OFFICE IDE v2.0.0 - INSTALADOR PARA UNIX/LINUX/MACOS
# Desarrollado por: KODEBAEN Team
# 
# Este script instala automáticamente todo el sistema KODEBAEN
# ============================================================================

set -e  # Salir si cualquier comando falla

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Función para imprimir con colores
print_header() {
    echo -e "${BLUE}========================================================================${NC}"
    echo -e "${CYAN} 🚀 KODEBAEN OFFICE IDE v2.0.0 - INSTALADOR UNIX/LINUX/MACOS${NC}"
    echo -e "${BLUE}========================================================================${NC}"
    echo -e "${PURPLE} El sistema más revolucionario de productividad empresarial${NC}"
    echo -e "${PURPLE} Desarrollado por KODEBAEN Team${NC}"
    echo -e "${BLUE}========================================================================${NC}"
    echo
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${CYAN}ℹ️  $1${NC}"
}

print_step() {
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}$(echo "$1" | sed 's/./─/g')${NC}"
}

# Función para verificar si un comando existe
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Función para obtener la distribución de Linux
get_distro() {
    if [[ "$OSTYPE" == "darwin"* ]]; then
        echo "macos"
    elif [[ -f /etc/os-release ]]; then
        . /etc/os-release
        echo $ID
    elif [[ -f /etc/redhat-release ]]; then
        echo "rhel"
    elif [[ -f /etc/debian_version ]]; then
        echo "debian"
    else
        echo "unknown"
    fi
}

# Función para instalar Node.js
install_nodejs() {
    local distro=$(get_distro)
    
    print_info "Instalando Node.js..."
    
    case $distro in
        "ubuntu"|"debian")
            curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
            sudo apt-get install -y nodejs
            ;;
        "centos"|"rhel"|"fedora")
            curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
            sudo yum install -y nodejs npm
            ;;
        "macos")
            if command_exists brew; then
                brew install node
            else
                print_error "Homebrew no encontrado. Por favor instala Node.js manualmente desde https://nodejs.org"
                exit 1
            fi
            ;;
        *)
            print_error "Distribución no soportada. Por favor instala Node.js manualmente desde https://nodejs.org"
            exit 1
            ;;
    esac
}

# Función para instalar MongoDB
install_mongodb() {
    local distro=$(get_distro)
    
    print_info "Instalando MongoDB..."
    
    case $distro in
        "ubuntu"|"debian")
            wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
            echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
            sudo apt-get update
            sudo apt-get install -y mongodb-org
            sudo systemctl enable mongod
            sudo systemctl start mongod
            ;;
        "centos"|"rhel"|"fedora")
            sudo tee /etc/yum.repos.d/mongodb-org-6.0.repo <<EOF
[mongodb-org-6.0]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/redhat/\$releasever/mongodb-org/6.0/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://www.mongodb.org/static/pgp/server-6.0.asc
EOF
            sudo yum install -y mongodb-org
            sudo systemctl enable mongod
            sudo systemctl start mongod
            ;;
        "macos")
            if command_exists brew; then
                brew tap mongodb/brew
                brew install mongodb-community
                brew services start mongodb/brew/mongodb-community
            else
                print_warning "Homebrew no encontrado. MongoDB no se instalará automáticamente"
            fi
            ;;
        *)
            print_warning "No se puede instalar MongoDB automáticamente en esta distribución"
            ;;
    esac
}

# Función para instalar Redis
install_redis() {
    local distro=$(get_distro)
    
    print_info "Instalando Redis..."
    
    case $distro in
        "ubuntu"|"debian")
            sudo apt-get update
            sudo apt-get install -y redis-server
            sudo systemctl enable redis-server
            sudo systemctl start redis-server
            ;;
        "centos"|"rhel"|"fedora")
            sudo yum install -y redis
            sudo systemctl enable redis
            sudo systemctl start redis
            ;;
        "macos")
            if command_exists brew; then
                brew install redis
                brew services start redis
            else
                print_warning "Homebrew no encontrado. Redis no se instalará automáticamente"
            fi
            ;;
        *)
            print_warning "No se puede instalar Redis automáticamente en esta distribución"
            ;;
    esac
}

# Función principal
main() {
    print_header
    
    # Verificar permisos
    if [[ $EUID -eq 0 ]]; then
        print_warning "Este script no debe ejecutarse como root"
        print_info "Ejecuta: ./install-unix.sh"
        exit 1
    fi
    
    print_step "📋 VERIFICANDO REQUISITOS DEL SISTEMA"
    
    # Verificar sistema operativo
    local distro=$(get_distro)
    print_info "Sistema detectado: $distro"
    
    # Verificar Node.js
    if command_exists node; then
        local node_version=$(node --version)
        print_success "Node.js encontrado - Versión: $node_version"
        
        # Verificar versión mínima (v16+)
        local major_version=$(echo $node_version | cut -d'.' -f1 | sed 's/v//')
        if [[ $major_version -lt 16 ]]; then
            print_warning "Node.js versión $node_version es muy antigua. Se requiere v16+"
            read -p "¿Deseas actualizar Node.js? (s/N): " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Ss]$ ]]; then
                install_nodejs
            fi
        fi
    else
        print_error "Node.js no encontrado"
        read -p "¿Deseas instalar Node.js? (S/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Nn]$ ]]; then
            install_nodejs
        else
            print_error "Node.js es requerido para ejecutar KODEBAEN"
            exit 1
        fi
    fi
    
    # Verificar npm
    if command_exists npm; then
        local npm_version=$(npm --version)
        print_success "npm encontrado - Versión: $npm_version"
    else
        print_error "npm no encontrado"
        exit 1
    fi
    
    # Verificar Git
    if command_exists git; then
        print_success "Git encontrado"
    else
        print_warning "Git no encontrado (opcional)"
    fi
    
    # Verificar curl
    if command_exists curl; then
        print_success "curl encontrado"
    else
        print_warning "curl no encontrado - algunas funciones pueden estar limitadas"
    fi
    
    echo
    print_step "📦 INSTALANDO DEPENDENCIAS"
    
    # Instalar dependencias npm
    print_info "Instalando paquetes npm..."
    if npm install; then
        print_success "Dependencias npm instaladas correctamente"
    else
        print_error "Error instalando dependencias npm"
        exit 1
    fi
    
    echo
    print_step "🔧 CONFIGURANDO SISTEMA"
    
    # Crear directorios necesarios
    print_info "Creando directorios del sistema..."
    mkdir -p data logs certs uploads exports temp
    print_success "Directorios creados"
    
    # Configurar permisos
    chmod 755 data logs uploads exports temp
    chmod 700 certs
    
    # Configurar variables de entorno
    print_info "Configurando variables de entorno..."
    
    # Crear archivo .env si no existe
    if [[ ! -f .env ]]; then
        cat > .env << EOF
# KODEBAEN Office IDE v2.0.0 - Configuración de Entorno
KODEBAEN_ENV=production
KODEBAEN_VERSION=2.0.0
KODEBAEN_PORT=8080
KODEBAEN_WS_PORT=8081
KODEBAEN_SSL_PORT=8443

# Base de datos
MONGODB_URL=mongodb://localhost:27017/kodebaen
REDIS_URL=redis://localhost:6379

# Seguridad
JWT_SECRET=$(openssl rand -base64 32)
ENCRYPTION_KEY=$(openssl rand -base64 32)

# Logging
LOG_LEVEL=info
LOG_FORMAT=json

# Features
ENABLE_AI_AGENT=true
ENABLE_PREDICTIVE_ENGINE=true
ENABLE_OFFICE_INTEGRATION=true
ENABLE_COLLABORATION=true

# Generado el $(date)
EOF
        print_success "Archivo .env creado"
    else
        print_info "Archivo .env ya existe"
    fi
    
    echo
    print_step "🛡️  CONFIGURANDO SEGURIDAD"
    
    # Generar certificados SSL para desarrollo
    if [[ ! -f certs/server.crt ]]; then
        print_info "Generando certificados SSL para desarrollo..."
        
        if command_exists openssl; then
            openssl req -x509 -newkey rsa:4096 -keyout certs/server.key -out certs/server.crt -days 365 -nodes -subj "/C=US/ST=State/L=City/O=KODEBAEN/CN=localhost"
            chmod 600 certs/server.key certs/server.crt
            print_success "Certificados SSL generados"
        else
            print_warning "OpenSSL no encontrado - creando certificados de ejemplo"
            # Crear certificados de ejemplo (solo para desarrollo)
            cat > certs/server.crt << 'EOF'
-----BEGIN CERTIFICATE-----
MIIDXTCCAkWgAwIBAgIJAKL0UG+jQ0HZMA0GCSqGSIb3DQEBCwUAMEUxCzAJBgNV
BAYTAkFVMRMwEQYDVQQIDApTb21lLVN0YXRlMSEwHwYDVQQKDBhJbnRlcm5ldCBX
aWRnaXRzIFB0eSBMdGQwHhcNMjYwMjE5MDAwMDAwWhcNMjcwMjE5MDAwMDAwWjBF
MQswCQYDVQQGEwJBVTETMBEGA1UECAwKU29tZS1TdGF0ZTEhMB8GA1UECgwYSW50
ZXJuZXQgV2lkZ2l0cyBQdHkgTHRkMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIB
-----END CERTIFICATE-----
EOF
            
            cat > certs/server.key << 'EOF'
-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC7VJTUt9Us8cKB
wjgntfanyuIombVnutjYpTHHiY/yzaFj5C5hI2RlXqyiXXXXXXXXXXXXXXXXXXXX
-----END PRIVATE KEY-----
EOF
            chmod 600 certs/server.key certs/server.crt
        fi
    else
        print_info "Certificados SSL ya existen"
    fi
    
    echo
    print_step "🗄️  CONFIGURANDO BASE DE DATOS"
    
    # Verificar e instalar MongoDB
    if command_exists mongod; then
        print_success "MongoDB encontrado"
        
        # Verificar si MongoDB está ejecutándose
        if pgrep mongod > /dev/null; then
            print_success "MongoDB está ejecutándose"
        else
            print_info "Iniciando MongoDB..."
            if [[ "$distro" == "macos" ]]; then
                brew services start mongodb/brew/mongodb-community 2>/dev/null || true
            else
                sudo systemctl start mongod 2>/dev/null || true
            fi
        fi
    else
        print_warning "MongoDB no encontrado"
        read -p "¿Deseas instalar MongoDB? (S/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Nn]$ ]]; then
            install_mongodb
        else
            print_info "El sistema funcionará con almacenamiento local"
        fi
    fi
    
    # Verificar e instalar Redis
    if command_exists redis-server || command_exists redis-cli; then
        print_success "Redis encontrado"
        
        # Verificar si Redis está ejecutándose
        if pgrep redis > /dev/null; then
            print_success "Redis está ejecutándose"
        else
            print_info "Iniciando Redis..."
            if [[ "$distro" == "macos" ]]; then
                brew services start redis 2>/dev/null || true
            else
                sudo systemctl start redis 2>/dev/null || sudo systemctl start redis-server 2>/dev/null || true
            fi
        fi
    else
        print_warning "Redis no encontrado"
        read -p "¿Deseas instalar Redis? (S/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Nn]$ ]]; then
            install_redis
        else
            print_info "Las funciones de caché estarán limitadas"
        fi
    fi
    
    echo
    print_step "🔌 CONFIGURANDO OFFICE ADD-INS"
    
    # Verificar manifiestos de Office Add-ins
    if [[ -f "addins/word/manifest.xml" ]]; then
        print_success "Manifest de Word encontrado"
    fi
    
    if [[ -f "addins/excel/manifest.xml" ]]; then
        print_success "Manifest de Excel encontrado"
    fi
    
    if [[ -f "addins/powerpoint/manifest.xml" ]]; then
        print_success "Manifest de PowerPoint encontrado"
    fi
    
    if [[ -f "addins/outlook/manifest.xml" ]]; then
        print_success "Manifest de Outlook encontrado"
    fi
    
    print_info "Para instalar los add-ins de Office:"
    print_info "1. Abre cualquier aplicación de Office"
    print_info "2. Ve a Insertar > Obtener complementos"
    print_info "3. Selecciona 'Cargar mi complemento' > 'Examinar'"
    print_info "4. Navega a la carpeta addins/ y selecciona el manifest.xml correspondiente"
    
    echo
    print_step "🧪 EJECUTANDO PRUEBAS DEL SISTEMA"
    
    print_info "Verificando configuración..."
    if node -e "console.log('Node.js funcionando correctamente')"; then
        print_success "Node.js funcionando correctamente"
    else
        print_error "Error en Node.js"
        exit 1
    fi
    
    print_info "Verificando módulos..."
    if node -e "try { require('./app.js'); console.log('Aplicación carga correctamente'); } catch(e) { console.log('Error:', e.message); process.exit(1); }"; then
        print_success "Aplicación carga correctamente"
    else
        print_error "Error cargando la aplicación"
        exit 1
    fi
    
    # Verificar puertos disponibles
    print_info "Verificando puertos..."
    if lsof -i :8080 > /dev/null 2>&1; then
        print_warning "Puerto 8080 está en uso"
    else
        print_success "Puerto 8080 disponible"
    fi
    
    if lsof -i :8081 > /dev/null 2>&1; then
        print_warning "Puerto 8081 está en uso"
    else
        print_success "Puerto 8081 disponible"
    fi
    
    echo
    print_step "🚀 CREANDO SCRIPTS DE INICIO"
    
    # Crear script de inicio
    cat > start-kodebaen.sh << 'EOF'
#!/bin/bash
echo "🚀 Iniciando KODEBAEN Office IDE v2.0.0..."
cd "$(dirname "$0")"

# Verificar que Node.js esté disponible
if ! command -v node >/dev/null 2>&1; then
    echo "❌ Error: Node.js no encontrado"
    exit 1
fi

# Verificar que npm esté disponible
if ! command -v npm >/dev/null 2>&1; then
    echo "❌ Error: npm no encontrado"
    exit 1
fi

# Iniciar la aplicación
echo "📡 Iniciando servidor en puerto 8080..."
echo "🌐 Dashboard: http://localhost:8080"
echo "📡 WebSocket: ws://localhost:8081"
echo ""
echo "Presiona Ctrl+C para detener el servidor"
echo ""

npm start
EOF
    
    chmod +x start-kodebaen.sh
    print_success "Script de inicio creado: start-kodebaen.sh"
    
    # Crear script de detención
    cat > stop-kodebaen.sh << 'EOF'
#!/bin/bash
echo "🛑 Deteniendo KODEBAEN Office IDE..."

# Buscar y terminar procesos de Node.js relacionados con KODEBAEN
pkill -f "node.*app.js" 2>/dev/null || true
pkill -f "npm.*start" 2>/dev/null || true

echo "✅ KODEBAEN Office IDE detenido"
EOF
    
    chmod +x stop-kodebaen.sh
    print_success "Script de detención creado: stop-kodebaen.sh"
    
    # Crear script de estado
    cat > status-kodebaen.sh << 'EOF'
#!/bin/bash
echo "📊 Estado de KODEBAEN Office IDE"
echo "================================"

# Verificar si el proceso está ejecutándose
if pgrep -f "node.*app.js" > /dev/null; then
    echo "✅ Estado: EJECUTÁNDOSE"
    echo "🔗 Dashboard: http://localhost:8080"
    echo "📡 WebSocket: ws://localhost:8081"
    
    # Mostrar información del proceso
    echo ""
    echo "📈 Información del proceso:"
    ps aux | grep "node.*app.js" | grep -v grep
    
    # Verificar conectividad
    if command -v curl >/dev/null 2>&1; then
        echo ""
        echo "🌐 Verificando conectividad..."
        if curl -s http://localhost:8080/api/health > /dev/null; then
            echo "✅ API respondiendo correctamente"
        else
            echo "⚠️  API no responde"
        fi
    fi
else
    echo "❌ Estado: DETENIDO"
    echo "💡 Para iniciar: ./start-kodebaen.sh"
fi

echo ""
echo "📁 Archivos de log: ./logs/"
echo "⚙️  Configuración: ./config/"
EOF
    
    chmod +x status-kodebaen.sh
    print_success "Script de estado creado: status-kodebaen.sh"
    
    echo
    print_header
    echo -e "${GREEN}🎉 ¡INSTALACIÓN COMPLETADA EXITOSAMENTE!${NC}"
    print_header
    echo
    print_info "KODEBAEN Office IDE v2.0.0 está listo para revolucionar tu productividad"
    echo
    echo -e "${CYAN}📍 ACCESOS:${NC}"
    echo -e "   • Dashboard Principal: ${YELLOW}http://localhost:8080${NC}"
    echo -e "   • API Endpoint:       ${YELLOW}http://localhost:8080/api${NC}"
    echo -e "   • WebSocket:          ${YELLOW}ws://localhost:8081${NC}"
    echo -e "   • Documentación:      ${YELLOW}http://localhost:8080/docs${NC}"
    echo
    echo -e "${CYAN}🔧 CONFIGURACIÓN:${NC}"
    echo -e "   • Puerto HTTP:        8080"
    echo -e "   • Puerto WebSocket:   8081"
    echo -e "   • Directorio de logs: $(pwd)/logs"
    echo -e "   • Directorio de datos: $(pwd)/data"
    echo -e "   • Configuración:      $(pwd)/.env"
    echo
    echo -e "${CYAN}🎮 COMANDOS DISPONIBLES:${NC}"
    echo -e "   • Iniciar:    ${GREEN}./start-kodebaen.sh${NC}"
    echo -e "   • Detener:    ${RED}./stop-kodebaen.sh${NC}"
    echo -e "   • Estado:     ${BLUE}./status-kodebaen.sh${NC}"
    echo -e "   • Manual:     ${YELLOW}npm start${NC}"
    echo
    echo -e "${CYAN}📚 PRÓXIMOS PASOS:${NC}"
    echo -e "   1. Ejecuta: ${GREEN}./start-kodebaen.sh${NC}"
    echo -e "   2. Abre ${YELLOW}http://localhost:8080${NC} en tu navegador"
    echo -e "   3. Instala los Office Add-ins desde el dashboard"
    echo -e "   4. Explora los 47+ templates empresariales"
    echo -e "   5. Configura tu primer proyecto con el Agente KODEBAEN"
    echo
    echo -e "${CYAN}🆘 SOPORTE:${NC}"
    echo -e "   • Documentación: ${YELLOW}http://localhost:8080/docs${NC}"
    echo -e "   • Email: ${YELLOW}support@kodebaen.com${NC}"
    echo -e "   • Chat en vivo: Disponible en el dashboard"
    echo
    print_header
    
    # Preguntar si desea iniciar ahora
    echo
    read -p "¿Deseas iniciar KODEBAEN Office IDE ahora? (S/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Nn]$ ]]; then
        echo
        print_info "🚀 Iniciando KODEBAEN Office IDE..."
        
        # Iniciar en background
        ./start-kodebaen.sh &
        KODEBAEN_PID=$!
        
        # Esperar un poco para que inicie
        sleep 5
        
        # Verificar si está ejecutándose
        if kill -0 $KODEBAEN_PID 2>/dev/null; then
            print_success "KODEBAEN Office IDE iniciado correctamente (PID: $KODEBAEN_PID)"
            print_info "Dashboard disponible en: http://localhost:8080"
            
            # Intentar abrir el navegador
            if command_exists xdg-open; then
                xdg-open http://localhost:8080 2>/dev/null &
            elif command_exists open; then
                open http://localhost:8080 2>/dev/null &
            else
                print_info "Abre manualmente: http://localhost:8080"
            fi
        else
            print_error "Error iniciando KODEBAEN Office IDE"
            print_info "Revisa los logs en: ./logs/"
        fi
    else
        echo
        print_info "📝 Para iniciar KODEBAEN más tarde:"
        print_info "   • Ejecuta: ./start-kodebaen.sh"
        print_info "   • O ejecuta: npm start"
    fi
    
    echo
    print_header
    echo -e "${PURPLE}🎊 ¡BIENVENIDO A LA REVOLUCIÓN DE LA PRODUCTIVIDAD EMPRESARIAL!${NC}"
    print_header
    echo
}

# Ejecutar función principal
main "$@"