/**
 * KODEBAEN OFFICE IDE - FRONTEND PRINCIPAL
 * Desarrollado por: KODEBAEN Team
 * 
 * Aplicación Vue.js 3 con TypeScript
 */

import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { createPinia } from 'pinia'
import { injectSpeedInsights } from '@vercel/speed-insights'
import App from './App.vue'

// Importar componentes principales
import Dashboard from './components/Dashboard.vue'
import Agent from './components/Agent.vue'
import Templates from './components/Templates.vue'
import Projects from './components/Projects.vue'
import Analytics from './components/Analytics.vue'
import Collaboration from './components/Collaboration.vue'
import Settings from './components/Settings.vue'

// Importar estilos
import './assets/css/main.css'
import './assets/css/components.css'
import './assets/css/themes.css'

// Importar utilidades
import { KodebaenAPI } from './utils/api'
import { WebSocketManager } from './utils/websocket'
import { EventBus } from './utils/eventbus'

console.log('🚀 KODEBAEN Office IDE Frontend v2.0.0 inicializando...')

// Configurar rutas
const routes = [
  { path: '/', redirect: '/dashboard' },
  { path: '/dashboard', component: Dashboard, name: 'Dashboard' },
  { path: '/agent', component: Agent, name: 'Agent' },
  { path: '/templates', component: Templates, name: 'Templates' },
  { path: '/projects', component: Projects, name: 'Projects' },
  { path: '/analytics', component: Analytics, name: 'Analytics' },
  { path: '/collaboration', component: Collaboration, name: 'Collaboration' },
  { path: '/settings', component: Settings, name: 'Settings' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Crear store de Pinia
const pinia = createPinia()

// Crear aplicación Vue
const app = createApp(App)

// Configurar plugins
app.use(router)
app.use(pinia)

// Configurar propiedades globales
app.config.globalProperties.$api = new KodebaenAPI()
app.config.globalProperties.$ws = new WebSocketManager()
app.config.globalProperties.$eventBus = new EventBus()

// Configurar manejo de errores
app.config.errorHandler = (err, instance, info) => {
  console.error('Error en aplicación Vue:', err)
  console.error('Información del error:', info)
  
  // Enviar error al sistema de monitoreo
  if (window.Sentry) {
    window.Sentry.captureException(err)
  }
}

// Inicializar aplicación
app.mount('#app')

// Inject Vercel Speed Insights
injectSpeedInsights()

// Configurar eventos globales
window.addEventListener('beforeunload', () => {
  // Guardar estado antes de cerrar
  localStorage.setItem('kodebaen-last-session', JSON.stringify({
    timestamp: Date.now(),
    route: router.currentRoute.value.path
  }))
})

// Configurar service worker para PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('✅ Service Worker registrado:', registration.scope)
      })
      .catch(error => {
        console.error('❌ Error registrando Service Worker:', error)
      })
  })
}

console.log('✅ KODEBAEN Office IDE Frontend inicializado correctamente')

export default app