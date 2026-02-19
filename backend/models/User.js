/**
 * KODEBAEN OFFICE IDE - MODELO DE USUARIO
 * Desarrollado por: KODEBAEN Team
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
    // Información básica
    username: {
        type: String,
        required: [true, 'El nombre de usuario es requerido'],
        unique: true,
        trim: true,
        minlength: [3, 'El nombre de usuario debe tener al menos 3 caracteres'],
        maxlength: [30, 'El nombre de usuario no puede exceder 30 caracteres'],
        match: [/^[a-zA-Z0-9_]+$/, 'El nombre de usuario solo puede contener letras, números y guiones bajos']
    },
    
    email: {
        type: String,
        required: [true, 'El email es requerido'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Por favor ingresa un email válido']
    },
    
    password: {
        type: String,
        required: [true, 'La contraseña es requerida'],
        minlength: [8, 'La contraseña debe tener al menos 8 caracteres'],
        select: false // No incluir en consultas por defecto
    },
    
    firstName: {
        type: String,
        required: [true, 'El nombre es requerido'],
        trim: true,
        maxlength: [50, 'El nombre no puede exceder 50 caracteres']
    },
    
    lastName: {
        type: String,
        required: [true, 'El apellido es requerido'],
        trim: true,
        maxlength: [50, 'El apellido no puede exceder 50 caracteres']
    },
    
    // Información del perfil
    avatar: {
        type: String,
        default: null
    },
    
    bio: {
        type: String,
        maxlength: [500, 'La biografía no puede exceder 500 caracteres'],
        default: ''
    },
    
    company: {
        type: String,
        maxlength: [100, 'El nombre de la empresa no puede exceder 100 caracteres'],
        default: ''
    },
    
    position: {
        type: String,
        maxlength: [100, 'El cargo no puede exceder 100 caracteres'],
        default: ''
    },
    
    // Configuración de cuenta
    role: {
        type: String,
        enum: ['user', 'premium', 'admin', 'superadmin'],
        default: 'user'
    },
    
    status: {
        type: String,
        enum: ['active', 'inactive', 'suspended', 'pending'],
        default: 'pending'
    },
    
    // Verificación
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    
    emailVerificationToken: {
        type: String,
        select: false
    },
    
    emailVerificationExpires: {
        type: Date,
        select: false
    },
    
    // Recuperación de contraseña
    passwordResetToken: {
        type: String,
        select: false
    },
    
    passwordResetExpires: {
        type: Date,
        select: false
    },
    
    passwordChangedAt: {
        type: Date,
        select: false
    },
    
    // Configuraciones del usuario
    preferences: {
        theme: {
            type: String,
            enum: ['light', 'dark', 'auto'],
            default: 'auto'
        },
        language: {
            type: String,
            enum: ['es', 'en', 'fr', 'de', 'pt'],
            default: 'es'
        },
        timezone: {
            type: String,
            default: 'America/Mexico_City'
        },
        notifications: {
            email: {
                type: Boolean,
                default: true
            },
            push: {
                type: Boolean,
                default: true
            },
            desktop: {
                type: Boolean,
                default: false
            }
        },
        privacy: {
            profileVisible: {
                type: Boolean,
                default: true
            },
            showActivity: {
                type: Boolean,
                default: true
            }
        }
    },
    
    // Configuración de Office
    officeConfig: {
        defaultApps: [{
            type: String,
            enum: ['excel', 'powerpoint', 'word', 'outlook', 'teams']
        }],
        integrations: {
            office365: {
                enabled: {
                    type: Boolean,
                    default: false
                },
                tenantId: String,
                clientId: String,
                refreshToken: {
                    type: String,
                    select: false
                }
            },
            googleWorkspace: {
                enabled: {
                    type: Boolean,
                    default: false
                },
                refreshToken: {
                    type: String,
                    select: false
                }
            }
        },
        macroSettings: {
            autoExecute: {
                type: Boolean,
                default: false
            },
            trustedSources: [String],
            securityLevel: {
                type: String,
                enum: ['low', 'medium', 'high'],
                default: 'medium'
            }
        }
    },
    
    // Estadísticas del usuario
    stats: {
        projectsCreated: {
            type: Number,
            default: 0
        },
        automationsCreated: {
            type: Number,
            default: 0
        },
        templatesUsed: {
            type: Number,
            default: 0
        },
        timeSaved: {
            type: Number, // en minutos
            default: 0
        },
        lastActiveAt: {
            type: Date,
            default: Date.now
        },
        totalSessions: {
            type: Number,
            default: 0
        },
        averageSessionDuration: {
            type: Number, // en minutos
            default: 0
        }
    },
    
    // Suscripción
    subscription: {
        plan: {
            type: String,
            enum: ['free', 'basic', 'premium', 'enterprise'],
            default: 'free'
        },
        status: {
            type: String,
            enum: ['active', 'canceled', 'expired', 'trial'],
            default: 'trial'
        },
        startDate: {
            type: Date,
            default: Date.now
        },
        endDate: Date,
        autoRenew: {
            type: Boolean,
            default: true
        },
        paymentMethod: {
            type: String,
            select: false
        }
    },
    
    // Límites y cuotas
    limits: {
        projects: {
            type: Number,
            default: 5
        },
        automations: {
            type: Number,
            default: 10
        },
        storage: {
            type: Number, // en MB
            default: 100
        },
        apiCalls: {
            type: Number,
            default: 1000
        }
    },
    
    // Tokens de acceso
    tokens: [{
        token: {
            type: String,
            required: true
        },
        type: {
            type: String,
            enum: ['auth', 'refresh', 'api'],
            required: true
        },
        expiresAt: {
            type: Date,
            required: true
        },
        createdAt: {
            type: Date,
            default: Date.now
        },
        lastUsed: Date,
        deviceInfo: {
            userAgent: String,
            ip: String,
            location: String
        }
    }],
    
    // Actividad reciente
    recentActivity: [{
        action: {
            type: String,
            required: true
        },
        resource: {
            type: String,
            required: true
        },
        resourceId: String,
        metadata: mongoose.Schema.Types.Mixed,
        timestamp: {
            type: Date,
            default: Date.now
        }
    }],
    
    // Fechas de auditoría
    createdAt: {
        type: Date,
        default: Date.now
    },
    
    updatedAt: {
        type: Date,
        default: Date.now
    },
    
    lastLoginAt: Date,
    
    deletedAt: Date // Soft delete
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Índices
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ status: 1 });
userSchema.index({ role: 1 });
userSchema.index({ 'subscription.plan': 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ lastLoginAt: -1 });
userSchema.index({ deletedAt: 1 });

// Virtuals
userSchema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.lastName}`;
});

userSchema.virtual('isActive').get(function() {
    return this.status === 'active';
});

userSchema.virtual('isPremium').get(function() {
    return ['premium', 'enterprise'].includes(this.subscription.plan);
});

userSchema.virtual('storageUsed').get(function() {
    // Esto se calcularía dinámicamente en una implementación real
    return 0;
});

// Middleware pre-save
userSchema.pre('save', async function(next) {
    // Hash password si fue modificada
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 12);
        this.passwordChangedAt = new Date();
    }
    
    // Actualizar updatedAt
    this.updatedAt = new Date();
    
    next();
});

// Middleware pre-find para excluir usuarios eliminados
userSchema.pre(/^find/, function(next) {
    this.find({ deletedAt: { $exists: false } });
    next();
});

// Métodos de instancia
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.generateAuthToken = function() {
    const payload = {
        id: this._id,
        username: this.username,
        email: this.email,
        role: this.role
    };
    
    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
};

userSchema.methods.generateRefreshToken = function() {
    const payload = {
        id: this._id,
        type: 'refresh'
    };
    
    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d'
    });
};

userSchema.methods.addToken = function(token, type = 'auth', expiresIn = '7d') {
    const expiresAt = new Date();
    
    switch (expiresIn) {
        case '1h':
            expiresAt.setHours(expiresAt.getHours() + 1);
            break;
        case '1d':
            expiresAt.setDate(expiresAt.getDate() + 1);
            break;
        case '7d':
            expiresAt.setDate(expiresAt.getDate() + 7);
            break;
        case '30d':
            expiresAt.setDate(expiresAt.getDate() + 30);
            break;
        default:
            expiresAt.setDate(expiresAt.getDate() + 7);
    }
    
    this.tokens.push({
        token,
        type,
        expiresAt
    });
    
    // Limpiar tokens expirados
    this.tokens = this.tokens.filter(t => t.expiresAt > new Date());
    
    return this.save();
};

userSchema.methods.removeToken = function(token) {
    this.tokens = this.tokens.filter(t => t.token !== token);
    return this.save();
};

userSchema.methods.addActivity = function(action, resource, resourceId = null, metadata = {}) {
    this.recentActivity.unshift({
        action,
        resource,
        resourceId,
        metadata,
        timestamp: new Date()
    });
    
    // Mantener solo las últimas 50 actividades
    if (this.recentActivity.length > 50) {
        this.recentActivity = this.recentActivity.slice(0, 50);
    }
    
    return this.save();
};

userSchema.methods.updateStats = function(statType, increment = 1) {
    if (this.stats[statType] !== undefined) {
        this.stats[statType] += increment;
        this.stats.lastActiveAt = new Date();
        return this.save();
    }
    return Promise.resolve(this);
};

userSchema.methods.canCreateProject = function() {
    return this.stats.projectsCreated < this.limits.projects;
};

userSchema.methods.canCreateAutomation = function() {
    return this.stats.automationsCreated < this.limits.automations;
};

userSchema.methods.hasStorageSpace = function(sizeInMB) {
    return (this.storageUsed + sizeInMB) <= this.limits.storage;
};

userSchema.methods.softDelete = function() {
    this.deletedAt = new Date();
    this.status = 'inactive';
    return this.save();
};

userSchema.methods.restore = function() {
    this.deletedAt = undefined;
    this.status = 'active';
    return this.save();
};

// Métodos estáticos
userSchema.statics.findByEmail = function(email) {
    return this.findOne({ email: email.toLowerCase() });
};

userSchema.statics.findByUsername = function(username) {
    return this.findOne({ username });
};

userSchema.statics.findActive = function() {
    return this.find({ status: 'active' });
};

userSchema.statics.findPremium = function() {
    return this.find({ 'subscription.plan': { $in: ['premium', 'enterprise'] } });
};

userSchema.statics.getStats = async function() {
    const stats = await this.aggregate([
        {
            $group: {
                _id: null,
                totalUsers: { $sum: 1 },
                activeUsers: {
                    $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
                },
                premiumUsers: {
                    $sum: { 
                        $cond: [
                            { $in: ['$subscription.plan', ['premium', 'enterprise']] }, 
                            1, 
                            0
                        ] 
                    }
                },
                avgProjectsPerUser: { $avg: '$stats.projectsCreated' },
                avgAutomationsPerUser: { $avg: '$stats.automationsCreated' },
                totalTimeSaved: { $sum: '$stats.timeSaved' }
            }
        }
    ]);
    
    return stats[0] || {};
};

// Crear el modelo
const User = mongoose.model('User', userSchema);

module.exports = User;