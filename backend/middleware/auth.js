/**
 * KODEBAEN OFFICE IDE - MIDDLEWARE DE AUTENTICACIÓN
 * Desarrollado por: KODEBAEN Team
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { _logInternalMessage } = require('../utils/logger');

/**
 * Middleware de autenticación JWT
 */
const authMiddleware = async (req, res, next) => {
    try {
        // Obtener token del header
        const authHeader = req.header('Authorization');
        
        if (!authHeader) {
            return res.status(401).json({
                error: 'Token de acceso requerido',
                code: 'NO_TOKEN'
            });
        }
        
        // Verificar formato del token
        const token = authHeader.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({
                error: 'Formato de token inválido',
                code: 'INVALID_TOKEN_FORMAT'
            });
        }
        
        // Verificar y decodificar token
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (jwtError) {
            let errorCode = 'INVALID_TOKEN';
            let errorMessage = 'Token inválido';
            
            if (jwtError.name === 'TokenExpiredError') {
                errorCode = 'TOKEN_EXPIRED';
                errorMessage = 'Token expirado';
            } else if (jwtError.name === 'JsonWebTokenError') {
                errorCode = 'MALFORMED_TOKEN';
                errorMessage = 'Token malformado';
            }
            
            return res.status(401).json({
                error: errorMessage,
                code: errorCode
            });
        }
        
        // Buscar usuario
        const user = await User.findById(decoded.id);
        
        if (!user) {
            return res.status(401).json({
                error: 'Usuario no encontrado',
                code: 'USER_NOT_FOUND'
            });
        }
        
        // Verificar estado del usuario
        if (user.status !== 'active') {
            return res.status(401).json({
                error: 'Cuenta no activa',
                code: 'ACCOUNT_INACTIVE'
            });
        }
        
        // Verificar si el token está en la lista de tokens válidos
        const tokenExists = user.tokens.some(t => 
            t.token === token && 
            t.expiresAt > new Date() && 
            t.type === 'auth'
        );
        
        if (!tokenExists) {
            return res.status(401).json({
                error: 'Token no válido o expirado',
                code: 'TOKEN_INVALID'
            });
        }
        
        // Actualizar último uso del token
        const tokenDoc = user.tokens.find(t => t.token === token);
        if (tokenDoc) {
            tokenDoc.lastUsed = new Date();
            await user.save();
        }
        
        // Agregar usuario y token al request
        req.user = user;
        req.token = token;
        req.userId = user._id;
        
        next();
        
    } catch (error) {
        console.error('Error en middleware de autenticación:', error);
        res.status(500).json({
            error: 'Error interno del servidor',
            code: 'INTERNAL_ERROR'
        });
    }
};

/**
 * Middleware para verificar roles específicos
 */
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'Autenticación requerida',
                code: 'AUTH_REQUIRED'
            });
        }
        
        const userRole = req.user.role;
        const allowedRoles = Array.isArray(roles) ? roles : [roles];
        
        if (!allowedRoles.includes(userRole)) {
            return res.status(403).json({
                error: 'Permisos insuficientes',
                code: 'INSUFFICIENT_PERMISSIONS',
                required: allowedRoles,
                current: userRole
            });
        }
        
        next();
    };
};

/**
 * Middleware para verificar suscripción premium
 */
const requirePremium = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            error: 'Autenticación requerida',
            code: 'AUTH_REQUIRED'
        });
    }
    
    const isPremium = ['premium', 'enterprise'].includes(req.user.subscription.plan);
    
    if (!isPremium) {
        return res.status(403).json({
            error: 'Suscripción premium requerida',
            code: 'PREMIUM_REQUIRED',
            currentPlan: req.user.subscription.plan
        });
    }
    
    next();
};

/**
 * Middleware opcional de autenticación (no falla si no hay token)
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');
        
        if (!authHeader) {
            return next();
        }
        
        const token = authHeader.replace('Bearer ', '');
        
        if (!token) {
            return next();
        }
        
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id);
            
            if (user && user.status === 'active') {
                req.user = user;
                req.token = token;
                req.userId = user._id;
            }
        } catch (jwtError) {
            // Ignorar errores de JWT en autenticación opcional
        }
        
        next();
        
    } catch (error) {
        console.error('Error en middleware de autenticación opcional:', error);
        next(); // Continuar sin autenticación
    }
};

/**
 * Middleware para verificar límites de API
 */
const checkApiLimits = async (req, res, next) => {
    if (!req.user) {
        return next();
    }
    
    try {
        // Verificar límites de llamadas API
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        // Aquí implementarías la lógica de conteo de API calls
        // Por simplicidad, asumimos que está dentro de los límites
        
        next();
        
    } catch (error) {
        console.error('Error verificando límites de API:', error);
        res.status(500).json({
            error: 'Error verificando límites',
            code: 'LIMIT_CHECK_ERROR'
        });
    }
};

/**
 * Middleware para logging de actividad
 */
const logActivity = (action) => {
    return async (req, res, next) => {
        if (req.user) {
            try {
                await req.user.addActivity(action, req.path, req.params.id, {
                    method: req.method,
                    ip: req.ip,
                    userAgent: req.get('User-Agent')
                });
            } catch (error) {
                console.error('Error logging activity:', error);
            }
        }
        next();
    };
};

/**
 * Middleware para verificar ownership de recursos
 */
const checkOwnership = (Model, paramName = 'id') => {
    return async (req, res, next) => {
        try {
            const resourceId = req.params[paramName];
            const resource = await Model.findById(resourceId);
            
            if (!resource) {
                return res.status(404).json({
                    error: 'Recurso no encontrado',
                    code: 'RESOURCE_NOT_FOUND'
                });
            }
            
            // Verificar si el usuario es propietario o tiene permisos
            const hasAccess = resource.userId?.toString() === req.user._id.toString() ||
                             (resource.canUserAccess && resource.canUserAccess(req.user._id)) ||
                             ['admin', 'superadmin'].includes(req.user.role);
            
            if (!hasAccess) {
                return res.status(403).json({
                    error: 'No tienes permisos para acceder a este recurso',
                    code: 'ACCESS_DENIED'
                });
            }
            
            req.resource = resource;
            next();
            
        } catch (error) {
            console.error('Error verificando ownership:', error);
            res.status(500).json({
                error: 'Error verificando permisos',
                code: 'PERMISSION_CHECK_ERROR'
            });
        }
    };
};

/**
 * Middleware para validar límites de recursos
 */
const checkResourceLimits = (resourceType) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'Autenticación requerida',
                code: 'AUTH_REQUIRED'
            });
        }
        
        let canCreate = true;
        let limitType = '';
        
        switch (resourceType) {
            case 'project':
                canCreate = req.user.canCreateProject();
                limitType = 'proyectos';
                break;
            case 'automation':
                canCreate = req.user.canCreateAutomation();
                limitType = 'automatizaciones';
                break;
            default:
                return next();
        }
        
        if (!canCreate) {
            return res.status(403).json({
                error: `Has alcanzado el límite de ${limitType} para tu plan`,
                code: 'RESOURCE_LIMIT_EXCEEDED',
                resourceType,
                currentPlan: req.user.subscription.plan
            });
        }
        
        next();
    };
};

/**
 * Middleware para verificar storage disponible
 */
const checkStorageLimit = (req, res, next) => {
    if (!req.user) {
        return next();
    }
    
    // Calcular tamaño de archivos subidos
    let totalSize = 0;
    if (req.files) {
        if (Array.isArray(req.files)) {
            totalSize = req.files.reduce((sum, file) => sum + file.size, 0);
        } else {
            totalSize = req.files.size || 0;
        }
    }
    
    const sizeInMB = totalSize / (1024 * 1024);
    
    if (!req.user.hasStorageSpace(sizeInMB)) {
        return res.status(413).json({
            error: 'Espacio de almacenamiento insuficiente',
            code: 'STORAGE_LIMIT_EXCEEDED',
            required: sizeInMB,
            available: req.user.limits.storage - req.user.storageUsed
        });
    }
    
    next();
};

module.exports = {
    authMiddleware,
    requireRole,
    requirePremium,
    optionalAuth,
    checkApiLimits,
    logActivity,
    checkOwnership,
    checkResourceLimits,
    checkStorageLimit
};