/**
 * KODEBAEN OFFICE IDE - MIDDLEWARE DE MANEJO DE ERRORES
 * Desarrollado por: KODEBAEN Team
 */

const logger = require('../utils/logger');

/**
 * Middleware principal de manejo de errores
 */
const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    // Log del error
    console.error('❌ Error capturado:', err);

    // Error de validación de Mongoose
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message).join(', ');
        error = {
            message,
            statusCode: 400,
            code: 'VALIDATION_ERROR'
        };
    }

    // Error de duplicado de Mongoose
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        const message = `El ${field} ya existe`;
        error = {
            message,
            statusCode: 400,
            code: 'DUPLICATE_FIELD'
        };
    }

    // Error de ObjectId inválido de Mongoose
    if (err.name === 'CastError') {
        const message = 'ID de recurso inválido';
        error = {
            message,
            statusCode: 400,
            code: 'INVALID_RESOURCE_ID'
        };
    }

    // Error de JWT
    if (err.name === 'JsonWebTokenError') {
        const message = 'Token inválido';
        error = {
            message,
            statusCode: 401,
            code: 'INVALID_TOKEN'
        };
    }

    // Error de token expirado
    if (err.name === 'TokenExpiredError') {
        const message = 'Token expirado';
        error = {
            message,
            statusCode: 401,
            code: 'TOKEN_EXPIRED'
        };
    }

    // Error de multer (archivos)
    if (err.code === 'LIMIT_FILE_SIZE') {
        const message = 'Archivo demasiado grande';
        error = {
            message,
            statusCode: 413,
            code: 'FILE_TOO_LARGE'
        };
    }

    if (err.code === 'LIMIT_FILE_COUNT') {
        const message = 'Demasiados archivos';
        error = {
            message,
            statusCode: 413,
            code: 'TOO_MANY_FILES'
        };
    }

    // Error de conexión a base de datos
    if (err.name === 'MongoNetworkError' || err.name === 'MongoTimeoutError') {
        const message = 'Error de conexión a la base de datos';
        error = {
            message,
            statusCode: 503,
            code: 'DATABASE_CONNECTION_ERROR'
        };
    }

    // Error de sintaxis JSON
    if (err.type === 'entity.parse.failed') {
        const message = 'JSON inválido en el cuerpo de la solicitud';
        error = {
            message,
            statusCode: 400,
            code: 'INVALID_JSON'
        };
    }

    // Error de payload demasiado grande
    if (err.type === 'entity.too.large') {
        const message = 'Payload demasiado grande';
        error = {
            message,
            statusCode: 413,
            code: 'PAYLOAD_TOO_LARGE'
        };
    }

    // Respuesta de error
    const response = {
        success: false,
        error: error.message || 'Error interno del servidor',
        code: error.code || 'INTERNAL_ERROR',
        ...(process.env.NODE_ENV === 'development' && {
            stack: err.stack,
            details: err
        })
    };

    // Agregar información adicional según el tipo de error
    if (error.code === 'VALIDATION_ERROR' && err.errors) {
        response.validationErrors = Object.keys(err.errors).map(field => ({
            field,
            message: err.errors[field].message,
            value: err.errors[field].value
        }));
    }

    if (error.code === 'DUPLICATE_FIELD' && err.keyValue) {
        response.duplicateField = Object.keys(err.keyValue)[0];
        response.duplicateValue = Object.values(err.keyValue)[0];
    }

    // Log estructurado del error
    logger.error('Error Handler', {
        error: error.message,
        code: error.code,
        statusCode: error.statusCode || 500,
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        userId: req.user?.id,
        timestamp: new Date().toISOString(),
        ...(process.env.NODE_ENV === 'development' && {
            stack: err.stack
        })
    });

    res.status(error.statusCode || 500).json(response);
};

/**
 * Middleware para manejar rutas no encontradas
 */
const notFoundHandler = (req, res, next) => {
    const message = `Ruta ${req.originalUrl} no encontrada`;
    
    logger.warn('Route Not Found', {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString()
    });

    res.status(404).json({
        success: false,
        error: message,
        code: 'ROUTE_NOT_FOUND'
    });
};

/**
 * Wrapper para funciones async que maneja errores automáticamente
 */
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Middleware para validar Content-Type
 */
const validateContentType = (expectedTypes = ['application/json']) => {
    return (req, res, next) => {
        if (req.method === 'GET' || req.method === 'DELETE') {
            return next();
        }

        const contentType = req.get('Content-Type');
        
        if (!contentType) {
            return res.status(400).json({
                success: false,
                error: 'Content-Type header requerido',
                code: 'MISSING_CONTENT_TYPE'
            });
        }

        const isValidType = expectedTypes.some(type => 
            contentType.includes(type)
        );

        if (!isValidType) {
            return res.status(415).json({
                success: false,
                error: `Content-Type no soportado. Esperado: ${expectedTypes.join(', ')}`,
                code: 'UNSUPPORTED_MEDIA_TYPE',
                received: contentType,
                expected: expectedTypes
            });
        }

        next();
    };
};

/**
 * Middleware para timeout de requests
 */
const requestTimeout = (timeoutMs = 30000) => {
    return (req, res, next) => {
        const timeout = setTimeout(() => {
            if (!res.headersSent) {
                logger.warn('Request Timeout', {
                    method: req.method,
                    url: req.originalUrl,
                    timeout: timeoutMs,
                    ip: req.ip,
                    timestamp: new Date().toISOString()
                });

                res.status(408).json({
                    success: false,
                    error: 'Tiempo de espera agotado',
                    code: 'REQUEST_TIMEOUT',
                    timeout: timeoutMs
                });
            }
        }, timeoutMs);

        res.on('finish', () => {
            clearTimeout(timeout);
        });

        res.on('close', () => {
            clearTimeout(timeout);
        });

        next();
    };
};

/**
 * Middleware para sanitizar entrada
 */
const sanitizeInput = (req, res, next) => {
    // Función para sanitizar recursivamente
    const sanitize = (obj) => {
        if (typeof obj === 'string') {
            // Remover caracteres peligrosos
            return obj.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                     .replace(/javascript:/gi, '')
                     .replace(/on\w+\s*=/gi, '');
        }
        
        if (Array.isArray(obj)) {
            return obj.map(sanitize);
        }
        
        if (obj && typeof obj === 'object') {
            const sanitized = {};
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    sanitized[key] = sanitize(obj[key]);
                }
            }
            return sanitized;
        }
        
        return obj;
    };

    // Sanitizar body, query y params
    if (req.body) {
        req.body = sanitize(req.body);
    }
    
    if (req.query) {
        req.query = sanitize(req.query);
    }
    
    if (req.params) {
        req.params = sanitize(req.params);
    }

    next();
};

/**
 * Middleware para logging de requests
 */
const requestLogger = (req, res, next) => {
    const start = Date.now();
    
    // Log de request entrante
    logger.info('Incoming Request', {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        userId: req.user?.id,
        timestamp: new Date().toISOString()
    });

    // Override del método end para capturar la respuesta
    const originalEnd = res.end;
    res.end = function(chunk, encoding) {
        const duration = Date.now() - start;
        
        // Log de response
        logger.info('Request Completed', {
            method: req.method,
            url: req.originalUrl,
            statusCode: res.statusCode,
            duration: `${duration}ms`,
            ip: req.ip,
            userId: req.user?.id,
            timestamp: new Date().toISOString()
        });

        originalEnd.call(this, chunk, encoding);
    };

    next();
};

/**
 * Middleware para validar headers requeridos
 */
const validateHeaders = (requiredHeaders = []) => {
    return (req, res, next) => {
        const missingHeaders = [];
        
        requiredHeaders.forEach(header => {
            if (!req.get(header)) {
                missingHeaders.push(header);
            }
        });

        if (missingHeaders.length > 0) {
            return res.status(400).json({
                success: false,
                error: 'Headers requeridos faltantes',
                code: 'MISSING_HEADERS',
                missingHeaders
            });
        }

        next();
    };
};

/**
 * Middleware para CORS personalizado
 */
const corsHandler = (options = {}) => {
    const defaultOptions = {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
        credentials: true
    };

    const corsOptions = { ...defaultOptions, ...options };

    return (req, res, next) => {
        const origin = req.get('Origin');
        
        // Verificar origen permitido
        if (corsOptions.origin === '*' || corsOptions.origin === origin) {
            res.header('Access-Control-Allow-Origin', origin || '*');
        }

        res.header('Access-Control-Allow-Methods', corsOptions.methods.join(', '));
        res.header('Access-Control-Allow-Headers', corsOptions.allowedHeaders.join(', '));
        
        if (corsOptions.credentials) {
            res.header('Access-Control-Allow-Credentials', 'true');
        }

        // Responder a preflight requests
        if (req.method === 'OPTIONS') {
            return res.status(200).end();
        }

        next();
    };
};

module.exports = {
    errorHandler,
    notFoundHandler,
    asyncHandler,
    validateContentType,
    requestTimeout,
    sanitizeInput,
    requestLogger,
    validateHeaders,
    corsHandler
};