/**
 * KODEBAEN OFFICE IDE - APLICACIÓN PRINCIPAL DEL SERVIDOR
 * Desarrollado por: KODEBAEN Team
 * 
 * Servidor Express.js con WebSocket, autenticación y todas las funcionalidades
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { body, validationResult } = require('express-validator');

// Importar configuraciones y módulos
const { databaseManager } = require('./config/database');
const KodebaenAgent = require('./modules/kodebaen-agent');
const PredictiveEngine = require('./modules/predictive-engine');

// Importar modelos
const User = require('./models/User');
const Project = require('./models/Project');

// Importar middlewares personalizados
const authMiddleware = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');

class KodebaenServer {
    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.io = socketIo(this.server, {
            cors: {
                origin: process.env.FRONTEND_URL || "http://localhost:3000",
                methods: ["GET", "POST"],
                credentials: true
            }
        });
        
        this.port = process.env.PORT || 5000;
        this.env = process.env.NODE_ENV || 'development';
        
        // Inicializar módulos especializados
        this.kodebaenAgent = new KodebaenAgent();
        this.predictiveEngine = new PredictiveEngine();
        
        // Almacenar conexiones WebSocket
        this.connectedUsers = new Map();
        this.activeRooms = new Map();
        
        console.log('🚀 KODEBAEN Office IDE Server v2.0.0 inicializando...');
    }

    async initialize() {
        try {
            // Configurar middlewares
            this.setupMiddlewares();
            
            // Configurar rutas
            this.setupRoutes();
            
            // Configurar WebSocket
            this.setupWebSocket();
            
            // Configurar manejo de errores
            this.setupErrorHandling();
            
            // Inicializar base de datos
            await this.initializeDatabase();
            
            // Inicializar módulos IA
            await this.initializeAIModules();
            
            console.log('✅ Servidor KODEBAEN inicializado correctamente');
            
        } catch (error) {
            console.error('❌ Error inicializando servidor:', error);
            throw error;
        }
    }

    setupMiddlewares() {
        console.log('⚙️ Configurando middlewares...');
        
        // Seguridad
        this.app.use(helmet({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
                    fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
                    scriptSrc: ["'self'", "'unsafe-inline'"],
                    imgSrc: ["'self'", "data:", "https:"],
                    connectSrc: ["'self'", "ws:", "wss:"]
                }
            }
        }));
        
        // CORS
        this.app.use(cors({
            origin: process.env.FRONTEND_URL || "http://localhost:3000",
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
        }));
        
        // Compresión
        this.app.use(compression());
        
        // Rate limiting
        const limiter = rateLimit({
            windowMs: 15 * 60 * 1000, // 15 minutos
            max: this.env === 'production' ? 100 : 1000, // límite de requests
            message: {
                error: 'Demasiadas solicitudes desde esta IP, intenta de nuevo más tarde.'
            },
            standardHeaders: true,
            legacyHeaders: false
        });
        this.app.use('/api/', limiter);
        
        // Logging
        if (this.env === 'production') {
            this.app.use(morgan('combined'));
        } else {
            this.app.use(morgan('dev'));
        }
        
        // Parseo de body
        this.app.use(express.json({ limit: '50mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '50mb' }));
        
        // Archivos estáticos
        this.app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
        this.app.use('/assets', express.static(path.join(__dirname, 'assets')));
        
        // Configurar multer para uploads
        this.setupFileUpload();
        
        console.log('✅ Middlewares configurados');
    }

    setupFileUpload() {
        const storage = multer.diskStorage({
            destination: (req, file, cb) => {
                const uploadPath = path.join(__dirname, 'uploads', req.user?.id || 'temp');
                if (!fs.existsSync(uploadPath)) {
                    fs.mkdirSync(uploadPath, { recursive: true });
                }
                cb(null, uploadPath);
            },
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
                cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
            }
        });
        
        this.upload = multer({
            storage,
            limits: {
                fileSize: 100 * 1024 * 1024, // 100MB
                files: 10
            },
            fileFilter: (req, file, cb) => {
                const allowedTypes = [
                    'application/vnd.ms-excel',
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    'application/vnd.ms-powerpoint',
                    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                    'application/msword',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    'application/pdf',
                    'text/plain',
                    'application/json',
                    'text/csv'
                ];
                
                if (allowedTypes.includes(file.mimetype)) {
                    cb(null, true);
                } else {
                    cb(new Error('Tipo de archivo no permitido'), false);
                }
            }
        });
    }

    setupRoutes() {
        console.log('🛣️ Configurando rutas...');
        
        // Ruta de salud
        this.app.get('/health', (req, res) => {
            res.json({
                status: 'OK',
                timestamp: new Date().toISOString(),
                version: '2.0.0',
                uptime: process.uptime(),
                memory: process.memoryUsage(),
                environment: this.env
            });
        });
        
        // Rutas de autenticación
        this.setupAuthRoutes();
        
        // Rutas de usuarios
        this.setupUserRoutes();
        
        // Rutas de proyectos
        this.setupProjectRoutes();
        
        // Rutas del agente KODEBAEN
        this.setupAgentRoutes();
        
        // Rutas de automatización
        this.setupAutomationRoutes();
        
        // Rutas de templates
        this.setupTemplateRoutes();
        
        // Rutas de archivos
        this.setupFileRoutes();
        
        // Rutas de analytics
        this.setupAnalyticsRoutes();
        
        // Rutas de Office integration
        this.setupOfficeRoutes();
        
        // Ruta catch-all para SPA
        this.app.get('*', (req, res) => {
            if (req.path.startsWith('/api/')) {
                return res.status(404).json({ error: 'Endpoint no encontrado' });
            }
            
            // Servir el frontend en producción
            const frontendPath = path.join(__dirname, '../frontend/dist/index.html');
            if (fs.existsSync(frontendPath)) {
                res.sendFile(frontendPath);
            } else {
                res.status(404).json({ error: 'Frontend no encontrado' });
            }
        });
        
        console.log('✅ Rutas configuradas');
    }

    setupAuthRoutes() {
        // Registro
        this.app.post('/api/auth/register', [
            body('username').isLength({ min: 3, max: 30 }).matches(/^[a-zA-Z0-9_]+$/),
            body('email').isEmail().normalizeEmail(),
            body('password').isLength({ min: 8 }),
            body('firstName').isLength({ min: 1, max: 50 }).trim(),
            body('lastName').isLength({ min: 1, max: 50 }).trim()
        ], async (req, res) => {
            try {
                const errors = validationResult(req);
                if (!errors.isEmpty()) {
                    return res.status(400).json({ errors: errors.array() });
                }
                
                const { username, email, password, firstName, lastName } = req.body;
                
                // Verificar si el usuario ya existe
                const existingUser = await User.findOne({
                    $or: [{ email }, { username }]
                });
                
                if (existingUser) {
                    return res.status(400).json({
                        error: 'El usuario o email ya existe'
                    });
                }
                
                // Crear nuevo usuario
                const user = new User({
                    username,
                    email,
                    password,
                    firstName,
                    lastName
                });
                
                await user.save();
                
                // Generar tokens
                const authToken = user.generateAuthToken();
                const refreshToken = user.generateRefreshToken();
                
                // Agregar token a la base de datos
                await user.addToken(authToken, 'auth');
                
                res.status(201).json({
                    message: 'Usuario registrado exitosamente',
                    user: {
                        id: user._id,
                        username: user.username,
                        email: user.email,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        role: user.role
                    },
                    tokens: {
                        auth: authToken,
                        refresh: refreshToken
                    }
                });
                
            } catch (error) {
                console.error('Error en registro:', error);
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        });
        
        // Login
        this.app.post('/api/auth/login', [
            body('login').notEmpty(), // puede ser email o username
            body('password').notEmpty()
        ], async (req, res) => {
            try {
                const errors = validationResult(req);
                if (!errors.isEmpty()) {
                    return res.status(400).json({ errors: errors.array() });
                }
                
                const { login, password } = req.body;
                
                // Buscar usuario por email o username
                const user = await User.findOne({
                    $or: [
                        { email: login.toLowerCase() },
                        { username: login }
                    ]
                }).select('+password');
                
                if (!user || !(await user.comparePassword(password))) {
                    return res.status(401).json({
                        error: 'Credenciales inválidas'
                    });
                }
                
                if (user.status !== 'active') {
                    return res.status(401).json({
                        error: 'Cuenta no activa'
                    });
                }
                
                // Actualizar último login
                user.lastLoginAt = new Date();
                user.stats.totalSessions += 1;
                await user.save();
                
                // Generar tokens
                const authToken = user.generateAuthToken();
                const refreshToken = user.generateRefreshToken();
                
                // Agregar token a la base de datos
                await user.addToken(authToken, 'auth');
                
                res.json({
                    message: 'Login exitoso',
                    user: {
                        id: user._id,
                        username: user.username,
                        email: user.email,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        role: user.role,
                        preferences: user.preferences
                    },
                    tokens: {
                        auth: authToken,
                        refresh: refreshToken
                    }
                });
                
            } catch (error) {
                console.error('Error en login:', error);
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        });
        
        // Logout
        this.app.post('/api/auth/logout', authMiddleware, async (req, res) => {
            try {
                await req.user.removeToken(req.token);
                res.json({ message: 'Logout exitoso' });
            } catch (error) {
                console.error('Error en logout:', error);
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        });
        
        // Verificar token
        this.app.get('/api/auth/me', authMiddleware, (req, res) => {
            res.json({
                user: {
                    id: req.user._id,
                    username: req.user.username,
                    email: req.user.email,
                    firstName: req.user.firstName,
                    lastName: req.user.lastName,
                    role: req.user.role,
                    preferences: req.user.preferences,
                    stats: req.user.stats
                }
            });
        });
    }

    setupUserRoutes() {
        // Obtener perfil de usuario
        this.app.get('/api/users/profile', authMiddleware, (req, res) => {
            res.json({ user: req.user });
        });
        
        // Actualizar perfil
        this.app.put('/api/users/profile', authMiddleware, [
            body('firstName').optional().isLength({ min: 1, max: 50 }).trim(),
            body('lastName').optional().isLength({ min: 1, max: 50 }).trim(),
            body('bio').optional().isLength({ max: 500 }),
            body('company').optional().isLength({ max: 100 }),
            body('position').optional().isLength({ max: 100 })
        ], async (req, res) => {
            try {
                const errors = validationResult(req);
                if (!errors.isEmpty()) {
                    return res.status(400).json({ errors: errors.array() });
                }
                
                const allowedUpdates = ['firstName', 'lastName', 'bio', 'company', 'position'];
                const updates = {};
                
                allowedUpdates.forEach(field => {
                    if (req.body[field] !== undefined) {
                        updates[field] = req.body[field];
                    }
                });
                
                Object.assign(req.user, updates);
                await req.user.save();
                
                res.json({
                    message: 'Perfil actualizado exitosamente',
                    user: req.user
                });
                
            } catch (error) {
                console.error('Error actualizando perfil:', error);
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        });
        
        // Actualizar preferencias
        this.app.put('/api/users/preferences', authMiddleware, async (req, res) => {
            try {
                const { preferences } = req.body;
                
                if (preferences) {
                    Object.assign(req.user.preferences, preferences);
                    await req.user.save();
                }
                
                res.json({
                    message: 'Preferencias actualizadas exitosamente',
                    preferences: req.user.preferences
                });
                
            } catch (error) {
                console.error('Error actualizando preferencias:', error);
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        });
    }

    setupProjectRoutes() {
        // Obtener proyectos del usuario
        this.app.get('/api/projects', authMiddleware, async (req, res) => {
            try {
                const { page = 1, limit = 10, type, status, search } = req.query;
                
                let query = {
                    $or: [
                        { userId: req.user._id },
                        { 'collaborators.userId': req.user._id }
                    ]
                };
                
                if (type) query.type = type;
                if (status) query.status = status;
                if (search) {
                    query.$text = { $search: search };
                }
                
                const projects = await Project.find(query)
                    .populate('userId', 'username firstName lastName')
                    .populate('collaborators.userId', 'username firstName lastName')
                    .sort({ lastModified: -1 })
                    .limit(limit * 1)
                    .skip((page - 1) * limit);
                
                const total = await Project.countDocuments(query);
                
                res.json({
                    projects,
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total,
                        pages: Math.ceil(total / limit)
                    }
                });
                
            } catch (error) {
                console.error('Error obteniendo proyectos:', error);
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        });
        
        // Crear proyecto
        this.app.post('/api/projects', authMiddleware, [
            body('name').isLength({ min: 1, max: 100 }).trim(),
            body('type').isIn(['excel', 'powerpoint', 'word', 'project', 'macro', 'integration', 'dashboard', 'automation']),
            body('description').optional().isLength({ max: 1000 })
        ], async (req, res) => {
            try {
                const errors = validationResult(req);
                if (!errors.isEmpty()) {
                    return res.status(400).json({ errors: errors.array() });
                }
                
                // Verificar límites del usuario
                if (!req.user.canCreateProject()) {
                    return res.status(403).json({
                        error: 'Has alcanzado el límite de proyectos para tu plan'
                    });
                }
                
                const project = new Project({
                    ...req.body,
                    userId: req.user._id
                });
                
                await project.save();
                
                // Actualizar estadísticas del usuario
                await req.user.updateStats('projectsCreated');
                
                res.status(201).json({
                    message: 'Proyecto creado exitosamente',
                    project
                });
                
            } catch (error) {
                console.error('Error creando proyecto:', error);
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        });
        
        // Obtener proyecto específico
        this.app.get('/api/projects/:id', authMiddleware, async (req, res) => {
            try {
                const project = await Project.findById(req.params.id)
                    .populate('userId', 'username firstName lastName')
                    .populate('collaborators.userId', 'username firstName lastName');
                
                if (!project) {
                    return res.status(404).json({ error: 'Proyecto no encontrado' });
                }
                
                if (!project.canUserAccess(req.user._id)) {
                    return res.status(403).json({ error: 'No tienes acceso a este proyecto' });
                }
                
                // Actualizar último acceso
                await project.updateLastAccess();
                await project.incrementMetric('views');
                
                res.json({ project });
                
            } catch (error) {
                console.error('Error obteniendo proyecto:', error);
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        });
    }

    setupAgentRoutes() {
        // Chat con el agente KODEBAEN
        this.app.post('/api/agent/chat', authMiddleware, async (req, res) => {
            try {
                const { message, context } = req.body;
                
                if (!message) {
                    return res.status(400).json({ error: 'Mensaje requerido' });
                }
                
                const response = await this.kodebaenAgent.processMessage({
                    message,
                    userId: req.user._id,
                    context: context || {}
                });
                
                res.json({ response });
                
            } catch (error) {
                console.error('Error en chat con agente:', error);
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        });
        
        // Generar automatización
        this.app.post('/api/agent/generate-automation', authMiddleware, async (req, res) => {
            try {
                const { description, type, parameters } = req.body;
                
                const automation = await this.kodebaenAgent.generateAutomation({
                    description,
                    type,
                    parameters,
                    userId: req.user._id
                });
                
                res.json({ automation });
                
            } catch (error) {
                console.error('Error generando automatización:', error);
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        });
        
        // Análisis predictivo
        this.app.post('/api/agent/predict', authMiddleware, async (req, res) => {
            try {
                const { data, type, parameters } = req.body;
                
                const prediction = await this.predictiveEngine.analyze({
                    data,
                    type,
                    parameters
                });
                
                res.json({ prediction });
                
            } catch (error) {
                console.error('Error en análisis predictivo:', error);
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        });
    }

    setupAutomationRoutes() {
        // Placeholder para rutas de automatización
        this.app.get('/api/automations', authMiddleware, (req, res) => {
            res.json({ message: 'Automatizaciones - En desarrollo' });
        });
    }

    setupTemplateRoutes() {
        // Placeholder para rutas de templates
        this.app.get('/api/templates', authMiddleware, (req, res) => {
            res.json({ message: 'Templates - En desarrollo' });
        });
    }

    setupFileRoutes() {
        // Upload de archivos
        this.app.post('/api/files/upload', authMiddleware, this.upload.array('files', 10), async (req, res) => {
            try {
                if (!req.files || req.files.length === 0) {
                    return res.status(400).json({ error: 'No se enviaron archivos' });
                }
                
                const uploadedFiles = req.files.map(file => ({
                    name: file.filename,
                    originalName: file.originalname,
                    path: file.path,
                    size: file.size,
                    mimeType: file.mimetype,
                    uploadedAt: new Date()
                }));
                
                res.json({
                    message: 'Archivos subidos exitosamente',
                    files: uploadedFiles
                });
                
            } catch (error) {
                console.error('Error subiendo archivos:', error);
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        });
    }

    setupAnalyticsRoutes() {
        // Estadísticas del usuario
        this.app.get('/api/analytics/stats', authMiddleware, async (req, res) => {
            try {
                const userStats = await Project.getStats(req.user._id);
                
                res.json({
                    stats: {
                        user: req.user.stats,
                        projects: userStats
                    }
                });
                
            } catch (error) {
                console.error('Error obteniendo estadísticas:', error);
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        });
    }

    setupOfficeRoutes() {
        // Placeholder para integración con Office
        this.app.get('/api/office/status', authMiddleware, (req, res) => {
            res.json({
                office365: req.user.officeConfig.integrations.office365.enabled,
                googleWorkspace: req.user.officeConfig.integrations.googleWorkspace.enabled
            });
        });
    }

    setupWebSocket() {
        console.log('🔌 Configurando WebSocket...');
        
        this.io.on('connection', (socket) => {
            console.log(`👤 Usuario conectado: ${socket.id}`);
            
            // Autenticación del socket
            socket.on('authenticate', async (token) => {
                try {
                    // Verificar token y obtener usuario
                    // Implementar lógica de autenticación
                    const userId = 'user_id'; // Placeholder
                    
                    this.connectedUsers.set(socket.id, {
                        userId,
                        socket,
                        connectedAt: new Date()
                    });
                    
                    socket.emit('authenticated', { success: true });
                    
                } catch (error) {
                    socket.emit('authentication_error', { error: 'Token inválido' });
                }
            });
            
            // Unirse a sala de proyecto
            socket.on('join_project', (projectId) => {
                socket.join(`project_${projectId}`);
                console.log(`Usuario ${socket.id} se unió al proyecto ${projectId}`);
            });
            
            // Salir de sala de proyecto
            socket.on('leave_project', (projectId) => {
                socket.leave(`project_${projectId}`);
                console.log(`Usuario ${socket.id} salió del proyecto ${projectId}`);
            });
            
            // Chat en tiempo real
            socket.on('project_message', (data) => {
                socket.to(`project_${data.projectId}`).emit('new_message', {
                    ...data,
                    timestamp: new Date()
                });
            });
            
            // Colaboración en tiempo real
            socket.on('project_update', (data) => {
                socket.to(`project_${data.projectId}`).emit('project_updated', {
                    ...data,
                    timestamp: new Date()
                });
            });
            
            // Desconexión
            socket.on('disconnect', () => {
                console.log(`👤 Usuario desconectado: ${socket.id}`);
                this.connectedUsers.delete(socket.id);
            });
        });
        
        console.log('✅ WebSocket configurado');
    }

    setupErrorHandling() {
        // Middleware de manejo de errores
        this.app.use(errorHandler);
        
        // Manejo de errores no capturados
        process.on('uncaughtException', (error) => {
            console.error('❌ Excepción no capturada:', error);
            process.exit(1);
        });
        
        process.on('unhandledRejection', (reason, promise) => {
            console.error('❌ Promise rechazada no manejada:', reason);
            process.exit(1);
        });
        
        // Graceful shutdown
        process.on('SIGTERM', () => {
            console.log('🛑 SIGTERM recibido, cerrando servidor...');
            this.shutdown();
        });
        
        process.on('SIGINT', () => {
            console.log('🛑 SIGINT recibido, cerrando servidor...');
            this.shutdown();
        });
    }

    async initializeDatabase() {
        console.log('🗄️ Inicializando base de datos...');
        
        try {
            await databaseManager.initializeAll();
            console.log('✅ Base de datos inicializada');
        } catch (error) {
            console.error('❌ Error inicializando base de datos:', error);
            throw error;
        }
    }

    async initializeAIModules() {
        console.log('🤖 Inicializando módulos de IA...');
        
        try {
            await this.kodebaenAgent.initialize();
            await this.predictiveEngine.initialize();
            
            console.log('✅ Módulos de IA inicializados');
        } catch (error) {
            console.error('❌ Error inicializando módulos de IA:', error);
            throw error;
        }
    }

    async start() {
        try {
            await this.initialize();
            
            this.server.listen(this.port, () => {
                console.log('');
                console.log('🚀 ===============================================');
                console.log('🚀 KODEBAEN OFFICE IDE SERVER v2.0.0 INICIADO');
                console.log('🚀 ===============================================');
                console.log(`🌐 Servidor corriendo en puerto: ${this.port}`);
                console.log(`🌍 Entorno: ${this.env}`);
                console.log(`📅 Fecha: ${new Date().toLocaleString()}`);
                console.log('🚀 ¡LISTO PARA REVOLUCIONAR EL MUNDO!');
                console.log('🚀 ===============================================');
                console.log('');
            });
            
        } catch (error) {
            console.error('❌ Error iniciando servidor:', error);
            process.exit(1);
        }
    }

    async shutdown() {
        console.log('🛑 Cerrando servidor KODEBAEN...');
        
        try {
            // Cerrar servidor HTTP
            this.server.close(() => {
                console.log('✅ Servidor HTTP cerrado');
            });
            
            // Cerrar conexiones WebSocket
            this.io.close(() => {
                console.log('✅ WebSocket cerrado');
            });
            
            // Cerrar módulos IA
            if (this.kodebaenAgent) {
                await this.kodebaenAgent.shutdown();
            }
            
            if (this.predictiveEngine) {
                await this.predictiveEngine.shutdown();
            }
            
            // Cerrar base de datos
            await databaseManager.closeAll();
            
            console.log('✅ Servidor KODEBAEN cerrado correctamente');
            process.exit(0);
            
        } catch (error) {
            console.error('❌ Error cerrando servidor:', error);
            process.exit(1);
        }
    }
}

// Crear y exportar instancia del servidor
const server = new KodebaenServer();

// Iniciar servidor si este archivo es ejecutado directamente
if (require.main === module) {
    server.start();
}

module.exports = server;