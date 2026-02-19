#!/bin/bash

# ===============================================
# KODEBAEN OFFICE IDE - SCRIPT DE DEPLOYMENT
# Desarrollado por: KODEBAEN Team
# ===============================================

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Variables
PROJECT_NAME="KODEBAEN Office IDE"
VERSION="2.0.0"
DOCKER_COMPOSE_FILE="docker-compose.yml"
ENV_FILE=".env"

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

# Banner
show_banner() {
    echo -e "${BLUE}"
    echo "=================================================="
    echo "  $PROJECT_NAME v$VERSION"
    echo "  Deployment Script"
    echo "  Desarrollado por: KODEBAEN Team"
    echo "=================================================="
    echo -e "${NC}"
}

# Verificar prerrequisitos
check_prerequisites() {
    log_info "Verificando prerrequisitos..."
    
    # Verificar Docker
    if ! command -v docker &> /dev/null; then
        log_error "Docker no está instalado"
        exit 1
    fi
    
    # Verificar Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose no está instalado"
        exit 1
    fi
    
    # Verificar Node.js
    if ! command -v node &> /dev/null; then
        log_warning "Node.js no está instalado (opcional para desarrollo)"
    fi
    
    # Verificar npm
    if ! command -v npm &> /dev/null; then
        log_warning "npm no está instalado (opcional para desarrollo)"
    fi
    
    log_success "Prerrequisitos verificados"
}

# Crear archivo .env si no existe
create_env_file() {
    if [ ! -f "$ENV_FILE" ]; then
        log_info "Creando archivo .env desde .env.example..."
        if [ -f "backend/.env.example" ]; then
            cp backend/.env.example .env
            log_success "Archivo .env creado"
            log_warning "Por favor, configura las variables de entorno en .env antes de continuar"
        else
            log_error "Archivo .env.example no encontrado"
            exit 1
        fi
    else
        log_info "Archivo .env ya existe"
    fi
}

# Construir imágenes Docker
build_images() {
    log_info "Construyendo imágenes Docker..."
    
    docker-compose build --no-cache
    
    log_success "Imágenes construidas exitosamente"
}

# Iniciar servicios
start_services() {
    log_info "Iniciando servicios..."
    
    # Crear directorios necesarios
    mkdir -p logs
    mkdir -p uploads
    mkdir -p temp
    mkdir -p data/mongodb
    mkdir -p data/redis
    mkdir -p data/postgres
    
    # Iniciar servicios en background
    docker-compose up -d
    
    log_success "Servicios iniciados"
}

# Verificar estado de servicios
check_services() {
    log_info "Verificando estado de servicios..."
    
    sleep 10 # Esperar a que los servicios se inicien
    
    # Verificar servicios principales
    services=("kodebaen-frontend" "kodebaen-backend" "mongodb" "redis" "postgres")
    
    for service in "${services[@]}"; do
        if docker-compose ps | grep -q "$service.*Up"; then
            log_success "$service está ejecutándose"
        else
            log_error "$service no está ejecutándose"
            docker-compose logs "$service"
        fi
    done
}

# Mostrar información de acceso
show_access_info() {
    echo -e "${GREEN}"
    echo "=================================================="
    echo "  $PROJECT_NAME - INFORMACIÓN DE ACCESO"
    echo "=================================================="
    echo "Frontend:     http://localhost:3000"
    echo "Backend API:  http://localhost:5000"
    echo "Agent API:    http://localhost:5001"
    echo ""
    echo "Servicios de Base de Datos:"
    echo "MongoDB:      localhost:27017"
    echo "Redis:        localhost:6379"
    echo "PostgreSQL:   localhost:5432"
    echo ""
    echo "Monitoreo:"
    echo "Grafana:      http://localhost:3001"
    echo "Kibana:       http://localhost:5601"
    echo ""
    echo "Comandos útiles:"
    echo "Ver logs:     docker-compose logs -f [servicio]"
    echo "Parar:        docker-compose down"
    echo "Reiniciar:    docker-compose restart [servicio]"
    echo "=================================================="
    echo -e "${NC}"
}

# Función de limpieza
cleanup() {
    log_info "Limpiando recursos..."
    
    # Parar servicios
    docker-compose down
    
    # Limpiar imágenes no utilizadas
    docker image prune -f
    
    # Limpiar volúmenes no utilizados
    docker volume prune -f
    
    log_success "Limpieza completada"
}

# Función de backup
backup() {
    log_info "Creando backup..."
    
    BACKUP_DIR="backups/$(date +%Y%m%d_%H%M%S)"
    mkdir -p "$BACKUP_DIR"
    
    # Backup de base de datos MongoDB
    docker-compose exec -T mongodb mongodump --out /tmp/backup
    docker cp $(docker-compose ps -q mongodb):/tmp/backup "$BACKUP_DIR/mongodb"
    
    # Backup de archivos de configuración
    cp -r backend/config "$BACKUP_DIR/"
    cp .env "$BACKUP_DIR/"
    
    # Backup de uploads
    if [ -d "uploads" ]; then
        cp -r uploads "$BACKUP_DIR/"
    fi
    
    # Crear archivo tar
    tar -czf "$BACKUP_DIR.tar.gz" -C backups "$(basename $BACKUP_DIR)"
    rm -rf "$BACKUP_DIR"
    
    log_success "Backup creado: $BACKUP_DIR.tar.gz"
}

# Función de restauración
restore() {
    if [ -z "$1" ]; then
        log_error "Especifica el archivo de backup: ./deploy.sh restore backup.tar.gz"
        exit 1
    fi
    
    BACKUP_FILE="$1"
    
    if [ ! -f "$BACKUP_FILE" ]; then
        log_error "Archivo de backup no encontrado: $BACKUP_FILE"
        exit 1
    fi
    
    log_info "Restaurando desde backup: $BACKUP_FILE"
    
    # Extraer backup
    TEMP_DIR="temp_restore_$(date +%s)"
    mkdir -p "$TEMP_DIR"
    tar -xzf "$BACKUP_FILE" -C "$TEMP_DIR"
    
    # Restaurar MongoDB
    if [ -d "$TEMP_DIR/*/mongodb" ]; then
        docker cp "$TEMP_DIR/*/mongodb" $(docker-compose ps -q mongodb):/tmp/restore
        docker-compose exec -T mongodb mongorestore /tmp/restore
    fi
    
    # Restaurar archivos
    if [ -d "$TEMP_DIR/*/uploads" ]; then
        cp -r "$TEMP_DIR/*/uploads" .
    fi
    
    # Limpiar
    rm -rf "$TEMP_DIR"
    
    log_success "Restauración completada"
}

# Función de actualización
update() {
    log_info "Actualizando sistema..."
    
    # Crear backup antes de actualizar
    backup
    
    # Parar servicios
    docker-compose down
    
    # Actualizar código (si está en git)
    if [ -d ".git" ]; then
        git pull origin main
    fi
    
    # Reconstruir imágenes
    build_images
    
    # Iniciar servicios
    start_services
    
    log_success "Actualización completada"
}

# Función de desarrollo
dev() {
    log_info "Iniciando modo desarrollo..."
    
    # Verificar si Node.js está instalado
    if ! command -v node &> /dev/null; then
        log_error "Node.js es requerido para el modo desarrollo"
        exit 1
    fi
    
    # Instalar dependencias del backend
    if [ -d "backend" ]; then
        log_info "Instalando dependencias del backend..."
        cd backend && npm install && cd ..
    fi
    
    # Instalar dependencias del frontend
    if [ -d "frontend" ]; then
        log_info "Instalando dependencias del frontend..."
        cd frontend && npm install && cd ..
    fi
    
    # Iniciar solo las bases de datos con Docker
    docker-compose up -d mongodb redis postgres
    
    log_info "Bases de datos iniciadas. Ahora puedes ejecutar:"
    log_info "Backend: cd backend && npm run dev"
    log_info "Frontend: cd frontend && npm start"
}

# Función de testing
test() {
    log_info "Ejecutando tests..."
    
    # Tests del backend
    if [ -d "backend" ]; then
        log_info "Ejecutando tests del backend..."
        cd backend && npm test && cd ..
    fi
    
    # Tests del frontend
    if [ -d "frontend" ]; then
        log_info "Ejecutando tests del frontend..."
        cd frontend && npm test && cd ..
    fi
    
    log_success "Tests completados"
}

# Función de logs
logs() {
    if [ -z "$1" ]; then
        docker-compose logs -f
    else
        docker-compose logs -f "$1"
    fi
}

# Función de status
status() {
    log_info "Estado de servicios:"
    docker-compose ps
    
    echo ""
    log_info "Uso de recursos:"
    docker stats --no-stream
}

# Función principal
main() {
    show_banner
    
    case "${1:-deploy}" in
        "deploy")
            check_prerequisites
            create_env_file
            build_images
            start_services
            check_services
            show_access_info
            ;;
        "start")
            start_services
            check_services
            show_access_info
            ;;
        "stop")
            log_info "Parando servicios..."
            docker-compose down
            log_success "Servicios parados"
            ;;
        "restart")
            log_info "Reiniciando servicios..."
            docker-compose restart
            log_success "Servicios reiniciados"
            ;;
        "cleanup")
            cleanup
            ;;
        "backup")
            backup
            ;;
        "restore")
            restore "$2"
            ;;
        "update")
            update
            ;;
        "dev")
            dev
            ;;
        "test")
            test
            ;;
        "logs")
            logs "$2"
            ;;
        "status")
            status
            ;;
        "help"|"-h"|"--help")
            echo "Uso: $0 [comando] [opciones]"
            echo ""
            echo "Comandos disponibles:"
            echo "  deploy    - Desplegar sistema completo (por defecto)"
            echo "  start     - Iniciar servicios"
            echo "  stop      - Parar servicios"
            echo "  restart   - Reiniciar servicios"
            echo "  cleanup   - Limpiar recursos Docker"
            echo "  backup    - Crear backup del sistema"
            echo "  restore   - Restaurar desde backup"
            echo "  update    - Actualizar sistema"
            echo "  dev       - Modo desarrollo"
            echo "  test      - Ejecutar tests"
            echo "  logs      - Ver logs [servicio]"
            echo "  status    - Ver estado de servicios"
            echo "  help      - Mostrar esta ayuda"
            ;;
        *)
            log_error "Comando no reconocido: $1"
            log_info "Usa '$0 help' para ver comandos disponibles"
            exit 1
            ;;
    esac
}

# Ejecutar función principal
main "$@"