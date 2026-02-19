/**
 * KODEBAEN OFFICE IDE - CONFIGURACIÓN DE BASE DE DATOS
 * Desarrollado por: KODEBAEN Team
 * 
 * Configuración para MongoDB, Redis y otras bases de datos
 */

const mongoose = require('mongoose');
const redis = require('redis');
const { Pool } = require('pg');

class DatabaseManager {
    constructor() {
        this.mongodb = null;
        this.redis = null;
        this.postgres = null;
        
        this.config = {
            mongodb: {
                uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/kodebaen_office_ide',
                options: {
                    useNewUrlParser: true,
                    useUnifiedTopology: true,
                    maxPoolSize: 10,
                    serverSelectionTimeoutMS: 5000,
                    socketTimeoutMS: 45000,
                    bufferMaxEntries: 0,
                    bufferCommands: false
                }
            },
            redis: {
                host: process.env.REDIS_HOST || 'localhost',
                port: process.env.REDIS_PORT || 6379,
                password: process.env.REDIS_PASSWORD || null,
                db: process.env.REDIS_DB || 0,
                retryDelayOnFailover: 100,
                enableReadyCheck: true,
                maxRetriesPerRequest: 3
            },
            postgres: {
                host: process.env.POSTGRES_HOST || 'localhost',
                port: process.env.POSTGRES_PORT || 5432,
                database: process.env.POSTGRES_DB || 'kodebaen_analytics',
                user: process.env.POSTGRES_USER || 'kodebaen',
                password: process.env.POSTGRES_PASSWORD || 'kodebaen123',
                max: 20,
                idleTimeoutMillis: 30000,
                connectionTimeoutMillis: 2000
            }
        };
        
        console.log('🗄️ Database Manager inicializado');
    }

    async connectMongoDB() {
        try {
            console.log('📊 Conectando a MongoDB...');
            
            this.mongodb = await mongoose.connect(this.config.mongodb.uri, this.config.mongodb.options);
            
            // Event listeners
            mongoose.connection.on('connected', () => {
                console.log('✅ MongoDB conectado exitosamente');
            });
            
            mongoose.connection.on('error', (err) => {
                console.error('❌ Error en MongoDB:', err);
            });
            
            mongoose.connection.on('disconnected', () => {
                console.log('⚠️ MongoDB desconectado');
            });
            
            // Graceful shutdown
            process.on('SIGINT', async () => {
                await mongoose.connection.close();
                console.log('🛑 Conexión MongoDB cerrada por terminación de aplicación');
                process.exit(0);
            });
            
            return this.mongodb;
            
        } catch (error) {
            console.error('❌ Error conectando a MongoDB:', error);
            throw error;
        }
    }

    async connectRedis() {
        try {
            console.log('🔴 Conectando a Redis...');
            
            this.redis = redis.createClient(this.config.redis);
            
            this.redis.on('connect', () => {
                console.log('✅ Redis conectado exitosamente');
            });
            
            this.redis.on('error', (err) => {
                console.error('❌ Error en Redis:', err);
            });
            
            this.redis.on('ready', () => {
                console.log('🚀 Redis listo para usar');
            });
            
            this.redis.on('reconnecting', () => {
                console.log('🔄 Reconectando a Redis...');
            });
            
            await this.redis.connect();
            
            return this.redis;
            
        } catch (error) {
            console.error('❌ Error conectando a Redis:', error);
            throw error;
        }
    }

    async connectPostgreSQL() {
        try {
            console.log('🐘 Conectando a PostgreSQL...');
            
            this.postgres = new Pool(this.config.postgres);
            
            // Test connection
            const client = await this.postgres.connect();
            await client.query('SELECT NOW()');
            client.release();
            
            console.log('✅ PostgreSQL conectado exitosamente');
            
            return this.postgres;
            
        } catch (error) {
            console.error('❌ Error conectando a PostgreSQL:', error);
            throw error;
        }
    }

    async initializeAll() {
        try {
            console.log('🚀 Inicializando todas las conexiones de base de datos...');
            
            // Conectar en paralelo
            const connections = await Promise.allSettled([
                this.connectMongoDB(),
                this.connectRedis(),
                this.connectPostgreSQL()
            ]);
            
            // Verificar resultados
            const results = {
                mongodb: connections[0].status === 'fulfilled',
                redis: connections[1].status === 'fulfilled',
                postgres: connections[2].status === 'fulfilled'
            };
            
            console.log('📊 Estado de conexiones:', results);
            
            // Crear índices y esquemas si es necesario
            if (results.mongodb) {
                await this.createMongoIndexes();
            }
            
            if (results.postgres) {
                await this.createPostgresTables();
            }
            
            return results;
            
        } catch (error) {
            console.error('❌ Error inicializando bases de datos:', error);
            throw error;
        }
    }

    async createMongoIndexes() {
        try {
            console.log('📝 Creando índices de MongoDB...');
            
            const db = mongoose.connection.db;
            
            // Índices para usuarios
            await db.collection('users').createIndex({ email: 1 }, { unique: true });
            await db.collection('users').createIndex({ username: 1 }, { unique: true });
            await db.collection('users').createIndex({ createdAt: 1 });
            
            // Índices para proyectos
            await db.collection('projects').createIndex({ userId: 1 });
            await db.collection('projects').createIndex({ name: 1 });
            await db.collection('projects').createIndex({ type: 1 });
            await db.collection('projects').createIndex({ status: 1 });
            await db.collection('projects').createIndex({ createdAt: -1 });
            await db.collection('projects').createIndex({ lastModified: -1 });
            
            // Índices para automatizaciones
            await db.collection('automations').createIndex({ userId: 1 });
            await db.collection('automations').createIndex({ type: 1 });
            await db.collection('automations').createIndex({ status: 1 });
            await db.collection('automations').createIndex({ trigger: 1 });
            await db.collection('automations').createIndex({ nextRun: 1 });
            
            // Índices para templates
            await db.collection('templates').createIndex({ category: 1 });
            await db.collection('templates').createIndex({ type: 1 });
            await db.collection('templates').createIndex({ isPublic: 1 });
            await db.collection('templates').createIndex({ downloads: -1 });
            
            // Índices para archivos
            await db.collection('files').createIndex({ userId: 1 });
            await db.collection('files').createIndex({ projectId: 1 });
            await db.collection('files').createIndex({ type: 1 });
            await db.collection('files').createIndex({ uploadDate: -1 });
            
            // Índices para logs
            await db.collection('logs').createIndex({ userId: 1 });
            await db.collection('logs').createIndex({ level: 1 });
            await db.collection('logs').createIndex({ timestamp: -1 });
            await db.collection('logs').createIndex({ action: 1 });
            
            // Índices para sesiones
            await db.collection('sessions').createIndex({ userId: 1 });
            await db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
            
            console.log('✅ Índices de MongoDB creados exitosamente');
            
        } catch (error) {
            console.error('❌ Error creando índices de MongoDB:', error);
        }
    }

    async createPostgresTables() {
        try {
            console.log('📊 Creando tablas de PostgreSQL...');
            
            const client = await this.postgres.connect();
            
            // Tabla de métricas de rendimiento
            await client.query(`
                CREATE TABLE IF NOT EXISTS performance_metrics (
                    id SERIAL PRIMARY KEY,
                    user_id VARCHAR(255) NOT NULL,
                    metric_type VARCHAR(100) NOT NULL,
                    metric_value DECIMAL(10,2) NOT NULL,
                    metadata JSONB,
                    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
                );
            `);
            
            // Tabla de analytics de uso
            await client.query(`
                CREATE TABLE IF NOT EXISTS usage_analytics (
                    id SERIAL PRIMARY KEY,
                    user_id VARCHAR(255) NOT NULL,
                    action VARCHAR(100) NOT NULL,
                    resource_type VARCHAR(100),
                    resource_id VARCHAR(255),
                    duration INTEGER,
                    metadata JSONB,
                    ip_address INET,
                    user_agent TEXT,
                    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
                );
            `);
            
            // Tabla de predicciones IA
            await client.query(`
                CREATE TABLE IF NOT EXISTS ai_predictions (
                    id SERIAL PRIMARY KEY,
                    user_id VARCHAR(255) NOT NULL,
                    prediction_type VARCHAR(100) NOT NULL,
                    input_data JSONB NOT NULL,
                    prediction_result JSONB NOT NULL,
                    confidence_score DECIMAL(5,4),
                    model_version VARCHAR(50),
                    execution_time INTEGER,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
                );
            `);
            
            // Tabla de reportes de errores
            await client.query(`
                CREATE TABLE IF NOT EXISTS error_reports (
                    id SERIAL PRIMARY KEY,
                    user_id VARCHAR(255),
                    error_type VARCHAR(100) NOT NULL,
                    error_message TEXT NOT NULL,
                    stack_trace TEXT,
                    request_data JSONB,
                    browser_info JSONB,
                    resolved BOOLEAN DEFAULT FALSE,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
                );
            `);
            
            // Tabla de auditoría
            await client.query(`
                CREATE TABLE IF NOT EXISTS audit_logs (
                    id SERIAL PRIMARY KEY,
                    user_id VARCHAR(255) NOT NULL,
                    action VARCHAR(100) NOT NULL,
                    resource_type VARCHAR(100),
                    resource_id VARCHAR(255),
                    old_values JSONB,
                    new_values JSONB,
                    ip_address INET,
                    user_agent TEXT,
                    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
                );
            `);
            
            // Crear índices
            await client.query('CREATE INDEX IF NOT EXISTS idx_performance_metrics_user_id ON performance_metrics(user_id);');
            await client.query('CREATE INDEX IF NOT EXISTS idx_performance_metrics_timestamp ON performance_metrics(timestamp);');
            await client.query('CREATE INDEX IF NOT EXISTS idx_usage_analytics_user_id ON usage_analytics(user_id);');
            await client.query('CREATE INDEX IF NOT EXISTS idx_usage_analytics_timestamp ON usage_analytics(timestamp);');
            await client.query('CREATE INDEX IF NOT EXISTS idx_ai_predictions_user_id ON ai_predictions(user_id);');
            await client.query('CREATE INDEX IF NOT EXISTS idx_ai_predictions_type ON ai_predictions(prediction_type);');
            await client.query('CREATE INDEX IF NOT EXISTS idx_error_reports_resolved ON error_reports(resolved);');
            await client.query('CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);');
            await client.query('CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp);');
            
            client.release();
            
            console.log('✅ Tablas de PostgreSQL creadas exitosamente');
            
        } catch (error) {
            console.error('❌ Error creando tablas de PostgreSQL:', error);
        }
    }

    // Métodos de utilidad
    async getMongoStats() {
        try {
            const stats = await mongoose.connection.db.stats();
            return {
                collections: stats.collections,
                dataSize: stats.dataSize,
                indexSize: stats.indexSize,
                objects: stats.objects
            };
        } catch (error) {
            console.error('Error obteniendo stats de MongoDB:', error);
            return null;
        }
    }

    async getRedisInfo() {
        try {
            if (!this.redis) return null;
            
            const info = await this.redis.info();
            const memory = await this.redis.info('memory');
            
            return {
                version: info.match(/redis_version:([^\r\n]+)/)?.[1],
                uptime: info.match(/uptime_in_seconds:([^\r\n]+)/)?.[1],
                memory: memory.match(/used_memory_human:([^\r\n]+)/)?.[1],
                connections: info.match(/connected_clients:([^\r\n]+)/)?.[1]
            };
        } catch (error) {
            console.error('Error obteniendo info de Redis:', error);
            return null;
        }
    }

    async getPostgresStats() {
        try {
            if (!this.postgres) return null;
            
            const client = await this.postgres.connect();
            const result = await client.query(`
                SELECT 
                    schemaname,
                    tablename,
                    n_tup_ins as inserts,
                    n_tup_upd as updates,
                    n_tup_del as deletes
                FROM pg_stat_user_tables
                ORDER BY schemaname, tablename;
            `);
            client.release();
            
            return result.rows;
        } catch (error) {
            console.error('Error obteniendo stats de PostgreSQL:', error);
            return null;
        }
    }

    async healthCheck() {
        const health = {
            mongodb: false,
            redis: false,
            postgres: false,
            timestamp: new Date().toISOString()
        };
        
        try {
            // Check MongoDB
            if (mongoose.connection.readyState === 1) {
                await mongoose.connection.db.admin().ping();
                health.mongodb = true;
            }
        } catch (error) {
            console.error('MongoDB health check failed:', error);
        }
        
        try {
            // Check Redis
            if (this.redis && this.redis.isReady) {
                await this.redis.ping();
                health.redis = true;
            }
        } catch (error) {
            console.error('Redis health check failed:', error);
        }
        
        try {
            // Check PostgreSQL
            if (this.postgres) {
                const client = await this.postgres.connect();
                await client.query('SELECT 1');
                client.release();
                health.postgres = true;
            }
        } catch (error) {
            console.error('PostgreSQL health check failed:', error);
        }
        
        return health;
    }

    async closeAll() {
        console.log('🛑 Cerrando todas las conexiones de base de datos...');
        
        try {
            if (this.mongodb) {
                await mongoose.connection.close();
                console.log('✅ MongoDB desconectado');
            }
            
            if (this.redis) {
                await this.redis.quit();
                console.log('✅ Redis desconectado');
            }
            
            if (this.postgres) {
                await this.postgres.end();
                console.log('✅ PostgreSQL desconectado');
            }
            
        } catch (error) {
            console.error('❌ Error cerrando conexiones:', error);
        }
    }
}

// Singleton instance
const databaseManager = new DatabaseManager();

module.exports = {
    DatabaseManager,
    databaseManager,
    mongoose,
    redis
};