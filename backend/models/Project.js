/**
 * KODEBAEN OFFICE IDE - MODELO DE PROYECTO
 * Desarrollado por: KODEBAEN Team
 */

const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    // Información básica
    name: {
        type: String,
        required: [true, 'El nombre del proyecto es requerido'],
        trim: true,
        maxlength: [100, 'El nombre no puede exceder 100 caracteres']
    },
    
    description: {
        type: String,
        maxlength: [1000, 'La descripción no puede exceder 1000 caracteres'],
        default: ''
    },
    
    // Propietario y colaboradores
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'El proyecto debe tener un propietario']
    },
    
    collaborators: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        role: {
            type: String,
            enum: ['viewer', 'editor', 'admin'],
            default: 'viewer'
        },
        permissions: {
            canEdit: {
                type: Boolean,
                default: false
            },
            canDelete: {
                type: Boolean,
                default: false
            },
            canShare: {
                type: Boolean,
                default: false
            },
            canManageAutomations: {
                type: Boolean,
                default: false
            }
        },
        addedAt: {
            type: Date,
            default: Date.now
        },
        addedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    }],
    
    // Tipo y categoría
    type: {
        type: String,
        enum: ['excel', 'powerpoint', 'word', 'project', 'macro', 'integration', 'dashboard', 'automation'],
        required: [true, 'El tipo de proyecto es requerido']
    },
    
    category: {
        type: String,
        enum: ['finance', 'marketing', 'sales', 'hr', 'operations', 'analytics', 'reporting', 'other'],
        default: 'other'
    },
    
    // Estado del proyecto
    status: {
        type: String,
        enum: ['draft', 'active', 'completed', 'paused', 'archived', 'deleted'],
        default: 'draft'
    },
    
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    
    // Configuración del proyecto
    settings: {
        isPublic: {
            type: Boolean,
            default: false
        },
        allowComments: {
            type: Boolean,
            default: true
        },
        autoSave: {
            type: Boolean,
            default: true
        },
        versionControl: {
            type: Boolean,
            default: true
        },
        backupEnabled: {
            type: Boolean,
            default: true
        },
        notifications: {
            onUpdate: {
                type: Boolean,
                default: true
            },
            onComment: {
                type: Boolean,
                default: true
            },
            onShare: {
                type: Boolean,
                default: true
            }
        }
    },
    
    // Archivos del proyecto
    files: [{
        name: {
            type: String,
            required: true
        },
        originalName: String,
        path: {
            type: String,
            required: true
        },
        size: {
            type: Number,
            required: true
        },
        mimeType: {
            type: String,
            required: true
        },
        type: {
            type: String,
            enum: ['source', 'output', 'template', 'asset', 'backup'],
            default: 'source'
        },
        version: {
            type: Number,
            default: 1
        },
        checksum: String,
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        uploadedAt: {
            type: Date,
            default: Date.now
        },
        lastModified: {
            type: Date,
            default: Date.now
        },
        metadata: {
            sheets: Number, // Para Excel
            slides: Number, // Para PowerPoint
            pages: Number,  // Para Word
            macros: Number, // Para archivos con macros
            charts: Number,
            tables: Number,
            images: Number
        }
    }],
    
    // Automatizaciones asociadas
    automations: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Automation'
    }],
    
    // Templates utilizados
    templates: [{
        templateId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Template'
        },
        appliedAt: {
            type: Date,
            default: Date.now
        },
        appliedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        customizations: mongoose.Schema.Types.Mixed
    }],
    
    // Métricas y estadísticas
    metrics: {
        views: {
            type: Number,
            default: 0
        },
        downloads: {
            type: Number,
            default: 0
        },
        shares: {
            type: Number,
            default: 0
        },
        comments: {
            type: Number,
            default: 0
        },
        automationRuns: {
            type: Number,
            default: 0
        },
        timeSaved: {
            type: Number, // en minutos
            default: 0
        },
        lastActivity: {
            type: Date,
            default: Date.now
        }
    },
    
    // Configuración específica por tipo
    excelConfig: {
        worksheets: [{
            name: String,
            index: Number,
            protected: Boolean,
            visible: Boolean
        }],
        macros: [{
            name: String,
            description: String,
            code: String,
            enabled: Boolean,
            lastRun: Date
        }],
        connections: [{
            name: String,
            type: String, // database, api, file
            connectionString: String,
            refreshInterval: Number
        }]
    },
    
    powerpointConfig: {
        theme: String,
        masterSlides: [{
            name: String,
            layout: String,
            background: String
        }],
        animations: [{
            slideIndex: Number,
            type: String,
            duration: Number,
            delay: Number
        }],
        transitions: [{
            slideIndex: Number,
            type: String,
            duration: Number
        }]
    },
    
    wordConfig: {
        template: String,
        styles: [{
            name: String,
            type: String, // paragraph, character, table
            properties: mongoose.Schema.Types.Mixed
        }],
        sections: [{
            name: String,
            startPage: Number,
            endPage: Number,
            headers: Boolean,
            footers: Boolean
        }],
        mailMerge: {
            enabled: Boolean,
            dataSource: String,
            fields: [String]
        }
    },
    
    // Historial de versiones
    versions: [{
        version: {
            type: Number,
            required: true
        },
        description: String,
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: {
            type: Date,
            default: Date.now
        },
        files: [{
            name: String,
            path: String,
            size: Number,
            checksum: String
        }],
        changes: [{
            type: String, // added, modified, deleted
            file: String,
            description: String
        }]
    }],
    
    // Comentarios y notas
    comments: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        content: {
            type: String,
            required: true,
            maxlength: [1000, 'El comentario no puede exceder 1000 caracteres']
        },
        type: {
            type: String,
            enum: ['comment', 'note', 'suggestion', 'issue'],
            default: 'comment'
        },
        status: {
            type: String,
            enum: ['open', 'resolved', 'closed'],
            default: 'open'
        },
        attachments: [{
            name: String,
            path: String,
            size: Number
        }],
        replies: [{
            userId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            content: String,
            createdAt: {
                type: Date,
                default: Date.now
            }
        }],
        createdAt: {
            type: Date,
            default: Date.now
        },
        updatedAt: {
            type: Date,
            default: Date.now
        }
    }],
    
    // Tags y etiquetas
    tags: [{
        type: String,
        trim: true,
        lowercase: true
    }],
    
    // Fechas importantes
    startDate: Date,
    dueDate: Date,
    completedAt: Date,
    
    // Fechas de auditoría
    createdAt: {
        type: Date,
        default: Date.now
    },
    
    updatedAt: {
        type: Date,
        default: Date.now
    },
    
    lastModified: {
        type: Date,
        default: Date.now
    },
    
    lastAccessedAt: {
        type: Date,
        default: Date.now
    },
    
    deletedAt: Date // Soft delete
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Índices
projectSchema.index({ userId: 1 });
projectSchema.index({ name: 1 });
projectSchema.index({ type: 1 });
projectSchema.index({ category: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ priority: 1 });
projectSchema.index({ createdAt: -1 });
projectSchema.index({ lastModified: -1 });
projectSchema.index({ tags: 1 });
projectSchema.index({ 'collaborators.userId': 1 });
projectSchema.index({ deletedAt: 1 });

// Índices de texto para búsqueda
projectSchema.index({
    name: 'text',
    description: 'text',
    tags: 'text'
});

// Virtuals
projectSchema.virtual('isActive').get(function() {
    return this.status === 'active';
});

projectSchema.virtual('isCompleted').get(function() {
    return this.status === 'completed';
});

projectSchema.virtual('isOverdue').get(function() {
    return this.dueDate && this.dueDate < new Date() && this.status !== 'completed';
});

projectSchema.virtual('totalFiles').get(function() {
    return this.files.length;
});

projectSchema.virtual('totalSize').get(function() {
    return this.files.reduce((total, file) => total + file.size, 0);
});

projectSchema.virtual('currentVersion').get(function() {
    return this.versions.length > 0 ? Math.max(...this.versions.map(v => v.version)) : 1;
});

projectSchema.virtual('collaboratorCount').get(function() {
    return this.collaborators.length;
});

// Middleware pre-save
projectSchema.pre('save', function(next) {
    this.updatedAt = new Date();
    this.lastModified = new Date();
    next();
});

// Middleware pre-find para excluir proyectos eliminados
projectSchema.pre(/^find/, function(next) {
    this.find({ deletedAt: { $exists: false } });
    next();
});

// Métodos de instancia
projectSchema.methods.addCollaborator = function(userId, role = 'viewer', addedBy = null) {
    // Verificar si ya es colaborador
    const existingCollaborator = this.collaborators.find(c => c.userId.toString() === userId.toString());
    if (existingCollaborator) {
        throw new Error('El usuario ya es colaborador de este proyecto');
    }
    
    const permissions = {
        canEdit: ['editor', 'admin'].includes(role),
        canDelete: role === 'admin',
        canShare: ['editor', 'admin'].includes(role),
        canManageAutomations: role === 'admin'
    };
    
    this.collaborators.push({
        userId,
        role,
        permissions,
        addedBy
    });
    
    return this.save();
};

projectSchema.methods.removeCollaborator = function(userId) {
    this.collaborators = this.collaborators.filter(c => c.userId.toString() !== userId.toString());
    return this.save();
};

projectSchema.methods.updateCollaboratorRole = function(userId, newRole) {
    const collaborator = this.collaborators.find(c => c.userId.toString() === userId.toString());
    if (!collaborator) {
        throw new Error('El usuario no es colaborador de este proyecto');
    }
    
    collaborator.role = newRole;
    collaborator.permissions = {
        canEdit: ['editor', 'admin'].includes(newRole),
        canDelete: newRole === 'admin',
        canShare: ['editor', 'admin'].includes(newRole),
        canManageAutomations: newRole === 'admin'
    };
    
    return this.save();
};

projectSchema.methods.canUserAccess = function(userId, action = 'view') {
    // El propietario siempre puede acceder
    if (this.userId.toString() === userId.toString()) {
        return true;
    }
    
    // Verificar colaboradores
    const collaborator = this.collaborators.find(c => c.userId.toString() === userId.toString());
    if (!collaborator) {
        return this.settings.isPublic && action === 'view';
    }
    
    switch (action) {
        case 'view':
            return true;
        case 'edit':
            return collaborator.permissions.canEdit;
        case 'delete':
            return collaborator.permissions.canDelete;
        case 'share':
            return collaborator.permissions.canShare;
        case 'manage_automations':
            return collaborator.permissions.canManageAutomations;
        default:
            return false;
    }
};

projectSchema.methods.addFile = function(fileData) {
    this.files.push({
        ...fileData,
        uploadedAt: new Date(),
        lastModified: new Date()
    });
    
    return this.save();
};

projectSchema.methods.removeFile = function(fileName) {
    this.files = this.files.filter(f => f.name !== fileName);
    return this.save();
};

projectSchema.methods.addComment = function(userId, content, type = 'comment') {
    this.comments.push({
        userId,
        content,
        type,
        createdAt: new Date(),
        updatedAt: new Date()
    });
    
    this.metrics.comments += 1;
    return this.save();
};

projectSchema.methods.addVersion = function(versionData) {
    const newVersion = this.currentVersion + 1;
    
    this.versions.push({
        version: newVersion,
        ...versionData,
        createdAt: new Date()
    });
    
    return this.save();
};

projectSchema.methods.incrementMetric = function(metric, amount = 1) {
    if (this.metrics[metric] !== undefined) {
        this.metrics[metric] += amount;
        this.metrics.lastActivity = new Date();
        return this.save();
    }
    return Promise.resolve(this);
};

projectSchema.methods.updateLastAccess = function() {
    this.lastAccessedAt = new Date();
    this.metrics.lastActivity = new Date();
    return this.save();
};

projectSchema.methods.archive = function() {
    this.status = 'archived';
    return this.save();
};

projectSchema.methods.restore = function() {
    this.status = 'active';
    return this.save();
};

projectSchema.methods.softDelete = function() {
    this.deletedAt = new Date();
    this.status = 'deleted';
    return this.save();
};

projectSchema.methods.duplicate = function(newName, userId) {
    const duplicatedProject = new this.constructor({
        name: newName || `${this.name} (Copia)`,
        description: this.description,
        userId: userId || this.userId,
        type: this.type,
        category: this.category,
        settings: { ...this.settings },
        excelConfig: { ...this.excelConfig },
        powerpointConfig: { ...this.powerpointConfig },
        wordConfig: { ...this.wordConfig },
        tags: [...this.tags]
    });
    
    return duplicatedProject.save();
};

// Métodos estáticos
projectSchema.statics.findByUser = function(userId) {
    return this.find({
        $or: [
            { userId },
            { 'collaborators.userId': userId }
        ]
    });
};

projectSchema.statics.findByType = function(type) {
    return this.find({ type });
};

projectSchema.statics.findByCategory = function(category) {
    return this.find({ category });
};

projectSchema.statics.findActive = function() {
    return this.find({ status: 'active' });
};

projectSchema.statics.findOverdue = function() {
    return this.find({
        dueDate: { $lt: new Date() },
        status: { $ne: 'completed' }
    });
};

projectSchema.statics.searchProjects = function(query, userId = null) {
    const searchCriteria = {
        $text: { $search: query }
    };
    
    if (userId) {
        searchCriteria.$or = [
            { userId },
            { 'collaborators.userId': userId },
            { 'settings.isPublic': true }
        ];
    } else {
        searchCriteria['settings.isPublic'] = true;
    }
    
    return this.find(searchCriteria, { score: { $meta: 'textScore' } })
               .sort({ score: { $meta: 'textScore' } });
};

projectSchema.statics.getStats = async function(userId = null) {
    const matchStage = userId ? { userId } : {};
    
    const stats = await this.aggregate([
        { $match: matchStage },
        {
            $group: {
                _id: null,
                totalProjects: { $sum: 1 },
                activeProjects: {
                    $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
                },
                completedProjects: {
                    $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                },
                totalFiles: { $sum: { $size: '$files' } },
                totalSize: {
                    $sum: {
                        $reduce: {
                            input: '$files',
                            initialValue: 0,
                            in: { $add: ['$$value', '$$this.size'] }
                        }
                    }
                },
                totalViews: { $sum: '$metrics.views' },
                totalDownloads: { $sum: '$metrics.downloads' },
                totalTimeSaved: { $sum: '$metrics.timeSaved' },
                avgCollaborators: { $avg: { $size: '$collaborators' } }
            }
        }
    ]);
    
    return stats[0] || {};
};

projectSchema.statics.getTypeDistribution = async function(userId = null) {
    const matchStage = userId ? { userId } : {};
    
    return this.aggregate([
        { $match: matchStage },
        {
            $group: {
                _id: '$type',
                count: { $sum: 1 },
                avgTimeSaved: { $avg: '$metrics.timeSaved' }
            }
        },
        { $sort: { count: -1 } }
    ]);
};

// Crear el modelo
const Project = mongoose.model('Project', projectSchema);

module.exports = Project;