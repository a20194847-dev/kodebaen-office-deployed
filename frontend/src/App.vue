<template>
  <div id="app" class="kodebaen-app" :class="themeClass">
    <!-- Loader inicial -->
    <div v-if="isLoading" class="app-loader">
      <div class="loader-container">
        <div class="kodebaen-logo">
          <div class="logo-icon">🚀</div>
          <div class="logo-text">KODEBAEN</div>
          <div class="logo-version">v2.0.0</div>
        </div>
        <div class="loader-spinner"></div>
        <div class="loader-text">{{ loadingMessage }}</div>
      </div>
    </div>

    <!-- Aplicación principal -->
    <div v-else class="app-container">
      <!-- Header -->
      <header class="app-header">
        <div class="header-container">
          <!-- Logo y branding -->
          <div class="header-brand">
            <div class="brand-logo">
              <span class="logo-icon">🚀</span>
              <span class="brand-name">KODEBAEN</span>
              <span class="brand-version">v2.0.0</span>
            </div>
            <div class="brand-tagline">Office IDE Revolucionario</div>
          </div>
          
          <!-- Navegación principal -->
          <nav class="main-nav">
            <ul class="nav-menu">
              <li class="nav-item" :class="{ active: $route.name === 'Dashboard' }">
                <router-link to="/dashboard" class="nav-link">
                  <i class="fas fa-tachometer-alt"></i>
                  Dashboard
                </router-link>
              </li>
              <li class="nav-item" :class="{ active: $route.name === 'Agent' }">
                <router-link to="/agent" class="nav-link">
                  <i class="fas fa-robot"></i>
                  Agente IA
                </router-link>
              </li>
              <li class="nav-item" :class="{ active: $route.name === 'Templates' }">
                <router-link to="/templates" class="nav-link">
                  <i class="fas fa-file-alt"></i>
                  Templates
                </router-link>
              </li>
              <li class="nav-item" :class="{ active: $route.name === 'Projects' }">
                <router-link to="/projects" class="nav-link">
                  <i class="fas fa-project-diagram"></i>
                  Proyectos
                </router-link>
              </li>
              <li class="nav-item" :class="{ active: $route.name === 'Analytics' }">
                <router-link to="/analytics" class="nav-link">
                  <i class="fas fa-chart-line"></i>
                  Analytics
                </router-link>
              </li>
              <li class="nav-item" :class="{ active: $route.name === 'Collaboration' }">
                <router-link to="/collaboration" class="nav-link">
                  <i class="fas fa-users"></i>
                  Colaboración
                </router-link>
              </li>
            </ul>
          </nav>
          
          <!-- Controles del header -->
          <div class="header-controls">
            <!-- Estado de conexión -->
            <div class="connection-status" :class="connectionStatus">
              <i class="fas fa-wifi"></i>
              <span>{{ connectionText }}</span>
            </div>
            
            <!-- Notificaciones -->
            <div class="notification-bell" @click="toggleNotifications">
              <button class="btn-icon">
                <i class="fas fa-bell"></i>
                <span v-if="notificationCount > 0" class="notification-badge">{{ notificationCount }}</span>
              </button>
            </div>
            
            <!-- Perfil de usuario -->
            <div class="user-profile" @click="toggleUserMenu">
              <button class="profile-btn">
                <img :src="userAvatar" alt="Usuario" class="profile-avatar">
                <span class="profile-name">{{ userName }}</span>
                <i class="fas fa-chevron-down"></i>
              </button>
            </div>
            
            <!-- Configuración -->
            <div class="settings-menu">
              <router-link to="/settings" class="btn-icon">
                <i class="fas fa-cog"></i>
              </router-link>
            </div>
          </div>
        </div>
      </header>

      <!-- Contenido principal -->
      <main class="app-main">
        <router-view v-slot="{ Component }">
          <transition name="page" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>

      <!-- Notificaciones toast -->
      <div class="toast-container">
        <transition-group name="toast" tag="div">
          <div
            v-for="toast in toasts"
            :key="toast.id"
            class="toast"
            :class="toast.type"
          >
            <div class="toast-header">
              <h5 class="toast-title">{{ toast.title }}</h5>
              <button class="toast-close" @click="removeToast(toast.id)">×</button>
            </div>
            <div class="toast-message">{{ toast.message }}</div>
          </div>
        </transition-group>
      </div>

      <!-- Modal global -->
      <div v-if="showModal" class="modal-overlay" @click="closeModal">
        <div class="modal-container" @click.stop>
          <div class="modal-header">
            <h3 class="modal-title">{{ modalTitle }}</h3>
            <button class="modal-close" @click="closeModal">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="modal-content" v-html="modalContent"></div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="closeModal">Cancelar</button>
            <button class="btn btn-primary" @click="confirmModal">Confirmar</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

export default {
  name: 'App',
  setup() {
    const router = useRouter()
    
    // Estado reactivo
    const isLoading = ref(true)
    const loadingMessage = ref('Inicializando sistema revolucionario...')
    const connectionStatus = ref('connected')
    const notificationCount = ref(3)
    const userName = ref('Usuario')
    const userAvatar = ref('/assets/default-avatar.png')
    const showModal = ref(false)
    const modalTitle = ref('')
    const modalContent = ref('')
    const toasts = reactive([])
    
    // Configuración de tema
    const currentTheme = ref('professional')
    const themeClass = computed(() => `theme-${currentTheme.value}`)
    
    // Texto de conexión
    const connectionText = computed(() => {
      return connectionStatus.value === 'connected' ? 'Conectado' : 'Desconectado'
    })

    // Métodos
    const initialize = async () => {
      try {
        loadingMessage.value = 'Conectando con servidor...'
        
        // Inicializar API
        await window.$api?.initialize()
        
        loadingMessage.value = 'Configurando WebSocket...'
        
        // Inicializar WebSocket
        await window.$ws?.initialize()
        
        loadingMessage.value = 'Cargando configuración...'
        
        // Cargar configuración del usuario
        await loadUserConfig()
        
        loadingMessage.value = 'Finalizando...'
        
        // Simular carga final
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        isLoading.value = false
        
        // Mostrar mensaje de bienvenida
        showToast({
          type: 'success',
          title: '¡Bienvenido a KODEBAEN!',
          message: 'El sistema más revolucionario de productividad empresarial está listo.',
          duration: 5000
        })
        
      } catch (error) {
        console.error('Error inicializando aplicación:', error)
        showToast({
          type: 'error',
          title: 'Error de Inicialización',
          message: 'No se pudo inicializar el sistema correctamente.',
          duration: 10000
        })
        isLoading.value = false
      }
    }

    const loadUserConfig = async () => {
      try {
        const config = localStorage.getItem('kodebaen-config')
        if (config) {
          const userConfig = JSON.parse(config)
          currentTheme.value = userConfig.theme || 'professional'
          userName.value = userConfig.userName || 'Usuario'
        }
      } catch (error) {
        console.error('Error cargando configuración:', error)
      }
    }

    const toggleNotifications = () => {
      // Implementar panel de notificaciones
      console.log('Toggling notifications')
    }

    const toggleUserMenu = () => {
      // Implementar menú de usuario
      console.log('Toggling user menu')
    }

    const showToast = (options) => {
      const toast = {
        id: Date.now() + Math.random(),
        type: options.type || 'info',
        title: options.title || 'Notificación',
        message: options.message || '',
        duration: options.duration || 5000
      }
      
      toasts.push(toast)
      
      // Auto-remover
      setTimeout(() => {
        removeToast(toast.id)
      }, toast.duration)
    }

    const removeToast = (id) => {
      const index = toasts.findIndex(toast => toast.id === id)
      if (index > -1) {
        toasts.splice(index, 1)
      }
    }

    const showModalDialog = (title, content) => {
      modalTitle.value = title
      modalContent.value = content
      showModal.value = true
    }

    const closeModal = () => {
      showModal.value = false
      modalTitle.value = ''
      modalContent.value = ''
    }

    const confirmModal = () => {
      // Implementar lógica de confirmación
      closeModal()
    }

    // Configurar eventos globales
    const setupGlobalEvents = () => {
      // Atajos de teclado
      document.addEventListener('keydown', (event) => {
        if (event.ctrlKey || event.metaKey) {
          switch (event.key) {
            case 'k':
              event.preventDefault()
              // Abrir paleta de comandos
              break
            case 'n':
              event.preventDefault()
              router.push('/templates')
              break
            case 'r':
              event.preventDefault()
              window.location.reload()
              break
          }
        }
      })

      // Manejar cambios de conexión
      window.addEventListener('online', () => {
        connectionStatus.value = 'connected'
        showToast({
          type: 'success',
          title: 'Conexión Restaurada',
          message: 'La conexión a internet ha sido restaurada.'
        })
      })

      window.addEventListener('offline', () => {
        connectionStatus.value = 'disconnected'
        showToast({
          type: 'warning',
          title: 'Sin Conexión',
          message: 'Se ha perdido la conexión a internet.'
        })
      })
    }

    // Lifecycle hooks
    onMounted(() => {
      initialize()
      setupGlobalEvents()
    })

    onUnmounted(() => {
      // Limpiar eventos y conexiones
      if (window.$ws) {
        window.$ws.disconnect()
      }
    })

    // Exponer métodos globalmente
    window.showToast = showToast
    window.showModal = showModalDialog

    return {
      isLoading,
      loadingMessage,
      connectionStatus,
      connectionText,
      notificationCount,
      userName,
      userAvatar,
      showModal,
      modalTitle,
      modalContent,
      toasts,
      themeClass,
      toggleNotifications,
      toggleUserMenu,
      removeToast,
      closeModal,
      confirmModal
    }
  }
}
</script>

<style scoped>
/* Estilos específicos del componente App */
.kodebaen-app {
  min-height: 100vh;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.app-loader {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}

.loader-container {
  text-align: center;
  color: white;
}

.kodebaen-logo {
  margin-bottom: 2rem;
}

.logo-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  animation: pulse 2s infinite;
}

.logo-text {
  font-size: 2.5rem;
  font-weight: 700;
  letter-spacing: 2px;
  margin-bottom: 0.5rem;
}

.logo-version {
  font-size: 1rem;
  opacity: 0.8;
  margin-bottom: 2rem;
}

.loader-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top: 3px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

.loader-text {
  font-size: 1.1rem;
  opacity: 0.9;
  animation: fadeInOut 2s infinite;
}

.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: var(--surface-color);
  border-bottom: 1px solid var(--border-color);
  box-shadow: var(--shadow-sm);
  z-index: 1000;
}

.app-main {
  margin-top: 70px;
  flex: 1;
  overflow-y: auto;
}

/* Transiciones */
.page-enter-active,
.page-leave-active {
  transition: all 0.3s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.page-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}

/* Animaciones */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

@keyframes fadeInOut {
  0%, 100% { opacity: 0.7; }
  50% { opacity: 1; }
}
</style>
</template>