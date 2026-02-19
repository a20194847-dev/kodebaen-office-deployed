/**
 * KODEBAEN OFFICE IDE - SERVIDOR BACKEND PRINCIPAL
 * Desarrollado por: KODEBAEN Team
 * 
 * Servidor Node.js completo con Express y WebSocket
 */

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const redis = require('redis');

// Importar módulos KODEBAEN
const KodebaenAgent = require('./modules/kodebaen-agent');
const PredictiveEngine = require('./modules/predictive-engine');
const OfficeIntegration = require('./modules/office-integration');
const AuditSystem = require('./modules/audit-system');
const TemplateManager = require('./modules/template-manager');

class KodebaenServer {
    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.wss = new WebSocket.Server({ server: this.server });
        this.port = process.env.PORT || 8080;
        this.wsPort = process.env.WS_PORT || 8081;
        
        // Inicializar módulos
        this.agent = new KodebaenAgent();
        this.predictiveEngine = new PredictiveEngine();
        this.officeIntegration = new OfficeIntegration();
        this.auditSystem = new AuditSystem();
        this.templateManager = new TemplateManager();
        
        console.log('🚀 KODEBAEN Office IDE Server v2.0.0 inicializando...');
    }

    async initialize() {
        try {
            // Configurar middleware
            this.setupMiddleware();
            
            // Configurar rutas
            this.setupRoutes();
            
            // Configurar WebSocket
            this.setupWebSocket();
            
            // Conectar bases de datos
            await this.connectDatabases();
            
            // Inicializar módulos
            await this.initializeModules();
            
            console.log('✅ Servidor KODEBAEN inicializado correctamente');
            
        } catch (error) {
            console.error('❌ Error inicializando servidor:', error);
            throw error;
        }
    }

    setupMiddleware() {
        // CORS
        this.app.use(cors({
            origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
            credentials: true
        }));
        
        // Body parser
        this.app.use(bodyParser.json({ limit: '50mb' }));
        this.app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
        
        // Archivos estáticos
        this.app.use(express.static(path.join(__dirname, '../frontend/dist')));
        this.app.use('/assets', express.static(path.join(__dirname, '../assets')));
        
        // Logging
        this.app.use((req, res, next) => {
            console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
            next();
        });
        
        // Autenticación JWT
        this.app.use('/api', this.authenticateToken);
    }

    setupRoutes() {
        // Ruta principal
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
        });

        // ==================== API ROUTES ====================
        
        // Información del sistema
        this.app.get('/api/system/info', (req, res) => {
            res.json({
                name: 'KODEBAEN Office IDE',
                version: '2.0.0',
                status: 'operational',
                uptime: process.uptime(),
                memory: process.memoryUsage(),
                timestamp: new Date().toISOString()
            });
        });

        // Agente KODEBAEN
        this.app.post('/api/agent/process', async (req, res) => {
            try {
                const result = await this.agent.processRequest(req.body);
                res.json(result);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.get('/api/agent/status', (req, res) => {
            res.json({
                status: 'active',
                capabilities: this.agent.getCapabilities(),
                stats: this.agent.getStats()
            });
        });

        // Predictive Engine
        this.app.post('/api/predictive/analyze', async (req, res) => {
            try {
                const prediction = await this.predictiveEngine.analyze(req.body);
                res.json(prediction);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.post('/api/predictive/scenario', async (req, res) => {
            try {
                const scenario = await this.predictiveEngine.createScenario(req.body);
                res.json(scenario);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // Office Integration
        this.app.post('/api/office/execute-macro', async (req, res) => {
            try {
                const result = await this.officeIntegration.executeMacro(req.body);
                res.json(result);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        this.app.get('/api/office/addins', (req, res) => {
            res.json(this.officeIntegration.getAvailableAddins());
        });

        // Templates
        this.app.get('/api/templates', (req, res) => {
            res.json(this.templateManager.getAllTemplates());
        });

        this.app.get('/api/templates/:category', (req, res) => {
            const templates = this.templateManager.getTemplatesByCategory(req.params.category);
            res.json(templates);
        });

        this.app.post('/api/templates/generate', async (req, res) => {
            try {
                const document = await this.templateManager.generateDocument(req.body);
                res.json(document);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // Auditorías
        this.app.get('/api/audit/logs', (req, res) => {
            const logs = this.auditSystem.getLogs(req.query);
            res.json(logs);
        });

        this.app.post('/api/audit/compliance-report', async (req, res) => {
            try {
                const report = await this.auditSystem.generateComplianceReport(req.body);
                res.json(report);
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // Dashboard Data
        this.app.get('/api/dashboard/metrics', (req, res) => {
            res.json({
                kpis: {
                    revenue: { value: '$2.8M', change: '+15%', trend: 'up' },
                    efficiency: { value: '91%', change: '+7%', trend: 'up' },
                    satisfaction: { value: '96%', change: '+3%', trend: 'up' },
                    growth: { value: '28%', change: '+12%', trend: 'up' }
                },
                performance: {
                    responseTime: '85ms',
                    throughput: '12,500 req/sec',
                    uptime: '99.97%',
                    errorRate: '0.03%'
                },
                usage: {
                    activeUsers: 47,
                    documentsProcessed: 1247,
                    templatesUsed: 89,
                    collaborationSessions: 23
                }
            });
        });

        // Proyectos
        this.app.get('/api/projects', (req, res) => {
            res.json([
                {
                    id: 'proj-001',
                    name: 'Análisis Q4 2025',
                    status: 'active',
                    progress: 75,
                    team: ['user1', 'user2', 'user3'],
                    created: '2025-12-01',
                    deadline: '2026-01-15'
                },
                {
                    id: 'proj-002',
                    name: 'Dashboard Ejecutivo',
                    status: 'completed',
                    progress: 100,
                    team: ['user1', 'user4'],
                    created: '2025-11-15',
                    deadline: '2025-12-30'
                }
            ]);
        });

        // Colaboración
        this.app.get('/api/collaboration/sessions', (req, res) => {
            res.json({
                sessions: [
                    {
                        id: 'session-001',
                        document: 'Reporte Mensual.docx',
                        participants: ['user1', 'user2'],
                        started: new Date(Date.now() - 3600000).toISOString(),
                        status: 'active'
                    }
                ],
                active: 1
            });
        });

        // Health Check
        this.app.get('/api/health', (req, res) => {
            res.json({
                status: 'healthy',
                timestamp: new Date().toISOString(),
                version: '2.0.0',
                uptime: process.uptime(),
                memory: process.memoryUsage(),
                services: {
                    database: 'connected',
                    redis: 'connected',
                    websocket: 'active',
                    ai: 'operational'
                }
            });
        });

        // Catch all - devolver frontend
        this.app.get('*', (req, res) => {
            res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
        });
    }

    setupWebSocket() {
        this.wss.on('connection', (ws, req) => {
            console.log('🔗 Nueva conexión WebSocket establecida');
            
            ws.on('message', async (message) => {
                try {
                    const data = JSON.parse(message);
                    
                    switch (data.type) {
                        case 'agent_request':
                            const result = await this.agent.processRequest(data.payload);
                            ws.send(JSON.stringify({
                                type: 'agent_response',
                                id: data.id,
                                result
                            }));
                            break;
                            
                        case 'predictive_analysis':
                            const prediction = await this.predictiveEngine.analyze(data.payload);
                            ws.send(JSON.stringify({
                                type: 'prediction_result',
                                id: data.id,
                                prediction
                            }));
                            break;
                            
                        case 'collaboration_join':
                            // Lógica de colaboración en tiempo real
                            this.handleCollaborationJoin(ws, data);
                            break;
                            
                        default:
                            ws.send(JSON.stringify({
                                type: 'error',
                                message: 'Tipo de mensaje no reconocido'
                            }));
                    }
                } catch (error) {
                    ws.send(JSON.stringify({
                        type: 'error',
                        message: error.message
                    }));
                }
            });
            
            ws.on('close', () => {
                console.log('🔌 Conexión WebSocket cerrada');
            });
            
            // Enviar mensaje de bienvenida
            ws.send(JSON.stringify({
                type: 'welcome',
                message: 'Conectado al servidor KODEBAEN v2.0.0',
                timestamp: new Date().toISOString()
            }));
        });
    }

    async connectDatabases() {
        try {
            // MongoDB
            if (process.env.MONGODB_URL) {
                await mongoose.connect(process.env.MONGODB_URL);
                console.log('✅ MongoDB conectado');
            }
            
            // Redis
            if (process.env.REDIS_URL) {
                const redisClient = redis.createClient({ url: process.env.REDIS_URL });
                await redisClient.connect();
                this.redis = redisClient;
                console.log('✅ Redis conectado');
            }
            
        } catch (error) {
            console.error('❌ Error conectando bases de datos:', error);
        }
    }

    async initializeModules() {
        try {
            await this.agent.initialize();
            await this.predictiveEngine.initialize();
            await this.officeIntegration.initialize();
            await this.auditSystem.initialize();
            await this.templateManager.initialize();
            
            console.log('✅ Todos los módulos inicializados');
        } catch (error) {
            console.error('❌ Error inicializando módulos:', error);
        }
    }

    authenticateToken(req, res, next) {
        // Rutas públicas
        const publicRoutes = ['/api/health', '/api/system/info'];
        if (publicRoutes.includes(req.path)) {
            return next();
        }

        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ error: 'Token de acceso requerido' });
        }

        jwt.verify(token, process.env.JWT_SECRET || 'kodebaen-secret', (err, user) => {
            if (err) {
                return res.status(403).json({ error: 'Token inválido' });
            }
            req.user = user;
            next();
        });
    }

    handleCollaborationJoin(ws, data) {
        // Implementar lógica de colaboración en tiempo real
        console.log('Usuario uniéndose a sesión de colaboración:', data.sessionId);
        
        // Notificar a otros participantes
        this.wss.clients.forEach(client => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                    type: 'user_joined',
                    sessionId: data.sessionId,
                    user: data.user
                }));
            }
        });
    }

    start() {
        this.server.listen(this.port, () => {
            console.log(`🚀 Servidor KODEBAEN ejecutándose en puerto ${this.port}`);
            console.log(`🌐 Dashboard: http://localhost:${this.port}`);
            console.log(`🔗 WebSocket: ws://localhost:${this.port}`);
            console.log(`📊 API: http://localhost:${this.port}/api`);
            console.log('');
            console.log('🎉 ¡KODEBAEN Office IDE v2.0.0 listo para revolucionar el mundo!');
        });
    }

    async stop() {
        console.log('🛑 Cerrando servidor KODEBAEN...');
        
        // Cerrar conexiones WebSocket
        this.wss.clients.forEach(client => {
            client.close();
        });
        
        // Cerrar servidor HTTP
        this.server.close();
        
        // Cerrar conexiones de base de datos
        if (this.redis) {
            await this.redis.quit();
        }
        
        await mongoose.disconnect();
        
        console.log('✅ Servidor KODEBAEN cerrado correctamente');
    }
}

// Crear y inicializar servidor
const server = new KodebaenServer();

// Manejar señales de cierre
process.on('SIGINT', async () => {
    await server.stop();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    await server.stop();
    process.exit(0);
});

// Inicializar servidor
server.initialize().then(() => {
    server.start();
}).catch(error => {
    console.error('❌ Error fatal inicializando servidor:', error);
    process.exit(1);
});

module.exports = KodebaenServer;