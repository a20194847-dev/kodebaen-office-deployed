/**
 * KODEBAEN OFFICE IDE - CONFIGURACIÓN PM2
 * Desarrollado por: KODEBAEN Team
 * 
 * Configuración para PM2 Process Manager
 */

module.exports = {
  apps: [
    {
      // ===============================================
      // APLICACIÓN PRINCIPAL
      // ===============================================
      name: 'kodebaen-backend',
      script: 'server.js',
      cwd: '/app',
      instances: 'max', // Usar todos los CPUs disponibles
      exec_mode: 'cluster',
      
      // Variables de entorno
      env: {
        NODE_ENV: 'development',
        PORT: 5000,
        LOG_LEVEL: 'DEBUG'
      },
      
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000,
        LOG_LEVEL: 'INFO'
      },
      
      env_staging: {
        NODE_ENV: 'staging',
        PORT: 5000,
        LOG_LEVEL: 'DEBUG'
      },
      
      // Configuración de logs
      log_file: './logs/pm2-combined.log',
      out_file: './logs/pm2-out.log',
      error_file: './logs/pm2-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      
      // Configuración de reinicio
      watch: false, // Deshabilitado en producción
      ignore_watch: [
        'node_modules',
        'logs',
        'uploads',
        'temp',
        '*.log'
      ],
      
      // Configuración de memoria y CPU
      max_memory_restart: '1G',
      min_uptime: '10s',
      max_restarts: 10,
      
      // Configuración de reinicio automático
      autorestart: true,
      restart_delay: 4000,
      
      // Configuración de kill
      kill_timeout: 5000,
      listen_timeout: 3000,
      
      // Configuración de health check
      health_check_grace_period: 3000,
      
      // Configuración adicional
      source_map_support: true,
      instance_var: 'INSTANCE_ID',
      
      // Scripts de lifecycle
      post_update: ['npm install', 'npm run build'],
      
      // Configuración de monitoreo
      monitoring: true,
      pmx: true
    },
    
    // ===============================================
    // WORKER PARA TAREAS EN BACKGROUND
    // ===============================================
    {
      name: 'kodebaen-worker',
      script: 'worker.js',
      cwd: '/app',
      instances: 2,
      exec_mode: 'cluster',
      
      env: {
        NODE_ENV: 'development',
        WORKER_TYPE: 'general'
      },
      
      env_production: {
        NODE_ENV: 'production',
        WORKER_TYPE: 'general'
      },
      
      // Configuración de logs
      log_file: './logs/worker-combined.log',
      out_file: './logs/worker-out.log',
      error_file: './logs/worker-error.log',
      
      // Configuración de memoria
      max_memory_restart: '512M',
      min_uptime: '10s',
      max_restarts: 15,
      
      autorestart: true,
      restart_delay: 2000,
      
      // Configuración específica del worker
      cron_restart: '0 2 * * *', // Reiniciar diariamente a las 2 AM
      
      monitoring: true
    },
    
    // ===============================================
    // SCHEDULER PARA TAREAS PROGRAMADAS
    // ===============================================
    {
      name: 'kodebaen-scheduler',
      script: 'scheduler.js',
      cwd: '/app',
      instances: 1, // Solo una instancia para evitar duplicados
      exec_mode: 'fork',
      
      env: {
        NODE_ENV: 'development',
        SCHEDULER_ENABLED: 'true'
      },
      
      env_production: {
        NODE_ENV: 'production',
        SCHEDULER_ENABLED: 'true'
      },
      
      // Configuración de logs
      log_file: './logs/scheduler-combined.log',
      out_file: './logs/scheduler-out.log',
      error_file: './logs/scheduler-error.log',
      
      // Configuración de memoria
      max_memory_restart: '256M',
      min_uptime: '30s',
      max_restarts: 5,
      
      autorestart: true,
      restart_delay: 10000,
      
      monitoring: true
    },
    
    // ===============================================
    // AGENTE KODEBAEN (PROCESO SEPARADO)
    // ===============================================
    {
      name: 'kodebaen-agent',
      script: 'modules/kodebaen-agent-standalone.js',
      cwd: '/app',
      instances: 1,
      exec_mode: 'fork',
      
      env: {
        NODE_ENV: 'development',
        AGENT_MODE: 'standalone',
        AGENT_PORT: 5001
      },
      
      env_production: {
        NODE_ENV: 'production',
        AGENT_MODE: 'standalone',
        AGENT_PORT: 5001
      },
      
      // Configuración de logs
      log_file: './logs/agent-combined.log',
      out_file: './logs/agent-out.log',
      error_file: './logs/agent-error.log',
      
      // Configuración de memoria
      max_memory_restart: '512M',
      min_uptime: '15s',
      max_restarts: 8,
      
      autorestart: true,
      restart_delay: 5000,
      
      monitoring: true
    }
  ],
  
  // ===============================================
  // CONFIGURACIÓN DE DEPLOYMENT
  // ===============================================
  deploy: {
    production: {
      user: 'kodebaen',
      host: ['production-server-1', 'production-server-2'],
      ref: 'origin/main',
      repo: 'git@github.com:kodebaen/office-ide.git',
      path: '/var/www/kodebaen-backend',
      
      // Comandos pre-deploy
      'pre-deploy-local': '',
      
      // Comandos post-deploy
      'post-deploy': 'npm install && npm run build && pm2 reload ecosystem.config.js --env production',
      
      // Configuración SSH
      ssh_options: 'StrictHostKeyChecking=no',
      
      // Variables de entorno para deploy
      env: {
        NODE_ENV: 'production'
      }
    },
    
    staging: {
      user: 'kodebaen',
      host: 'staging-server',
      ref: 'origin/develop',
      repo: 'git@github.com:kodebaen/office-ide.git',
      path: '/var/www/kodebaen-backend-staging',
      
      'post-deploy': 'npm install && npm run build && pm2 reload ecosystem.config.js --env staging',
      
      env: {
        NODE_ENV: 'staging'
      }
    }
  }
};