/**
 * KODEBAEN DASHBOARD - Interfaz Principal del Sistema
 * Desarrollado por: KODEBAEN Team
 * 
 * Dashboard completo con todas las funcionalidades empresariales
 */

class KodebaenDashboard {
    constructor() {
        this.version = '2.0.0';
        this.isInitialized = false;
        this.widgets = new Map();
        this.realTimeData = {};
        this.websocket = null;
        
        console.log(`🚀 KODEBAEN Dashboard v${this.version} inicializando...`);
    }

    /**
     * INICIALIZAR DASHBOARD
     */
    async initialize() {
        try {
            console.log('🔧 Inicializando KODEBAEN Dashboard...');
            
            // Configurar WebSocket para datos en tiempo real
            await this.setupWebSocket();
            
            // Cargar widgets del dashboard
            await this.loadWidgets();
            
            // Configurar eventos
            this.setupEventListeners();
            
            // Inicializar tema
            this.applyTheme('professional');
            
            this.isInitialized = true;
            console.log('✅ KODEBAEN Dashboard inicializado correctamente');
            
            // Mostrar mensaje de bienvenida
            this.showWelcomeMessage();
            
        } catch (error) {
            console.error('❌ Error inicializando dashboard:', error);
            throw error;
        }
    }

    /**
     * CONFIGURAR WEBSOCKET
     */
    async setupWebSocket() {
        try {
            this.websocket = new WebSocket('ws://localhost:8081');
            
            this.websocket.onopen = () => {
                console.log('🔗 WebSocket conectado');
                this.updateConnectionStatus('connected');
            };
            
            this.websocket.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleRealTimeUpdate(data);
            };
            
            this.websocket.onclose = () => {
                console.log('🔌 WebSocket desconectado');
                this.updateConnectionStatus('disconnected');
                // Reconectar automáticamente
                setTimeout(() => this.setupWebSocket(), 5000);
            };
            
        } catch (error) {
            console.error('❌ Error configurando WebSocket:', error);
        }
    }

    /**
     * CARGAR WIDGETS
     */
    async loadWidgets() {
        const widgetConfigs = [
            {
                id: 'kpi-overview',
                type: 'kpi-cards',
                title: 'KPIs Principales',
                position: { row: 1, col: 1, span: 4 }
            },
            {
                id: 'agent-status',
                type: 'agent-monitor',
                title: 'Estado del Agente KODEBAEN',
                position: { row: 1, col: 5, span: 2 }
            },
            {
                id: 'performance-chart',
                type: 'line-chart',
                title: 'Rendimiento del Sistema',
                position: { row: 2, col: 1, span: 3 }
            },
            {
                id: 'collaboration-panel',
                type: 'collaboration',
                title: 'Colaboración Activa',
                position: { row: 2, col: 4, span: 2 }
            },
            {
                id: 'predictive-insights',
                type: 'predictions',
                title: 'Insights Predictivos',
                position: { row: 2, col: 6, span: 1 }
            },
            {
                id: 'recent-activity',
                type: 'activity-feed',
                title: 'Actividad Reciente',
                position: { row: 3, col: 1, span: 2 }
            },
            {
                id: 'templates-quick',
                type: 'template-gallery',
                title: 'Templates Rápidos',
                position: { row: 3, col: 3, span: 2 }
            },
            {
                id: 'system-health',
                type: 'health-monitor',
                title: 'Salud del Sistema',
                position: { row: 3, col: 5, span: 2 }
            }
        ];

        for (const config of widgetConfigs) {
            const widget = await this.createWidget(config);
            this.widgets.set(config.id, widget);
        }
    }

    /**
     * CREAR WIDGET
     */
    async createWidget(config) {
        const widget = {
            id: config.id,
            type: config.type,
            title: config.title,
            position: config.position,
            data: await this.fetchWidgetData(config.type),
            element: null,
            isLoading: false
        };

        widget.element = this.renderWidget(widget);
        return widget;
    }

    /**
     * OBTENER DATOS DEL WIDGET
     */
    async fetchWidgetData(type) {
        try {
            const response = await fetch(`/api/analytics/dashboard-data`);
            const data = await response.json();
            
            switch (type) {
                case 'kpi-cards':
                    return data.kpis;
                    
                case 'agent-monitor':
                    const agentResponse = await fetch('/api/agent/info');
                    return await agentResponse.json();
                    
                case 'line-chart':
                    return data.charts.trends;
                    
                case 'collaboration':
                    const collabResponse = await fetch('/api/collaboration/sessions');
                    return await collabResponse.json();
                    
                case 'predictions':
                    return {
                        forecast: 'Crecimiento del 23% proyectado',
                        confidence: 94,
                        trend: 'positive',
                        recommendations: [
                            'Incrementar inversión en IA',
                            'Expandir equipo de desarrollo',
                            'Optimizar procesos actuales'
                        ]
                    };
                    
                case 'activity-feed':
                    return [
                        { time: '10:30', action: 'Documento creado', user: 'Ana García', type: 'create' },
                        { time: '10:25', action: 'Template utilizado', user: 'Carlos López', type: 'template' },
                        { time: '10:20', action: 'Análisis completado', user: 'KODEBAEN Agent', type: 'analysis' },
                        { time: '10:15', action: 'Colaboración iniciada', user: 'María Rodríguez', type: 'collaboration' }
                    ];
                    
                case 'template-gallery':
                    return [
                        { name: 'Plan de Negocios', category: 'business', uses: 47 },
                        { name: 'Análisis Financiero', category: 'finance', uses: 32 },
                        { name: 'Dashboard KPIs', category: 'analytics', uses: 28 },
                        { name: 'Reporte Ejecutivo', category: 'reports', uses: 25 }
                    ];
                    
                case 'health-monitor':
                    const healthResponse = await fetch('/api/health');
                    return await healthResponse.json();
                    
                default:
                    return {};
            }
        } catch (error) {
            console.error(`Error obteniendo datos para ${type}:`, error);
            return {};
        }
    }

    /**
     * RENDERIZAR WIDGET
     */
    renderWidget(widget) {
        const container = document.createElement('div');
        container.className = `widget widget-${widget.type}`;
        container.id = `widget-${widget.id}`;
        
        const header = document.createElement('div');
        header.className = 'widget-header';
        header.innerHTML = `
            <h3>${widget.title}</h3>
            <div class="widget-controls">
                <button onclick="dashboard.refreshWidget('${widget.id}')" title="Actualizar">🔄</button>
                <button onclick="dashboard.configureWidget('${widget.id}')" title="Configurar">⚙️</button>
            </div>
        `;
        
        const content = document.createElement('div');
        content.className = 'widget-content';
        content.innerHTML = this.renderWidgetContent(widget);
        
        container.appendChild(header);
        container.appendChild(content);
        
        return container;
    }

    /**
     * RENDERIZAR CONTENIDO DEL WIDGET
     */
    renderWidgetContent(widget) {
        switch (widget.type) {
            case 'kpi-cards':
                return this.renderKPICards(widget.data);
                
            case 'agent-monitor':
                return this.renderAgentMonitor(widget.data);
                
            case 'line-chart':
                return this.renderLineChart(widget.data);
                
            case 'collaboration':
                return this.renderCollaboration(widget.data);
                
            case 'predictions':
                return this.renderPredictions(widget.data);
                
            case 'activity-feed':
                return this.renderActivityFeed(widget.data);
                
            case 'template-gallery':
                return this.renderTemplateGallery(widget.data);
                
            case 'health-monitor':
                return this.renderHealthMonitor(widget.data);
                
            default:
                return '<p>Widget no implementado</p>';
        }
    }

    /**
     * RENDERIZAR KPI CARDS
     */
    renderKPICards(data) {
        if (!data) return '<p>Cargando KPIs...</p>';
        
        return `
            <div class="kpi-grid">
                ${Object.entries(data).map(([key, kpi]) => `
                    <div class="kpi-card ${kpi.trend}">
                        <div class="kpi-value">${kpi.value}</div>
                        <div class="kpi-label">${key.toUpperCase()}</div>
                        <div class="kpi-change ${kpi.trend}">
                            ${kpi.change} ${kpi.trend === 'up' ? '📈' : '📉'}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    /**
     * RENDERIZAR MONITOR DEL AGENTE
     */
    renderAgentMonitor(data) {
        if (!data) return '<p>Conectando con agente...</p>';
        
        return `
            <div class="agent-status">
                <div class="agent-avatar">🤖</div>
                <div class="agent-info">
                    <h4>${data.name}</h4>
                    <p>Versión ${data.version}</p>
                    <div class="status-indicator ${data.status}">
                        ${data.status === 'active' ? '🟢 Activo' : '🔴 Inactivo'}
                    </div>
                </div>
                <div class="agent-stats">
                    <div class="stat">
                        <span class="stat-value">${data.stats?.operationsCompleted || 0}</span>
                        <span class="stat-label">Operaciones</span>
                    </div>
                    <div class="stat">
                        <span class="stat-value">${data.capabilities?.length || 0}</span>
                        <span class="stat-label">Capacidades</span>
                    </div>
                </div>
                <button class="btn-primary" onclick="dashboard.interactWithAgent()">
                    💬 Interactuar
                </button>
            </div>
        `;
    }

    /**
     * RENDERIZAR GRÁFICO DE LÍNEAS
     */
    renderLineChart(data) {
        if (!data) return '<p>Cargando gráfico...</p>';
        
        return `
            <div class="chart-container">
                <canvas id="performance-chart" width="400" height="200"></canvas>
                <div class="chart-legend">
                    <div class="legend-item">
                        <span class="legend-color" style="background: #4CAF50;"></span>
                        Ventas
                    </div>
                    <div class="legend-item">
                        <span class="legend-color" style="background: #2196F3;"></span>
                        Productividad
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * RENDERIZAR COLABORACIÓN
     */
    renderCollaboration(data) {
        if (!data || !data.sessions) return '<p>No hay sesiones activas</p>';
        
        return `
            <div class="collaboration-panel">
                <div class="active-sessions">
                    <h5>Sesiones Activas (${data.active})</h5>
                    ${data.sessions.map(session => `
                        <div class="session-item">
                            <div class="session-doc">📄 ${session.document}</div>
                            <div class="session-users">
                                ${session.participants.map(user => `<span class="user-badge">${user}</span>`).join('')}
                            </div>
                            <div class="session-time">${this.formatTime(session.started)}</div>
                        </div>
                    `).join('')}
                </div>
                <button class="btn-secondary" onclick="dashboard.startCollaboration()">
                    ➕ Nueva Sesión
                </button>
            </div>
        `;
    }

    /**
     * RENDERIZAR PREDICCIONES
     */
    renderPredictions(data) {
        if (!data) return '<p>Generando predicciones...</p>';
        
        return `
            <div class="predictions-panel">
                <div class="prediction-main">
                    <div class="prediction-icon">🔮</div>
                    <div class="prediction-text">${data.forecast}</div>
                    <div class="confidence-meter">
                        <div class="confidence-bar" style="width: ${data.confidence}%"></div>
                        <span class="confidence-text">${data.confidence}% confianza</span>
                    </div>
                </div>
                <div class="recommendations">
                    <h6>Recomendaciones:</h6>
                    <ul>
                        ${data.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
    }

    /**
     * RENDERIZAR FEED DE ACTIVIDAD
     */
    renderActivityFeed(data) {
        if (!data || !Array.isArray(data)) return '<p>No hay actividad reciente</p>';
        
        return `
            <div class="activity-feed">
                ${data.map(activity => `
                    <div class="activity-item ${activity.type}">
                        <div class="activity-time">${activity.time}</div>
                        <div class="activity-content">
                            <div class="activity-action">${activity.action}</div>
                            <div class="activity-user">por ${activity.user}</div>
                        </div>
                        <div class="activity-icon">${this.getActivityIcon(activity.type)}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    /**
     * RENDERIZAR GALERÍA DE TEMPLATES
     */
    renderTemplateGallery(data) {
        if (!data || !Array.isArray(data)) return '<p>Cargando templates...</p>';
        
        return `
            <div class="template-gallery">
                ${data.map(template => `
                    <div class="template-card" onclick="dashboard.useTemplate('${template.name}')">
                        <div class="template-icon">${this.getTemplateIcon(template.category)}</div>
                        <div class="template-name">${template.name}</div>
                        <div class="template-uses">${template.uses} usos</div>
                    </div>
                `).join('')}
                <div class="template-card add-template" onclick="dashboard.browseTemplates()">
                    <div class="template-icon">➕</div>
                    <div class="template-name">Ver Todos</div>
                </div>
            </div>
        `;
    }

    /**
     * RENDERIZAR MONITOR DE SALUD
     */
    renderHealthMonitor(data) {
        if (!data) return '<p>Verificando estado del sistema...</p>';
        
        return `
            <div class="health-monitor">
                <div class="health-status ${data.status}">
                    <div class="health-icon">${data.status === 'healthy' ? '💚' : '❤️'}</div>
                    <div class="health-text">Sistema ${data.status === 'healthy' ? 'Saludable' : 'Con Problemas'}</div>
                </div>
                <div class="health-metrics">
                    ${Object.entries(data.services || {}).map(([service, status]) => `
                        <div class="metric-item">
                            <span class="metric-name">${service}</span>
                            <span class="metric-status ${status}">${status}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="health-uptime">
                    Uptime: ${this.formatUptime(data.uptime || 0)}
                </div>
            </div>
        `;
    }

    /**
     * MÉTODOS AUXILIARES
     */
    getActivityIcon(type) {
        const icons = {
            create: '📝',
            template: '📋',
            analysis: '🔍',
            collaboration: '👥',
            default: '📌'
        };
        return icons[type] || icons.default;
    }

    getTemplateIcon(category) {
        const icons = {
            business: '💼',
            finance: '💰',
            analytics: '📊',
            reports: '📈',
            default: '📄'
        };
        return icons[category] || icons.default;
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    }

    formatUptime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return `${hours}h ${minutes}m`;
    }

    /**
     * MÉTODOS DE INTERACCIÓN
     */
    async refreshWidget(widgetId) {
        const widget = this.widgets.get(widgetId);
        if (!widget) return;
        
        widget.isLoading = true;
        this.updateWidgetLoading(widgetId, true);
        
        try {
            widget.data = await this.fetchWidgetData(widget.type);
            const content = widget.element.querySelector('.widget-content');
            content.innerHTML = this.renderWidgetContent(widget);
        } catch (error) {
            console.error(`Error actualizando widget ${widgetId}:`, error);
        } finally {
            widget.isLoading = false;
            this.updateWidgetLoading(widgetId, false);
        }
    }

    updateWidgetLoading(widgetId, isLoading) {
        const element = document.getElementById(`widget-${widgetId}`);
        if (element) {
            element.classList.toggle('loading', isLoading);
        }
    }

    /**
     * INTERACCIONES DEL USUARIO
     */
    async interactWithAgent() {
        const modal = this.createModal('Interactuar con KODEBAEN Agent', `
            <div class="agent-interaction">
                <div class="chat-container">
                    <div class="chat-messages" id="chat-messages">
                        <div class="message agent">
                            <div class="message-avatar">🤖</div>
                            <div class="message-content">
                                ¡Hola! Soy el Agente KODEBAEN. ¿En qué puedo ayudarte hoy?
                            </div>
                        </div>
                    </div>
                    <div class="chat-input">
                        <input type="text" id="chat-input" placeholder="Escribe tu mensaje..." />
                        <button onclick="dashboard.sendMessage()">Enviar</button>
                    </div>
                </div>
            </div>
        `);
        
        document.body.appendChild(modal);
    }

    async sendMessage() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        if (!message) return;
        
        // Agregar mensaje del usuario
        this.addChatMessage('user', message);
        input.value = '';
        
        try {
            // Enviar al agente
            const response = await fetch('/api/agent/ai-assist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: message })
            });
            
            const result = await response.json();
            
            // Agregar respuesta del agente
            this.addChatMessage('agent', result.result?.response || 'Lo siento, no pude procesar tu solicitud.');
            
        } catch (error) {
            this.addChatMessage('agent', 'Error de conexión. Por favor, intenta de nuevo.');
        }
    }

    addChatMessage(sender, content) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        messageDiv.innerHTML = `
            <div class="message-avatar">${sender === 'agent' ? '🤖' : '👤'}</div>
            <div class="message-content">${content}</div>
        `;
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    createModal(title, content) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
                </div>
                <div class="modal-content">
                    ${content}
                </div>
            </div>
        `;
        return modal;
    }

    /**
     * APLICAR TEMA
     */
    applyTheme(themeName) {
        document.body.className = `theme-${themeName}`;
        
        const themeStyles = {
            professional: {
                '--primary-color': '#2196F3',
                '--secondary-color': '#FFC107',
                '--success-color': '#4CAF50',
                '--warning-color': '#FF9800',
                '--error-color': '#F44336',
                '--background-color': '#F5F5F5',
                '--surface-color': '#FFFFFF',
                '--text-color': '#212121'
            }
        };
        
        const theme = themeStyles[themeName];
        if (theme) {
            Object.entries(theme).forEach(([property, value]) => {
                document.documentElement.style.setProperty(property, value);
            });
        }
    }

    /**
     * MOSTRAR MENSAJE DE BIENVENIDA
     */
    showWelcomeMessage() {
        const notification = document.createElement('div');
        notification.className = 'notification success';
        notification.innerHTML = `
            <div class="notification-content">
                <h4>🚀 ¡Bienvenido a KODEBAEN Office IDE v2.0.0!</h4>
                <p>El sistema más avanzado de productividad empresarial está listo para revolucionar tu trabajo.</p>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">×</button>
        `;
        
        document.body.appendChild(notification);
        
        // Auto-remover después de 5 segundos
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    /**
     * MANEJAR ACTUALIZACIONES EN TIEMPO REAL
     */
    handleRealTimeUpdate(data) {
        switch (data.type) {
            case 'metrics_update':
                this.refreshWidget('kpi-overview');
                break;
                
            case 'agent_status':
                this.refreshWidget('agent-status');
                break;
                
            case 'collaboration_update':
                this.refreshWidget('collaboration-panel');
                break;
                
            case 'system_alert':
                this.showAlert(data.message, data.level);
                break;
        }
    }

    showAlert(message, level = 'info') {
        const alert = document.createElement('div');
        alert.className = `alert alert-${level}`;
        alert.innerHTML = `
            <div class="alert-content">${message}</div>
            <button class="alert-close" onclick="this.parentElement.remove()">×</button>
        `;
        
        document.body.appendChild(alert);
        
        setTimeout(() => {
            if (alert.parentElement) {
                alert.remove();
            }
        }, 3000);
    }

    updateConnectionStatus(status) {
        const indicator = document.getElementById('connection-status');
        if (indicator) {
            indicator.className = `connection-status ${status}`;
            indicator.textContent = status === 'connected' ? '🟢 Conectado' : '🔴 Desconectado';
        }
    }
}

// Inicializar dashboard cuando se carga la página
const dashboard = new KodebaenDashboard();

document.addEventListener('DOMContentLoaded', () => {
    dashboard.initialize();
});

// Exportar para uso global
window.dashboard = dashboard;