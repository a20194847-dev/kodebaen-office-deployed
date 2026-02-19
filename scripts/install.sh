#!/bin/bash

# ===============================================
# KODEBAEN OFFICE IDE - SCRIPT DE INSTALACIÓN
# Desarrollado por: KODEBAEN Team
# ===============================================

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Variables
PROJECT_NAME="KODEBAEN Office IDE"
VERSION="2.0.0"
REQUIRED_DOCKER_VERSION="20.10.0"
REQUIRED_COMPOSE_VERSION="1.29.0"

# Funciones de utilidad
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_step() {
    echo -e "${PURPLE}[STEP]${NC} $1"
}

# Banner animado
show_banner() {
    clear
    echo -e "${CYAN}"
    echo "██╗  ██╗ ██████╗ ██████╗ ███████╗██████╗  █████╗ ███████╗███╗   ██╗"
    echo "██║ ██╔╝██╔═══██╗██╔══██╗██╔════╝██╔══██╗██╔══██╗██╔════╝████╗  ██║"
    echo "█████╔╝ ██║   ██║██║  ██║█████╗  ██████╔╝███████║█████╗  ██╔██╗ ██║"
    echo "██╔═██╗ ██║   ██║██║  ██║██╔══╝  ██╔══██╗██╔══██║██╔══╝  ██║╚██╗██║"
    echo "██║  ██╗╚██████╔╝██████╔╝███████╗██████╔╝██║  ██║███████╗██║ ╚████║"
    echo "╚═╝  ╚═╝ ╚═════╝ ╚═════╝ ╚══════╝╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═══╝"
    echo ""
    echo "                    OFFICE IDE v$VERSION"
    echo "              Instalador Automático Inteligente"
    echo "              Desarrollado por: KODEBAEN Team"
    echo ""
    echo "🚀 Transformando la manera de trabajar con Office"
    echo "🤖 Agente IA especializado en soluciones empresariales"
    echo "⚡ Automatización avanzada y análisis predictivo"
    echo -e "${NC}"
    echo "=================================================================="
    sleep 2
}

# Detectar sistema operativo
detect_os() {
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        if [ -f /etc/debian_version ]; then
            OS="debian"
            log_info "Sistema detectado: Debian/Ubuntu"
        elif [ -f /etc/redhat-release ]; then
            OS="redhat"
            log_info "Sistema detectado: Red Hat/CentOS/Fedora"
        elif [ -f /etc/arch-release ]; then
            OS="arch"
            log_info "Sistema detectado: Arch Linux"
        else
            OS="linux"
            log_info "Sistema detectado: Linux genérico"
        fi
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        OS="macos"
        log_info "Sistema detectado: macOS"
    elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
        OS="windows"
        log_info "Sistema detectado: Windows"
    else
        OS="unknown"
        log_warning "Sistema operativo no reconocido: $OSTYPE"
    fi
}

# Verificar si el usuario es root (solo para Linux)
check_root() {
    if [[ "$OS" == "linux" ]] || [[ "$OS" == "debian" ]] || [[ "$OS" == "redhat" ]] || [[ "$OS" == "arch" ]]; then
        if [[ $EUID -eq 0 ]]; then
            log_warning "Ejecutándose como root. Se recomienda usar un usuario normal."
            read -p "¿Continuar como root? (y/N): " -n 1 -r
            echo
            if [[ ! $REPLY =~ ^[Yy]$ ]]; then
                log_info "Saliendo. Ejecuta como usuario normal para mayor seguridad."
                exit 1
            fi
        fi
    fi
}

# Verificar conectividad a internet
check_internet() {
    log_step "Verificando conectividad a internet..."
    
    if ping -c 1 google.com &> /dev/null || ping -c 1 8.8.8.8 &> /dev/null; then
        log_success "Conectividad a internet verificada"
    else
        log_error "No hay conectividad a internet. Se requiere para descargar dependencias."
        exit 1
    fi
}

# Instalar Docker
install_docker() {
    log_step "Verificando Docker..."
    
    if command -v docker &> /dev/null; then
        DOCKER_VERSION=$(docker --version | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -1)
        log_info "Docker ya está instalado (versión: $DOCKER_VERSION)"
        
        # Verificar versión mínima
        if [ "$(printf '%s\n' "$REQUIRED_DOCKER_VERSION" "$DOCKER_VERSION" | sort -V | head -n1)" = "$REQUIRED_DOCKER_VERSION" ]; then
            log_success "Versión de Docker es compatible"
        else
            log_warning "Versión de Docker es antigua. Se recomienda actualizar."
        fi
    else
        log_info "Instalando Docker..."
        
        case $OS in
            "debian")
                # Actualizar repositorios
                sudo apt-get update
                
                # Instalar dependencias
                sudo apt-get install -y \
                    apt-transport-https \
                    ca-certificates \
                    curl \
                    gnupg \
                    lsb-release
                
                # Agregar clave GPG oficial de Docker
                curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
                
                # Agregar repositorio
                echo \
                  "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu \
                  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
                
                # Instalar Docker
                sudo apt-get update
                sudo apt-get install -y docker-ce docker-ce-cli containerd.io
                ;;
                
            "redhat")
                # Instalar yum-utils
                sudo yum install -y yum-utils
                
                # Agregar repositorio
                sudo yum-config-manager \
                    --add-repo \
                    https://download.docker.com/linux/centos/docker-ce.repo
                
                # Instalar Docker
                sudo yum install -y docker-ce docker-ce-cli containerd.io
                
                # Iniciar Docker
                sudo systemctl start docker
                sudo systemctl enable docker
                ;;
                
            "arch")
                sudo pacman -S docker
                sudo systemctl start docker
                sudo systemctl enable docker
                ;;
                
            "macos")
                log_info "Para macOS, descarga Docker Desktop desde: https://www.docker.com/products/docker-desktop"
                log_warning "Instala Docker Desktop y vuelve a ejecutar este script"
                exit 1
                ;;
                
            "windows")
                log_info "Para Windows, descarga Docker Desktop desde: https://www.docker.com/products/docker-desktop"
                log_warning "Instala Docker Desktop y vuelve a ejecutar este script"
                exit 1
                ;;
                
            *)
                log_error "Instalación automática de Docker no soportada para este sistema"
                log_info "Por favor, instala Docker manualmente desde: https://docs.docker.com/get-docker/"
                exit 1
                ;;
        esac
        
        # Agregar usuario al grupo docker (solo Linux)
        if [[ "$OS" != "macos" ]] && [[ "$OS" != "windows" ]]; then
            sudo usermod -aG docker $USER
            log_success "Docker instalado exitosamente"
            log_warning "Necesitas cerrar sesión y volver a iniciar para usar Docker sin sudo"
        fi
    fi
}

# Instalar Docker Compose
install_docker_compose() {
    log_step "Verificando Docker Compose..."
    
    if command -v docker-compose &> /dev/null; then
        COMPOSE_VERSION=$(docker-compose --version | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -1)
        log_info "Docker Compose ya está instalado (versión: $COMPOSE_VERSION)"
        
        # Verificar versión mínima
        if [ "$(printf '%s\n' "$REQUIRED_COMPOSE_VERSION" "$COMPOSE_VERSION" | sort -V | head -n1)" = "$REQUIRED_COMPOSE_VERSION" ]; then
            log_success "Versión de Docker Compose es compatible"
        else
            log_warning "Versión de Docker Compose es antigua. Se recomienda actualizar."
        fi
    else
        log_info "Instalando Docker Compose..."
        
        case $OS in
            "debian"|"redhat"|"arch"|"linux")
                # Descargar Docker Compose
                COMPOSE_VERSION_LATEST=$(curl -s https://api.github.com/repos/docker/compose/releases/latest | grep -oP '"tag_name": "\K(.*)(?=")')
                sudo curl -L "https://github.com/docker/compose/releases/download/${COMPOSE_VERSION_LATEST}/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
                
                # Hacer ejecutable
                sudo chmod +x /usr/local/bin/docker-compose
                
                # Crear enlace simbólico
                sudo ln -sf /usr/local/bin/docker-compose /usr/bin/docker-compose
                
                log_success "Docker Compose instalado exitosamente"
                ;;
                
            "macos")
                log_info "Docker Compose viene incluido con Docker Desktop para macOS"
                ;;
                
            "windows")
                log_info "Docker Compose viene incluido con Docker Desktop para Windows"
                ;;
                
            *)
                log_error "Instalación automática de Docker Compose no soportada"
                exit 1
                ;;
        esac
    fi
}

# Instalar Node.js (opcional)
install_nodejs() {
    log_step "Verificando Node.js..."
    
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        log_info "Node.js ya está instalado (versión: $NODE_VERSION)"
    else
        read -p "¿Instalar Node.js para desarrollo local? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            log_info "Instalando Node.js..."
            
            case $OS in
                "debian")
                    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
                    sudo apt-get install -y nodejs
                    ;;
                    
                "redhat")
                    curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
                    sudo yum install -y nodejs npm
                    ;;
                    
                "arch")
                    sudo pacman -S nodejs npm
                    ;;
                    
                "macos")
                    if command -v brew &> /dev/null; then
                        brew install node
                    else
                        log_info "Instala Homebrew primero o descarga Node.js desde: https://nodejs.org/"
                    fi
                    ;;
                    
                *)
                    log_info "Descarga Node.js desde: https://nodejs.org/"
                    ;;
            esac
            
            log_success "Node.js instalado exitosamente"
        else
            log_info "Saltando instalación de Node.js"
        fi
    fi
}

# Instalar Git
install_git() {
    log_step "Verificando Git..."
    
    if command -v git &> /dev/null; then
        GIT_VERSION=$(git --version)
        log_info "Git ya está instalado ($GIT_VERSION)"
    else
        log_info "Instalando Git..."
        
        case $OS in
            "debian")
                sudo apt-get update
                sudo apt-get install -y git
                ;;
                
            "redhat")
                sudo yum install -y git
                ;;
                
            "arch")
                sudo pacman -S git
                ;;
                
            "macos")
                if command -v brew &> /dev/null; then
                    brew install git
                else
                    log_info "Git debería estar disponible con Xcode Command Line Tools"
                    xcode-select --install
                fi
                ;;
                
            *)
                log_error "Instalación automática de Git no soportada"
                log_info "Por favor, instala Git manualmente"
                ;;
        esac
        
        log_success "Git instalado exitosamente"
    fi
}

# Configurar firewall (solo Linux)
configure_firewall() {
    if [[ "$OS" == "linux" ]] || [[ "$OS" == "debian" ]] || [[ "$OS" == "redhat" ]]; then
        log_step "Configurando firewall..."
        
        # Verificar si ufw está disponible
        if command -v ufw &> /dev/null; then
            log_info "Configurando UFW..."
            
            # Permitir puertos necesarios
            sudo ufw allow 3000/tcp comment "KODEBAEN Frontend"
            sudo ufw allow 5000/tcp comment "KODEBAEN Backend"
            sudo ufw allow 5001/tcp comment "KODEBAEN Agent"
            
            log_success "Firewall configurado"
        elif command -v firewall-cmd &> /dev/null; then
            log_info "Configurando firewalld..."
            
            # Permitir puertos necesarios
            sudo firewall-cmd --permanent --add-port=3000/tcp
            sudo firewall-cmd --permanent --add-port=5000/tcp
            sudo firewall-cmd --permanent --add-port=5001/tcp
            sudo firewall-cmd --reload
            
            log_success "Firewall configurado"
        else
            log_warning "No se encontró firewall configurado"
        fi
    fi
}

# Crear directorios necesarios
create_directories() {
    log_step "Creando estructura de directorios..."
    
    # Directorios principales
    mkdir -p logs
    mkdir -p uploads
    mkdir -p temp
    mkdir -p backups
    mkdir -p data/{mongodb,redis,postgres}
    mkdir -p config
    
    # Permisos
    chmod 755 logs uploads temp backups
    chmod 700 data
    
    log_success "Directorios creados exitosamente"
}

# Configurar variables de entorno
setup_environment() {
    log_step "Configurando variables de entorno..."
    
    if [ ! -f ".env" ]; then
        if [ -f "backend/.env.example" ]; then
            cp backend/.env.example .env
            log_success "Archivo .env creado desde plantilla"
            
            # Generar secretos aleatorios
            JWT_SECRET=$(openssl rand -hex 32 2>/dev/null || head -c 32 /dev/urandom | base64)
            SESSION_SECRET=$(openssl rand -hex 32 2>/dev/null || head -c 32 /dev/urandom | base64)
            
            # Reemplazar valores por defecto
            sed -i "s/your-super-secret-jwt-key-here/$JWT_SECRET/g" .env
            sed -i "s/your-session-secret-here/$SESSION_SECRET/g" .env
            
            log_info "Secretos generados automáticamente"
        else
            log_warning "Archivo .env.example no encontrado"
        fi
    else
        log_info "Archivo .env ya existe"
    fi
}

# Verificar puertos disponibles
check_ports() {
    log_step "Verificando puertos disponibles..."
    
    PORTS=(3000 5000 5001 27017 6379 5432)
    
    for port in "${PORTS[@]}"; do
        if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
            log_warning "Puerto $port está en uso"
        else
            log_info "Puerto $port disponible"
        fi
    done
}

# Hacer scripts ejecutables
make_scripts_executable() {
    log_step "Configurando permisos de scripts..."
    
    if [ -f "scripts/deploy.sh" ]; then
        chmod +x scripts/deploy.sh
        log_success "deploy.sh configurado como ejecutable"
    fi
    
    if [ -f "scripts/install.sh" ]; then
        chmod +x scripts/install.sh
        log_success "install.sh configurado como ejecutable"
    fi
}

# Mostrar resumen de instalación
show_installation_summary() {
    echo -e "${GREEN}"
    echo "=================================================================="
    echo "           🎉 INSTALACIÓN COMPLETADA EXITOSAMENTE 🎉"
    echo "=================================================================="
    echo ""
    echo "📋 RESUMEN DE INSTALACIÓN:"
    echo "   ✅ Docker: $(docker --version 2>/dev/null || echo 'No instalado')"
    echo "   ✅ Docker Compose: $(docker-compose --version 2>/dev/null || echo 'No instalado')"
    echo "   ✅ Node.js: $(node --version 2>/dev/null || echo 'No instalado')"
    echo "   ✅ Git: $(git --version 2>/dev/null || echo 'No instalado')"
    echo ""
    echo "🚀 PRÓXIMOS PASOS:"
    echo "   1. Configura las variables en el archivo .env"
    echo "   2. Ejecuta: ./scripts/deploy.sh"
    echo "   3. Accede a: http://localhost:3000"
    echo ""
    echo "📚 COMANDOS ÚTILES:"
    echo "   ./scripts/deploy.sh          - Desplegar sistema"
    echo "   ./scripts/deploy.sh dev      - Modo desarrollo"
    echo "   ./scripts/deploy.sh logs     - Ver logs"
    echo "   ./scripts/deploy.sh status   - Estado del sistema"
    echo "   ./scripts/deploy.sh help     - Ayuda completa"
    echo ""
    echo "🔧 CONFIGURACIÓN:"
    echo "   Archivo de configuración: .env"
    echo "   Logs del sistema: logs/"
    echo "   Backups: backups/"
    echo ""
    echo "📞 SOPORTE:"
    echo "   Email: support@kodebaen.com"
    echo "   Documentación: docs/README.md"
    echo "=================================================================="
    echo -e "${NC}"
}

# Función principal
main() {
    show_banner
    
    log_info "Iniciando instalación de $PROJECT_NAME v$VERSION"
    
    # Verificaciones iniciales
    detect_os
    check_root
    check_internet
    
    # Instalaciones
    install_git
    install_docker
    install_docker_compose
    install_nodejs
    
    # Configuración
    configure_firewall
    create_directories
    setup_environment
    check_ports
    make_scripts_executable
    
    # Finalización
    show_installation_summary
    
    # Preguntar si desea ejecutar el deployment
    echo ""
    read -p "¿Deseas ejecutar el deployment ahora? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        log_info "Ejecutando deployment..."
        ./scripts/deploy.sh
    else
        log_info "Instalación completada. Ejecuta './scripts/deploy.sh' cuando estés listo."
    fi
}

# Manejo de señales
trap 'log_error "Instalación interrumpida"; exit 1' INT TERM

# Ejecutar función principal
main "$@"