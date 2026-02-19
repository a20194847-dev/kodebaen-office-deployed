/**
 * KODEBAEN OFFICE IDE - JavaScript Principal
 * Desarrollado por: KODEBAEN Team
 * 
 * Controlador principal de la aplicación
 */

class KodebaenApp {
    constructor() {
        this.version = '2.0.0';
        this.isInitialized = false;
        this.modules = new Map();
        this.eventBus = new EventTarget();
        
        console.log(`🚀 KODEBAEN Office IDE v${this.version} inicializando...`);
    }

    /**
     * INICIALIZAR APLICACIÓN
     */
    async initialize() {
        try {
            console.log('🔧 Inicializando módulos principales...');
            
            // Inicializar módulos core
            await this.initializeModules();
            
            // Configurar eventos globales
            this.setupGlobalEvents();
            
            // Cargar configuración del usuario
            await this.loadUserConfiguration();
            
            // Inicializar interfaz
            this.initializeUI();
            
            this.isInitialized = true;
            console.log('✅ KODEBAEN Office IDE inicializado correctamente');
            
            // Emitir evento de inicialización
            this.emit('app:initialized', {
                version: this.version,
                timestamp: new Date().toISOString()
            });
            
        } catch (error) {
            console.error('❌ Error inicializando aplicación:', error);
            this.handleInitializationError(error);
            throw error;
        }
    }

    /**
     * INICIALIZAR MÓDULOS
     */
    async initializeModules() {
        const moduleConfigs = [
            { name: 'api', class: API, priority: 1 },
            { name: 'websocket', class: WebSocketManager, priority: 2 },
            { name: 'dashboard', class: Dashboard, priority: 3 },
            { name: 'agent', class: Agent, priority: 4 },
            { name: 'templates', class: Templates, priority: 5 },
            { name: 'collaboration', class: Collaboration, priority: 6 },
            { name: 'notifications', class: NotificationManager, priority: 7 }
        ];

        // Ordenar por prioridad
        moduleConfigs.sort((a, b) => a.priority - b.priority);

        for (const config of moduleConfigs) {
            try {
                console.log(`📦 Inicializando módulo: ${config.name}`);
                
                const moduleInstance = new config.class();
                await moduleInstance.initialize();
                
                this.modules.set(config.name, moduleInstance);
                console.log(`✅ Módulo ${config.name} inicializado`);
                
            } catch (error) {
                console.error(`❌ Error inicializando módulo ${config.name}:`, error);
                // Algunos módulos no son críticos
                if (config.priority <= 3) {
                    throw error;
                }
            }
        }
    }

    /**
     * CONFIGURAR EVENTOS GLOBALES
     */
    setupGlobalEvents() {
        // Eventos de teclado globales
        document.addEventListener('keydown', this.handleGlobalKeydown.bind(this));
        
        // Eventos de ventana
        window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this));
        window.addEventListener('online', this.handleOnline.bind(this));
        window.addEventListener('offline', this.handleOffline.bind(this));
        
        // Eventos de visibilidad
        document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this));
        
        // Eventos de error globales
        window.addEventListener('error', this.handleGlobalError.bind(this));
        window.addEventListener('unhandledrejection', this.handleUnhandledRejection.bind(this));
        
        console.log('🎯 Eventos globales configurados');
    }

    /**
     * CARGAR CONFIGURACIÓN DEL USUARIO
     */
    async loadUserConfiguration() {
        try {
            const config = localStorage.getItem('kodebaen-config');
            if (config) {
                this.userConfig = JSON.parse(config);
            } else {
                this.userConfig = this.getDefaultConfig();
                this.saveUserConfiguration();
            }
            
            // Aplicar configuración
            this.applyUserConfiguration();
            
            console.log('⚙️ Configuración de usuario cargada');
            
        } catch (error) {
            console.error('❌ Error cargando configuración:', error);
            this.userConfig = this.getDefaultConfig();
        }
    }

    /**
     * OBTENER CONFIGURACIÓN POR DEFECTO
     */
    getDefaultConfig() {
        return {
            theme: 'professional',
            language: 'es',
            notifications: {
                enabled: true,
                sound: true,
                desktop: true
            },
            dashboard: {
                layout: 'default',
                widgets: ['kpi-overview', 'agent-status', 'recent-activity']
            },
            agent: {
                autoSuggest: true,
                voiceEnabled: false
            },
            collaboration: {
                autoJoin: false,
                showPresence: true
            }
        };
    }

    /**
     * APLICAR CONFIGURACIÓN DEL USUARIO
     */
    applyUserConfiguration() {
        // Aplicar tema
        document.body.className = `theme-${this.userConfig.theme}`;
        
        // Configurar idioma
        document.documentElement.lang = this.userConfig.language;
        
        // Aplicar configuraciones a módulos
        this.modules.forEach((module, name) => {
            if (module.applyConfig && this.userConfig[name]) {
                module.applyConfig(this.userConfig[name]);
            }
        });
    }

    /**
     * GUARDAR CONFIGURACIÓN DEL USUARIO
     */
    saveUserConfiguration() {
        try {
            localStorage.setItem('kodebaen-config', JSON.stringify(this.userConfig));
        } catch (error) {
            console.error('❌ Error guardando configuración:', error);
        }
    }

    /**
     * INICIALIZAR INTERFAZ
     */
    initializeUI() {
        // Configurar navegación
        this.setupNavigation();
        
        // Configurar menús contextuales
        this.setupContextMenus();
        
        // Configurar drag & drop
        this.setupDragAndDrop();
        
        // Configurar tooltips
        this.setupTooltips();
        
        console.log('🎨 Interfaz de usuario inicializada');
    }

    /**
     * CONFIGURAR NAVEGACIÓN
     */
    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', this.handleNavigation.bind(this));
        });
        
        // Configurar historial del navegador
        window.addEventListener('popstate', this.handlePopState.bind(this));
    }

    /**
     * MANEJAR NAVEGACIÓN
     */
    handleNavigation(event) {
        event.preventDefault();
        
        const target = event.currentTarget.getAttribute('href');
        if (target && target.startsWith('#')) {
            const viewName = target.substring(1);
            this.showView(viewName);
            
            // Actualizar URL sin recargar
            history.pushState({ view: viewName }, '', target);
        }
    }

    /**
     * MOSTRAR VISTA
     */
    showView(viewName) {
        // Ocultar todas las vistas
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        
        // Mostrar vista seleccionada
        const targetView = document.getElementById(`${viewName}-view`);
        if (targetView) {
            targetView.classList.add('active');
            
            // Emitir evento de cambio de vista
            this.emit('view:changed', { view: viewName });
            
            // Actualizar navegación
            this.updateNavigation(viewName);
            
            // Cargar datos de la vista si es necesario
            this.loadViewData(viewName);
        }
    }

    /**
     * ACTUALIZAR NAVEGACIÓN
     */
    updateNavigation(activeView) {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeNavItem = document.querySelector(`[href="#${activeView}"]`)?.parentElement;
        if (activeNavItem) {
            activeNavItem.classList.add('active');
        }
    }

    /**
     * CARGAR DATOS DE LA VISTA
     */
    async loadViewData(viewName) {
        const module = this.modules.get(viewName);
        if (module && module.loadData) {
            try {
                await module.loadData();
            } catch (error) {
                console.error(`Error cargando datos para vista ${viewName}:`, error);
            }
        }
    }

    /**
     * CONFIGURAR MENÚS CONTEXTUALES
     */
    setupContextMenus() {
        document.addEventListener('contextmenu', (event) => {
            // Prevenir menú contextual por defecto en elementos específicos
            if (event.target.closest('.widget') || event.target.closest('.card')) {
                event.preventDefault();
                this.showContextMenu(event);
            }
        });
    }

    /**
     * MOSTRAR MENÚ CONTEXTUAL
     */
    showContextMenu(event) {
        const menu = document.createElement('div');
        menu.className = 'context-menu';
        menu.innerHTML = `
            <div class="context-menu-item" onclick="app.refreshElement(event)">
                <i class="fas fa-sync-alt"></i>
                Actualizar
            </div>
            <div class="context-menu-item" onclick="app.configureElement(event)">
                <i class="fas fa-cog"></i>
                Configurar
            </div>
            <div class="context-menu-divider"></div>
            <div class="context-menu-item" onclick="app.removeElement(event)">
                <i class="fas fa-trash"></i>
                Eliminar
            </div>
        `;
        
        menu.style.position = 'fixed';
        menu.style.left = `${event.clientX}px`;
        menu.style.top = `${event.clientY}px`;
        menu.style.zIndex = '10000';
        
        document.body.appendChild(menu);
        
        // Remover menú al hacer clic fuera
        setTimeout(() => {
            document.addEventListener('click', () => {
                menu.remove();
            }, { once: true });
        }, 0);
    }

    /**
     * CONFIGURAR DRAG & DROP
     */
    setupDragAndDrop() {
        // Configurar elementos arrastrables
        document.addEventListener('dragstart', this.handleDragStart.bind(this));
        document.addEventListener('dragover', this.handleDragOver.bind(this));
        document.addEventListener('drop', this.handleDrop.bind(this));
    }

    /**
     * CONFIGURAR TOOLTIPS
     */
    setupTooltips() {
        const elementsWithTooltips = document.querySelectorAll('[title]');
        elementsWithTooltips.forEach(element => {
            element.addEventListener('mouseenter', this.showTooltip.bind(this));
            element.addEventListener('mouseleave', this.hideTooltip.bind(this));
        });
    }

    /**
     * MANEJAR TECLAS GLOBALES
     */
    handleGlobalKeydown(event) {
        // Atajos de teclado globales
        if (event.ctrlKey || event.metaKey) {
            switch (event.key) {
                case 'k':
                    event.preventDefault();
                    this.openCommandPalette();
                    break;
                case 'n':
                    event.preventDefault();
                    this.createNewDocument();
                    break;
                case 'r':
                    event.preventDefault();
                    this.refreshCurrentView();
                    break;
                case 's':
                    event.preventDefault();
                    this.saveCurrentWork();
                    break;
                case '/':
                    event.preventDefault();
                    this.openSearch();
                    break;
            }
        }
        
        // Tecla Escape
        if (event.key === 'Escape') {
            this.closeModalsAndOverlays();
        }
    }

    /**
     * ABRIR PALETA DE COMANDOS
     */
    openCommandPalette() {
        const modal = this.createModal('Paleta de Comandos', `
            <div class="command-palette">
                <div class="command-search">
                    <input type="text" id="command-search-input" placeholder="Buscar comandos..." />
                </div>
                <div class="command-list" id="command-list">
                    <!-- Comandos se cargarán dinámicamente -->
                </div>
            </div>
        `);
        
        this.showModal(modal);
        
        // Enfocar input de búsqueda
        setTimeout(() => {
            document.getElementById('command-search-input').focus();
        }, 100);
        
        // Cargar comandos
        this.loadCommands();
    }

    /**
     * CARGAR COMANDOS
     */
    loadCommands() {
        const commands = [
            { name: 'Nuevo Documento', action: 'createNewDocument', icon: 'fas fa-plus' },
            { name: 'Abrir Agente', action: 'openAgent', icon: 'fas fa-robot' },
            { name: 'Análisis Predictivo', action: 'runPrediction', icon: 'fas fa-crystal-ball' },
            { name: 'Actualizar Dashboard', action: 'refreshDashboard', icon: 'fas fa-sync-alt' },
            { name: 'Configuración', action: 'openSettings', icon: 'fas fa-cog' },
            { name: 'Ayuda', action: 'openHelp', icon: 'fas fa-question-circle' }
        ];
        
        const commandList = document.getElementById('command-list');
        if (commandList) {
            commandList.innerHTML = commands.map(cmd => `
                <div class="command-item" onclick="app.executeCommand('${cmd.action}')">
                    <i class="${cmd.icon}"></i>
                    <span>${cmd.name}</span>
                </div>
            `).join('');
        }
    }

    /**
     * EJECUTAR COMANDO
     */
    executeCommand(action) {
        this.closeModal();
        
        switch (action) {
            case 'createNewDocument':
                this.createNewDocument();
                break;
            case 'openAgent':
                this.openAgent();
                break;
            case 'runPrediction':
                this.runPrediction();
                break;
            case 'refreshDashboard':
                this.refreshDashboard();
                break;
            case 'openSettings':
                this.openSettings();
                break;
            case 'openHelp':
                this.openHelp();
                break;
        }
    }

    /**
     * CREAR NUEVO DOCUMENTO
     */
    createNewDocument() {
        const templatesModule = this.modules.get('templates');
        if (templatesModule) {
            templatesModule.showTemplateSelector();
        } else {
            this.showToast({
                type: 'info',
                title: 'Nuevo Documento',
                message: 'Funcionalidad en desarrollo'
            });
        }
    }

    /**
     * ABRIR AGENTE
     */
    openAgent() {
        this.showView('agent');
        
        const agentModule = this.modules.get('agent');
        if (agentModule) {
            agentModule.focus();
        }
    }

    /**
     * EJECUTAR PREDICCIÓN
     */
    runPrediction() {
        const modal = this.createModal('Análisis Predictivo', `
            <div class="prediction-form">
                <div class="form-group">
                    <label class="form-label">Tipo de Análisis</label>
                    <select class="form-input" id="prediction-type">
                        <option value="financial">Financiero</option>
                        <option value="sales">Ventas</option>
                        <option value="operations">Operaciones</option>
                        <option value="hr">Recursos Humanos</option>
                        <option value="market">Mercado</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Datos de Entrada</label>
                    <textarea class="form-input" id="prediction-data" rows="5" placeholder="Ingrese los datos en formato JSON..."></textarea>
                </div>
            </div>
        `, `
            <button class="btn btn-secondary" onclick="app.closeModal()">Cancelar</button>
            <button class="btn btn-primary" onclick="app.executePrediction()">Ejecutar Análisis</button>
        `);
        
        this.showModal(modal);
    }

    /**
     * EJECUTAR PREDICCIÓN
     */
    async executePrediction() {
        const type = document.getElementById('prediction-type').value;
        const dataText = document.getElementById('prediction-data').value;
        
        try {
            const data = JSON.parse(dataText || '{}');
            
            this.closeModal();
            this.showToast({
                type: 'info',
                title: 'Análisis Predictivo',
                message: 'Ejecutando análisis...'
            });
            
            // Aquí se ejecutaría la predicción real
            setTimeout(() => {
                this.showToast({
                    type: 'success',
                    title: 'Análisis Completado',
                    message: 'Los resultados están disponibles en el dashboard'
                });
            }, 3000);
            
        } catch (error) {
            this.showToast({
                type: 'error',
                title: 'Error',
                message: 'Formato de datos inválido'
            });
        }
    }

    /**
     * ACTUALIZAR DASHBOARD
     */
    refreshDashboard() {
        const dashboardModule = this.modules.get('dashboard');
        if (dashboardModule) {
            dashboardModule.refresh();
        }
        
        this.showToast({
            type: 'success',
            title: 'Dashboard',
            message: 'Datos actualizados correctamente'
        });
    }

    /**
     * ABRIR CONFIGURACIÓN
     */
    openSettings() {
        const modal = this.createModal('Configuración', `
            <div class="settings-form">
                <div class="settings-section">
                    <h4>Apariencia</h4>
                    <div class="form-group">
                        <label class="form-label">Tema</label>
                        <select class="form-input" id="theme-select">
                            <option value="professional">Profesional</option>
                            <option value="dark">Oscuro</option>
                            <option value="light">Claro</option>
                        </select>
                    </div>
                </div>
                
                <div class="settings-section">
                    <h4>Notificaciones</h4>
                    <div class="form-group">
                        <label class="form-label">
                            <input type="checkbox" id="notifications-enabled" />
                            Habilitar notificaciones
                        </label>
                    </div>
                </div>
                
                <div class="settings-section">
                    <h4>Agente IA</h4>
                    <div class="form-group">
                        <label class="form-label">
                            <input type="checkbox" id="agent-auto-suggest" />
                            Sugerencias automáticas
                        </label>
                    </div>
                </div>
            </div>
        `, `
            <button class="btn btn-secondary" onclick="app.closeModal()">Cancelar</button>
            <button class="btn btn-primary" onclick="app.saveSettings()">Guardar</button>
        `);
        
        this.showModal(modal);
        this.loadCurrentSettings();
    }

    /**
     * CARGAR CONFIGURACIÓN ACTUAL
     */
    loadCurrentSettings() {
        document.getElementById('theme-select').value = this.userConfig.theme;
        document.getElementById('notifications-enabled').checked = this.userConfig.notifications.enabled;
        document.getElementById('agent-auto-suggest').checked = this.userConfig.agent.autoSuggest;
    }

    /**
     * GUARDAR CONFIGURACIÓN
     */
    saveSettings() {
        this.userConfig.theme = document.getElementById('theme-select').value;
        this.userConfig.notifications.enabled = document.getElementById('notifications-enabled').checked;
        this.userConfig.agent.autoSuggest = document.getElementById('agent-auto-suggest').checked;
        
        this.saveUserConfiguration();
        this.applyUserConfiguration();
        
        this.closeModal();
        this.showToast({
            type: 'success',
            title: 'Configuración',
            message: 'Configuración guardada correctamente'
        });
    }

    /**
     * MANEJAR EVENTOS DE VENTANA
     */
    handleBeforeUnload(event) {
        // Guardar trabajo pendiente
        this.saveCurrentWork();
    }

    handleOnline() {
        this.showToast({
            type: 'success',
            title: 'Conexión',
            message: 'Conexión a internet restaurada'
        });
        
        // Reconectar WebSocket si es necesario
        const wsModule = this.modules.get('websocket');
        if (wsModule) {
            wsModule.reconnect();
        }
    }

    handleOffline() {
        this.showToast({
            type: 'warning',
            title: 'Conexión',
            message: 'Sin conexión a internet'
        });
    }

    handleVisibilityChange() {
        if (document.hidden) {
            // Pausar operaciones no críticas
            this.pauseNonCriticalOperations();
        } else {
            // Reanudar operaciones
            this.resumeOperations();
        }
    }

    /**
     * MANEJAR ERRORES
     */
    handleGlobalError(event) {
        console.error('Error global:', event.error);
        
        this.showToast({
            type: 'error',
            title: 'Error del Sistema',
            message: 'Se ha producido un error inesperado'
        });
        
        // Reportar error si está configurado
        this.reportError(event.error);
    }

    handleUnhandledRejection(event) {
        console.error('Promesa rechazada:', event.reason);
        
        this.showToast({
            type: 'warning',
            title: 'Advertencia',
            message: 'Operación no completada correctamente'
        });
    }

    handleInitializationError(error) {
        const errorModal = this.createModal('Error de Inicialización', `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle" style="color: var(--error-color); font-size: 2rem; margin-bottom: 1rem;"></i>
                <p>No se pudo inicializar KODEBAEN Office IDE correctamente.</p>
                <p>Por favor, recarga la página o contacta al soporte técnico.</p>
                <details style="margin-top: 1rem;">
                    <summary>Detalles técnicos</summary>
                    <pre style="background: var(--surface-hover); padding: 1rem; border-radius: 0.5rem; margin-top: 0.5rem; font-size: 0.875rem;">${error.message}</pre>
                </details>
            </div>
        `, `
            <button class="btn btn-primary" onclick="window.location.reload()">Recargar Página</button>
        `);
        
        this.showModal(errorModal);
    }

    /**
     * UTILIDADES DE INTERFAZ
     */
    createModal(title, content, footer = '') {
        return {
            title,
            content,
            footer
        };
    }

    showModal(modal) {
        const overlay = document.getElementById('modal-overlay');
        const titleElement = document.getElementById('modal-title');
        const contentElement = document.getElementById('modal-content');
        const footerElement = document.getElementById('modal-footer');
        
        titleElement.textContent = modal.title;
        contentElement.innerHTML = modal.content;
        footerElement.innerHTML = modal.footer;
        
        overlay.classList.remove('hidden');
        
        // Enfocar el modal para accesibilidad
        setTimeout(() => {
            const firstInput = contentElement.querySelector('input, select, textarea, button');
            if (firstInput) {
                firstInput.focus();
            }
        }, 100);
    }

    closeModal() {
        const overlay = document.getElementById('modal-overlay');
        overlay.classList.add('hidden');
    }

    showToast(options) {
        const toast = document.createElement('div');
        toast.className = `toast ${options.type || 'info'}`;
        toast.innerHTML = `
            <div class="toast-header">
                <h5 class="toast-title">${options.title || 'Notificación'}</h5>
                <button class="toast-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
            <div class="toast-message">${options.message}</div>
        `;
        
        const container = document.getElementById('toast-container');
        container.appendChild(toast);
        
        // Mostrar toast
        setTimeout(() => toast.classList.add('show'), 100);
        
        // Auto-remover
        const duration = options.duration || 5000;
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    /**
     * SISTEMA DE EVENTOS
     */
    on(event, callback) {
        this.eventBus.addEventListener(event, callback);
    }

    off(event, callback) {
        this.eventBus.removeEventListener(event, callback);
    }

    emit(event, data) {
        this.eventBus.dispatchEvent(new CustomEvent(event, { detail: data }));
    }

    /**
     * OBTENER MÓDULO
     */
    getModule(name) {
        return this.modules.get(name);
    }

    /**
     * OBTENER ESTADÍSTICAS
     */
    getStats() {
        return {
            version: this.version,
            isInitialized: this.isInitialized,
            modules: Array.from(this.modules.keys()),
            uptime: Date.now() - this.startTime,
            userConfig: this.userConfig
        };
    }
}

// Crear instancia global de la aplicación
window.app = new KodebaenApp();

// Funciones globales para compatibilidad
window.createNewDocument = () => app.createNewDocument();
window.openAgent = () => app.openAgent();
window.runPrediction = () => app.runPrediction();
window.refreshDashboard = () => app.refreshDashboard();
window.openSettings = () => app.openSettings();
window.closeModal = () => app.closeModal();

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => app.initialize());
} else {
    app.initialize();
}

// Exportar para módulos
window.KodebaenApp = KodebaenApp;