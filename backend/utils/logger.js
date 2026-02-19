/**
 * KODEBAEN OFFICE IDE - SISTEMA DE LOGGING
 * Desarrollado por: KODEBAEN Team
 */

const fs = require('fs');
const path = require('path');

class KodebaenLogger {
    constructor() {
        this.logDir = path.join(__dirname, '../logs');
        this.ensureLogDirectory();
        
        this.levels = {
            ERROR: 0,
            WARN: 1,
            INFO: 2,
            DEBUG: 3
        };
        
        this.colors = {
            ERROR: '\x1b[31m', // Rojo
            WARN: '\x1b[33m',  // Amarillo
            INFO: '\x1b[36m',  // Cian
            DEBUG: '\x1b[37m', // Blanco
            RESET: '\x1b[0m'
        };
        
        this.currentLevel = process.env.LOG_LEVEL || 'INFO';
    }
    
    ensureLogDirectory() {
        if (!fs.existsSync(this.logDir)) {
            fs.mkdirSync(this.logDir, { recursive: true });
        }
    }
    
    shouldLog(level) {
        return this.levels[level] <= this.levels[this.currentLevel];
    }
    
    formatMessage(level, message, data = {}) {
        const timestamp = new Date().toISOString();
        const logEntry = {
            timestamp,
            level,
            message,
            ...data
        };
        
        return {
            console: `${this.colors[level]}[${timestamp}] ${level}: ${message}${this.colors.RESET}`,
            file: JSON.stringify(logEntry)
        };
    }
    
    writeToFile(level, formattedMessage) {
        const date = new Date().toISOString().split('T')[0];
        const filename = `kodebaen-${date}.log`;
        const filepath = path.join(this.logDir, filename);
        
        const logLine = formattedMessage + '\n';
        
        fs.appendFile(filepath, logLine, (err) => {
            if (err) {
                console.error('Error escribiendo al archivo de log:', err);
            }
        });
        
        // También escribir a archivo de errores si es error
        if (level === 'ERROR') {
            const errorFilename = `kodebaen-errors-${date}.log`;
            const errorFilepath = path.join(this.logDir, errorFilename);
            
            fs.appendFile(errorFilepath, logLine, (err) => {
                if (err) {
                    console.error('Error escribiendo al archivo de errores:', err);
                }
            });
        }
    }
    
    log(level, message, data = {}) {
        if (!this.shouldLog(level)) {
            return;
        }
        
        const formatted = this.formatMessage(level, message, data);
        
        // Log a consola
        console.log(formatted.console);
        
        // Log a archivo
        this.writeToFile(level, formatted.file);
    }
    
    error(message, data = {}) {
        this.log('ERROR', message, data);
    }
    
    warn(message, data = {}) {
        this.log('WARN', message, data);
    }
    
    info(message, data = {}) {
        this.log('INFO', message, data);
    }
    
    debug(message, data = {}) {
        this.log('DEBUG', message, data);
    }
    
    // Método especial para errores de aplicación
    logError(error, context = {}) {
        const errorData = {
            name: error.name,
            message: error.message,
            stack: error.stack,
            ...context
        };
        
        this.error('Application Error', errorData);
    }
    
    // Método para logging de performance
    logPerformance(operation, duration, data = {}) {
        this.info(`Performance: ${operation}`, {
            duration: `${duration}ms`,
            ...data
        });
    }
    
    // Método para logging de seguridad
    logSecurity(event, data = {}) {
        this.warn(`Security Event: ${event}`, {
            timestamp: new Date().toISOString(),
            ...data
        });
    }
    
    // Método para logging de base de datos
    logDatabase(operation, data = {}) {
        this.debug(`Database: ${operation}`, data);
    }
    
    // Método para logging de API
    logAPI(method, endpoint, statusCode, duration, data = {}) {
        const level = statusCode >= 400 ? 'WARN' : 'INFO';
        this.log(level, `API: ${method} ${endpoint}`, {
            statusCode,
            duration: `${duration}ms`,
            ...data
        });
    }
    
    // Método para limpiar logs antiguos
    cleanOldLogs(daysToKeep = 30) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
        
        fs.readdir(this.logDir, (err, files) => {
            if (err) {
                this.error('Error leyendo directorio de logs', { error: err.message });
                return;
            }
            
            files.forEach(file => {
                const filepath = path.join(this.logDir, file);
                
                fs.stat(filepath, (err, stats) => {
                    if (err) {
                        this.error('Error obteniendo stats del archivo', { file, error: err.message });
                        return;
                    }
                    
                    if (stats.mtime < cutoffDate) {
                        fs.unlink(filepath, (err) => {
                            if (err) {
                                this.error('Error eliminando archivo de log antiguo', { file, error: err.message });
                            } else {
                                this.info('Archivo de log antiguo eliminado', { file });
                            }
                        });
                    }
                });
            });
        });
    }
    
    // Método para obtener estadísticas de logs
    getLogStats(callback) {
        fs.readdir(this.logDir, (err, files) => {
            if (err) {
                return callback(err, null);
            }
            
            const stats = {
                totalFiles: files.length,
                files: [],
                totalSize: 0
            };
            
            let processed = 0;
            
            if (files.length === 0) {
                return callback(null, stats);
            }
            
            files.forEach(file => {
                const filepath = path.join(this.logDir, file);
                
                fs.stat(filepath, (err, fileStat) => {
                    processed++;
                    
                    if (!err) {
                        stats.files.push({
                            name: file,
                            size: fileStat.size,
                            created: fileStat.birthtime,
                            modified: fileStat.mtime
                        });
                        stats.totalSize += fileStat.size;
                    }
                    
                    if (processed === files.length) {
                        callback(null, stats);
                    }
                });
            });
        });
    }
}

// Crear instancia singleton
const logger = new KodebaenLogger();

// Limpiar logs antiguos al iniciar
logger.cleanOldLogs();

// Programar limpieza diaria
setInterval(() => {
    logger.cleanOldLogs();
}, 24 * 60 * 60 * 1000); // 24 horas

module.exports = logger;