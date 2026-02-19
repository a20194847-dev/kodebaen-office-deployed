/**
 * KODEBAEN OFFICE IDE - Servidor Principal
 * Desarrollado por: KODEBAEN Team
 * 
 * Servidor completo con todas las funcionalidades empresariales
 */

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

// Importar módulos del sistema
const KodebaenAgent = require('./src/modules/kodebaen-agent');
const PredictiveEngine = require('./src/ai/predictive-engine');
const apiRoutes = require('./src/api/routes');

class KodebaenServer {
    constructor() {
        this.version = '2.0.0';
        this.app = express();
        this.server = null;
        this.wss = null;
        this.agent = null;
        this.predictiveEngine = null;
        this.isInitialized = false;
        
        console.log(`🚀 KODEBAEN Office IDE Server v${this.version} inicializando...`);
    }

    /**
     * INICIALIZAR SERVIDOR
     */
    async initialize() {
        try {
            console.log('🔧 Configurando servidor KODEBAEN...');
            
            // Configurar middleware
            this.setupMiddleware();
            
            // Configurar rutas
            this.setupRoutes();
            
            // Inicializar agente KODEBAEN
            await this.initializeAgent();
            
            // Inicializar motor predictivo
            await this.initializePredictiveEngine();
            
            // Crear servidor HTTP
            this.server = http.createServer(this.app);
            
            // Configurar WebSocket
            this.setupWebSocket();
            
            // Configurar manejo de errores
            this.setupErrorHandling();
            
            this.isInitialized = true;
            console.log('✅ Servidor KODEBAEN configurado correctamente');
            
        } catch (error) {
            console.error('❌ Error inicializando servidor:', error);
            throw error;
        }
    }

    /**
     * CONFIGURAR MIDDLEWARE
     */
    setupMiddleware() {
        // Seguridad
        this.app.use(helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    scriptSrc: ["'self'", "'unsafe-inline'"],
                    imgSrc: ["'self'", "data:", "https:"],
                    connectSrc: ["'self'", "ws:", "wss:"]
                }
            }
        }));
        
        // CORS
        this.app.use(cors({
            origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:8080'],
            credentials: true
        }));
        
        // Compresión
        this.app.use(compression());
        
        // Rate limiting
        const limiter = rateLimit({
            windowMs: 15 * 60 * 1000, // 15 minutos
            max: 1000, // máximo 1000 requests por ventana
            message: {
                error: 'Demasiadas solicitudes, intenta de nuevo más tarde'
            }
        });
        this.app.use('/api/', limiter);
        
        // Parsing
        this.app.use(express.json({ limit: '50mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '50mb' }));
        
        // Archivos estáticos
        this.app.use(express.static(path.join(__dirname, 'public')));
        this.app.use('/addins', express.static(path.join(__dirname, 'addins')));
        
        // Logging
        this.app.use((req, res, next) => {
            console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
            next();
        });
    }

    /**
     * CONFIGURAR RUTAS
     */
    setupRoutes() {
        // Ruta principal
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'public', 'index.html'));
        });
        
        // API Routes
        this.app.use('/api', apiRoutes);
        
        // Ruta de información del sistema
        this.app.get('/system/info', (req, res) => {
            res.json({
                name: 'KODEBAEN Office IDE',
                version: this.version,
                status: 'operational',
                uptime: process.uptime(),
                memory: process.memoryUsage(),
                features: {
                    agent: !!this.agent,
                    predictiveEngine: !!this.predictiveEngine,
                    websocket: !!this.wss,
                    officeIntegration: true
                },
                timestamp: new Date().toISOString()
            });
        });
        
        // Ruta de salud del sistema
        this.app.get('/health', (req, res) => {
            const health = {
                status: 'healthy',
                version: this.version,
                uptime: process.uptime(),
                timestamp: new Date().toISOString(),
                services: {
                    agent: this.agent ? 'operational' : 'offline',
                    predictiveEngine: this.predictiveEngine ? 'operational' : 'offline',
                    websocket: this.wss ? 'operational' : 'offline',
                    database: 'connected' // Placeholder
                }
            };
            
            res.json(health);
        });
        
        // Ruta para Office Add-ins
        this.app.get('/addins/:app/manifest.xml', (req, res) => {
            const appName = req.params.app;
            const manifestPath = path.join(__dirname, 'addins', appName, 'manifest.xml');
            
            res.setHeader('Content-Type', 'application/xml');
            res.sendFile(manifestPath, (err) => {
                if (err) {
                    res.status(404).json({ error: 'Manifest no encontrado' });
                }
            });
        });
        
        // Manejo de rutas no encontradas
        this.app.use('*', (req, res) => {
            res.status(404).json({
                error: 'Ruta no encontrada',
                path: req.originalUrl,
                timestamp: new Date().toISOString()
            });
        });
    }

    /**
     * INICIALIZAR AGENTE KODEBAEN
     */
    async initializeAgent() {
        try {
            console.log('🤖 Inicializando Agente KODEBAEN...');
            
            this.agent = new KodebaenAgent({
                name: 'KODEBAEN Office Agent',
                version: this.version,
                environment: process.env.NODE_ENV || 'development',
                capabilities: [
                    'document-analysis',
                    'content-generation',
                    'template-creation',
                    'workflow-automation',
                    'predictive-analysis',
                    'collaboration-management',
                    'office-integration',
                    'macro-generation',
                    'dashboard-creation',
                    'report-generation'
                ]
            });
            
            await this.agent.initialize();
            
            console.log('✅ Agente KODEBAEN inicializado correctamente');
            
        } catch (error) {
            console.error('❌ Error inicializando agente:', error);
            throw error;
        }
    }

    /**
     * INICIALIZAR MOTOR PREDICTIVO
     */
    async initializePredictiveEngine() {
        try {
            console.log('🔮 Inicializando Motor Predictivo...');
            
            this.predictiveEngine = new PredictiveEngine({
                modelPath: path.join(__dirname, 'models'),
                accuracy: 0.95,
                batchSize: 32,
                epochs: 100
            });
            
            await this.predictiveEngine.initialize();
            
            console.log('✅ Motor Predictivo inicializado correctamente');
            
        } catch (error) {
            console.error('❌ Error inicializando motor predictivo:', error);
            // No es crítico, el sistema puede funcionar sin él
        }
    }

    /**
     * CONFIGURAR WEBSOCKET
     */
    setupWebSocket() {
        this.wss = new WebSocket.Server({ 
            server: this.server,
            path: '/ws'
        });
        
        this.wss.on('connection', (ws, req) => {
            console.log('🔗 Nueva conexión WebSocket establecida');
            
            // Enviar mensaje de bienvenida
            ws.send(JSON.stringify({
                type: 'welcome',
                message: 'Conectado a KODEBAEN Office IDE',
                version: this.version,
                timestamp: new Date().toISOString()
            }));
            
            // Manejar mensajes
            ws.on('message', async (message) => {
                try {
                    const data = JSON.parse(message);
                    await this.handleWebSocketMessage(ws, data);
                } catch (error) {
                    console.error('Error procesando mensaje WebSocket:', error);
                    ws.send(JSON.stringify({
                        type: 'error',
                        message: 'Error procesando mensaje',
                        timestamp: new Date().toISOString()
                    }));
                }
            });
            
            // Manejar desconexión
            ws.on('close', () => {
                console.log('🔌 Conexión WebSocket cerrada');
            });
            
            // Manejar errores
            ws.on('error', (error) => {
                console.error('Error en WebSocket:', error);
            });
        });
        
        console.log('🌐 Servidor WebSocket configurado');
    }

    /**
     * MANEJAR MENSAJES WEBSOCKET
     */
    async handleWebSocketMessage(ws, data) {
        switch (data.type) {
            case 'agent-request':
                if (this.agent) {
                    const result = await this.agent.processRequest(data.payload);
                    ws.send(JSON.stringify({
                        type: 'agent-response',
                        requestId: data.requestId,
                        result,
                        timestamp: new Date().toISOString()
                    }));
                }
                break;
                
            case 'prediction-request':
                if (this.predictiveEngine) {
                    const result = await this.predictiveEngine.predict(
                        data.payload.type,
                        data.payload.data,
                        data.payload.options
                    );
                    ws.send(JSON.stringify({
                        type: 'prediction-response',
                        requestId: data.requestId,
                        result,
                        timestamp: new Date().toISOString()
                    }));
                }
                break;
                
            case 'collaboration-join':
                // Manejar unión a sesión de colaboración
                this.handleCollaborationJoin(ws, data);
                break;
                
            case 'collaboration-leave':
                // Manejar salida de sesión de colaboración
                this.handleCollaborationLeave(ws, data);
                break;
                
            case 'ping':
                ws.send(JSON.stringify({
                    type: 'pong',
                    timestamp: new Date().toISOString()
                }));
                break;
                
            default:
                ws.send(JSON.stringify({
                    type: 'error',
                    message: `Tipo de mensaje no reconocido: ${data.type}`,
                    timestamp: new Date().toISOString()
                }));
        }
    }

    /**
     * MANEJAR UNIÓN A COLABORACIÓN
     */
    handleCollaborationJoin(ws, data) {
        // Implementar lógica de colaboración en tiempo real
        console.log(`Usuario ${data.userId} se unió a sesión ${data.sessionId}`);
        
        // Broadcast a otros usuarios en la sesión
        this.broadcastToSession(data.sessionId, {
            type: 'user-joined',
            userId: data.userId,
            sessionId: data.sessionId,
            timestamp: new Date().toISOString()
        }, ws);
    }

    /**
     * MANEJAR SALIDA DE COLABORACIÓN
     */
    handleCollaborationLeave(ws, data) {
        console.log(`Usuario ${data.userId} salió de sesión ${data.sessionId}`);
        
        // Broadcast a otros usuarios en la sesión
        this.broadcastToSession(data.sessionId, {
            type: 'user-left',
            userId: data.userId,
            sessionId: data.sessionId,
            timestamp: new Date().toISOString()
        }, ws);
    }

    /**
     * BROADCAST A SESIÓN
     */
    broadcastToSession(sessionId, message, excludeWs = null) {
        this.wss.clients.forEach(client => {
            if (client !== excludeWs && client.readyState === WebSocket.OPEN) {
                // Aquí se implementaría la lógica para verificar si el cliente está en la sesión
                client.send(JSON.stringify(message));
            }
        });
    }

    /**
     * CONFIGURAR MANEJO DE ERRORES
     */
    setupErrorHandling() {
        // Manejo de errores de la aplicación
        this.app.use((error, req, res, next) => {
            console.error('Error en aplicación:', error);
            
            res.status(error.status || 500).json({
                error: process.env.NODE_ENV === 'production' 
                    ? 'Error interno del servidor' 
                    : error.message,
                timestamp: new Date().toISOString()
            });
        });
        
        // Manejo de errores no capturados
        process.on('uncaughtException', (error) => {
            console.error('Excepción no capturada:', error);
            // En producción, aquí se podría implementar un graceful shutdown
        });
        
        process.on('unhandledRejection', (reason, promise) => {
            console.error('Promesa rechazada no manejada:', reason);
        });
    }

    /**
     * INICIAR SERVIDOR
     */
    async start(port = process.env.PORT || 8080) {
        if (!this.isInitialized) {
            await this.initialize();
        }
        
        return new Promise((resolve, reject) => {
            this.server.listen(port, (error) => {
                if (error) {
                    console.error('❌ Error iniciando servidor:', error);
                    reject(error);
                } else {
                    console.log(`🚀 KODEBAEN Office IDE Server v${this.version} ejecutándose en puerto ${port}`);
                    console.log(`📊 Dashboard: http://localhost:${port}`);
                    console.log(`🔌 WebSocket: ws://localhost:${port}/ws`);
                    console.log(`📋 API: http://localhost:${port}/api`);
                    console.log(`🔧 Add-ins: http://localhost:${port}/addins`);
                    resolve(port);
                }
            });
        });
    }

    /**
     * DETENER SERVIDOR
     */
    async stop() {
        return new Promise((resolve) => {
            console.log('🛑 Deteniendo servidor KODEBAEN...');
            
            // Cerrar WebSocket
            if (this.wss) {
                this.wss.close();
            }
            
            // Cerrar servidor HTTP
            if (this.server) {
                this.server.close(() => {
                    console.log('✅ Servidor KODEBAEN detenido correctamente');
                    resolve();
                });
            } else {
                resolve();
            }
        });
    }

    /**
     * OBTENER ESTADÍSTICAS
     */
    getStats() {
        return {
            version: this.version,
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            connections: this.wss ? this.wss.clients.size : 0,
            agent: this.agent ? this.agent.getStats() : null,
            predictiveEngine: this.predictiveEngine ? this.predictiveEngine.getStats() : null,
            timestamp: new Date().toISOString()
        };
    }
}

// Crear instancia del servidor
const server = new KodebaenServer();

// Iniciar servidor si se ejecuta directamente
if (require.main === module) {
    server.start().catch(error => {
        console.error('Error fatal iniciando servidor:', error);
        process.exit(1);
    });
}

// Manejo de señales del sistema
process.on('SIGTERM', async () => {
    console.log('Recibida señal SIGTERM, cerrando servidor...');
    await server.stop();
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('Recibida señal SIGINT, cerrando servidor...');
    await server.stop();
    process.exit(0);
});

module.exports = KodebaenServer;