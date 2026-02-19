<template>
  <div class="dashboard-container">
    <!-- Header del Dashboard -->
    <div class="dashboard-header">
      <div class="header-content">
        <div class="welcome-section">
          <h1 class="dashboard-title">
            <span class="title-icon">🚀</span>
            Bienvenido a KODEBAEN Office IDE
          </h1>
          <p class="dashboard-subtitle">
            El sistema más revolucionario de productividad empresarial
          </p>
        </div>
        
        <div class="quick-actions">
          <button class="action-btn primary" @click="createNewProject">
            <i class="fas fa-plus"></i>
            Nuevo Proyecto
          </button>
          <button class="action-btn secondary" @click="openAgent">
            <i class="fas fa-robot"></i>
            Agente KODEBAEN
          </button>
          <button class="action-btn tertiary" @click="openTemplates">
            <i class="fas fa-file-alt"></i>
            Templates
          </button>
        </div>
      </div>
    </div>

    <!-- Métricas principales -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-icon projects">
          <i class="fas fa-project-diagram"></i>
        </div>
        <div class="metric-content">
          <h3 class="metric-value">{{ stats.totalProjects }}</h3>
          <p class="metric-label">Proyectos Activos</p>
          <span class="metric-change positive">+{{ stats.projectsGrowth }}%</span>
        </div>
      </div>
      
      <div class="metric-card">
        <div class="metric-icon automations">
          <i class="fas fa-cogs"></i>
        </div>
        <div class="metric-content">
          <h3 class="metric-value">{{ stats.totalAutomations }}</h3>
          <p class="metric-label">Automatizaciones</p>
          <span class="metric-change positive">+{{ stats.automationsGrowth }}%</span>
        </div>
      </div>
      
      <div class="metric-card">
        <div class="metric-icon productivity">
          <i class="fas fa-chart-line"></i>
        </div>
        <div class="metric-content">
          <h3 class="metric-value">{{ stats.productivityScore }}%</h3>
          <p class="metric-label">Productividad</p>
          <span class="metric-change positive">+{{ stats.productivityGrowth }}%</span>
        </div>
      </div>
      
      <div class="metric-card">
        <div class="metric-icon savings">
          <i class="fas fa-dollar-sign"></i>
        </div>
        <div class="metric-content">
          <h3 class="metric-value">${{ stats.timeSavings }}K</h3>
          <p class="metric-label">Ahorro Estimado</p>
          <span class="metric-change positive">+{{ stats.savingsGrowth }}%</span>
        </div>
      </div>
    </div>

    <!-- Contenido principal -->
    <div class="dashboard-main">
      <!-- Panel izquierdo -->
      <div class="left-panel">
        <!-- Proyectos recientes -->
        <div class="panel-section">
          <div class="section-header">
            <h2 class="section-title">
              <i class="fas fa-clock"></i>
              Proyectos Recientes
            </h2>
            <button class="view-all-btn" @click="viewAllProjects">Ver todos</button>
          </div>
          
          <div class="projects-list">
            <div 
              v-for="project in recentProjects" 
              :key="project.id"
              class="project-item"
              @click="openProject(project)"
            >
              <div class="project-icon" :class="project.type">
                <i :class="getProjectIcon(project.type)"></i>
              </div>
              <div class="project-info">
                <h4 class="project-name">{{ project.name }}</h4>
                <p class="project-description">{{ project.description }}</p>
                <div class="project-meta">
                  <span class="project-date">{{ formatDate(project.lastModified) }}</span>
                  <span class="project-status" :class="project.status">{{ project.status }}</span>
                </div>
              </div>
              <div class="project-actions">
                <button class="action-icon" @click.stop="editProject(project)">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="action-icon" @click.stop="shareProject(project)">
                  <i class="fas fa-share"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Agente KODEBAEN Status -->
        <div class="panel-section">
          <div class="section-header">
            <h2 class="section-title">
              <i class="fas fa-robot"></i>
              Agente KODEBAEN
            </h2>
            <div class="agent-status" :class="agentStatus.status">
              <span class="status-indicator"></span>
              {{ agentStatus.text }}
            </div>
          </div>
          
          <div class="agent-panel">
            <div class="agent-avatar">
              <div class="avatar-icon">🤖</div>
              <div class="avatar-pulse" :class="{ active: agentStatus.status === 'active' }"></div>
            </div>
            
            <div class="agent-info">
              <h4>Asistente IA Especializado</h4>
              <p>Listo para ayudarte con automatizaciones Office, macros, dashboards y más.</p>
              
              <div class="agent-capabilities">
                <span class="capability-tag">Excel Macros</span>
                <span class="capability-tag">PowerPoint Automation</span>
                <span class="capability-tag">Word Templates</span>
                <span class="capability-tag">Project Management</span>
              </div>
              
              <button class="chat-with-agent-btn" @click="openAgentChat">
                <i class="fas fa-comments"></i>
                Chatear con Agente
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Panel derecho -->
      <div class="right-panel">
        <!-- Gráfico de productividad -->
        <div class="panel-section">
          <div class="section-header">
            <h2 class="section-title">
              <i class="fas fa-chart-area"></i>
              Análisis de Productividad
            </h2>
            <div class="chart-controls">
              <select v-model="chartPeriod" @change="updateChart">
                <option value="7d">Últimos 7 días</option>
                <option value="30d">Últimos 30 días</option>
                <option value="90d">Últimos 90 días</option>
              </select>
            </div>
          </div>
          
          <div class="chart-container">
            <canvas ref="productivityChart" class="productivity-chart"></canvas>
          </div>
          
          <div class="chart-insights">
            <div class="insight-item">
              <span class="insight-label">Pico de productividad:</span>
              <span class="insight-value">{{ insights.peakHour }}</span>
            </div>
            <div class="insight-item">
              <span class="insight-label">Herramienta más usada:</span>
              <span class="insight-value">{{ insights.topTool }}</span>
            </div>
            <div class="insight-item">
              <span class="insight-label">Tiempo ahorrado hoy:</span>
              <span class="insight-value">{{ insights.timeSavedToday }} min</span>
            </div>
          </div>
        </div>

        <!-- Predicciones IA -->
        <div class="panel-section">
          <div class="section-header">
            <h2 class="section-title">
              <i class="fas fa-crystal-ball"></i>
              Predicciones IA
            </h2>
            <button class="refresh-btn" @click="refreshPredictions">
              <i class="fas fa-sync-alt"></i>
            </button>
          </div>
          
          <div class="predictions-list">
            <div 
              v-for="prediction in predictions" 
              :key="prediction.id"
              class="prediction-item"
              :class="prediction.priority"
            >
              <div class="prediction-icon">
                <i :class="prediction.icon"></i>
              </div>
              <div class="prediction-content">
                <h4 class="prediction-title">{{ prediction.title }}</h4>
                <p class="prediction-description">{{ prediction.description }}</p>
                <div class="prediction-meta">
                  <span class="confidence">Confianza: {{ prediction.confidence }}%</span>
                  <span class="impact" :class="prediction.impact">{{ prediction.impact }}</span>
                </div>
              </div>
              <button class="apply-prediction-btn" @click="applyPrediction(prediction)">
                Aplicar
              </button>
            </div>
          </div>
        </div>

        <!-- Actividad reciente -->
        <div class="panel-section">
          <div class="section-header">
            <h2 class="section-title">
              <i class="fas fa-history"></i>
              Actividad Reciente
            </h2>
          </div>
          
          <div class="activity-timeline">
            <div 
              v-for="activity in recentActivity" 
              :key="activity.id"
              class="activity-item"
            >
              <div class="activity-time">{{ formatTime(activity.timestamp) }}</div>
              <div class="activity-icon" :class="activity.type">
                <i :class="getActivityIcon(activity.type)"></i>
              </div>
              <div class="activity-content">
                <p class="activity-description">{{ activity.description }}</p>
                <span class="activity-project">{{ activity.project }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modales -->
    <div v-if="showNewProjectModal" class="modal-overlay" @click="closeNewProjectModal">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <h3>Crear Nuevo Proyecto</h3>
          <button class="modal-close" @click="closeNewProjectModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-content">
          <form @submit.prevent="createProject">
            <div class="form-group">
              <label>Nombre del Proyecto</label>
              <input 
                type="text" 
                v-model="newProject.name" 
                placeholder="Ej: Dashboard de Ventas Q4"
                required
              >
            </div>
            <div class="form-group">
              <label>Tipo de Proyecto</label>
              <select v-model="newProject.type" required>
                <option value="">Seleccionar tipo</option>
                <option value="excel">Excel Dashboard</option>
                <option value="powerpoint">PowerPoint Automation</option>
                <option value="word">Word Templates</option>
                <option value="project">Project Management</option>
                <option value="macro">Macro Development</option>
                <option value="integration">Office Integration</option>
              </select>
            </div>
            <div class="form-group">
              <label>Descripción</label>
              <textarea 
                v-model="newProject.description" 
                placeholder="Describe brevemente el objetivo del proyecto..."
                rows="3"
              ></textarea>
            </div>
            <div class="form-actions">
              <button type="button" class="btn-secondary" @click="closeNewProjectModal">
                Cancelar
              </button>
              <button type="submit" class="btn-primary">
                <i class="fas fa-plus"></i>
                Crear Proyecto
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'

export default {
  name: 'Dashboard',
  setup() {
    const router = useRouter()
    
    // Estado reactivo
    const stats = reactive({
      totalProjects: 24,
      projectsGrowth: 15,
      totalAutomations: 156,
      automationsGrowth: 23,
      productivityScore: 94,
      productivityGrowth: 8,
      timeSavings: 47,
      savingsGrowth: 12
    })
    
    const agentStatus = reactive({
      status: 'active', // active, idle, busy
      text: 'En línea y listo'
    })
    
    const chartPeriod = ref('30d')
    const showNewProjectModal = ref(false)
    const productivityChart = ref(null)
    
    const newProject = reactive({
      name: '',
      type: '',
      description: ''
    })
    
    const recentProjects = reactive([
      {
        id: 1,
        name: 'Dashboard Financiero Q4',
        description: 'Análisis completo de métricas financieras del cuarto trimestre',
        type: 'excel',
        status: 'active',
        lastModified: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 horas atrás
      },
      {
        id: 2,
        name: 'Automatización Reportes',
        description: 'Sistema automático de generación de reportes semanales',
        type: 'macro',
        status: 'completed',
        lastModified: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 día atrás
      },
      {
        id: 3,
        name: 'Presentación Ejecutiva',
        description: 'Template dinámico para presentaciones a la junta directiva',
        type: 'powerpoint',
        status: 'in-progress',
        lastModified: new Date(Date.now() - 3 * 60 * 60 * 1000) // 3 horas atrás
      },
      {
        id: 4,
        name: 'Gestión de Proyectos',
        description: 'Sistema integrado de seguimiento y control de proyectos',
        type: 'project',
        status: 'active',
        lastModified: new Date(Date.now() - 30 * 60 * 1000) // 30 minutos atrás
      }
    ])
    
    const predictions = reactive([
      {
        id: 1,
        title: 'Optimización de Macros',
        description: 'Se detectaron 3 macros que pueden optimizarse para mejorar rendimiento en 40%',
        icon: 'fas fa-rocket',
        priority: 'high',
        confidence: 92,
        impact: 'high'
      },
      {
        id: 2,
        title: 'Template Recomendado',
        description: 'Basado en tu historial, te recomendamos el template "Financial Dashboard Pro"',
        icon: 'fas fa-lightbulb',
        priority: 'medium',
        confidence: 87,
        impact: 'medium'
      },
      {
        id: 3,
        title: 'Automatización Sugerida',
        description: 'Puedes automatizar el proceso de consolidación de datos que realizas semanalmente',
        icon: 'fas fa-magic',
        priority: 'medium',
        confidence: 78,
        impact: 'high'
      }
    ])
    
    const insights = reactive({
      peakHour: '10:00 AM',
      topTool: 'Excel Macros',
      timeSavedToday: 127
    })
    
    const recentActivity = reactive([
      {
        id: 1,
        type: 'project',
        description: 'Proyecto "Dashboard Financiero Q4" actualizado',
        project: 'Dashboard Financiero Q4',
        timestamp: new Date(Date.now() - 15 * 60 * 1000) // 15 minutos atrás
      },
      {
        id: 2,
        type: 'automation',
        description: 'Macro "ReporteVentas.xlsm" ejecutada exitosamente',
        project: 'Automatización Reportes',
        timestamp: new Date(Date.now() - 45 * 60 * 1000) // 45 minutos atrás
      },
      {
        id: 3,
        type: 'template',
        description: 'Template "Presentación Ejecutiva" aplicado',
        project: 'Presentación Ejecutiva',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 horas atrás
      },
      {
        id: 4,
        type: 'agent',
        description: 'Agente KODEBAEN optimizó 2 procesos automáticamente',
        project: 'Sistema General',
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000) // 3 horas atrás
      }
    ])
    
    // Métodos
    const createNewProject = () => {
      showNewProjectModal.value = true
    }
    
    const closeNewProjectModal = () => {
      showNewProjectModal.value = false
      // Limpiar formulario
      newProject.name = ''
      newProject.type = ''
      newProject.description = ''
    }
    
    const createProject = () => {
      // Simular creación de proyecto
      const project = {
        id: Date.now(),
        name: newProject.name,
        description: newProject.description,
        type: newProject.type,
        status: 'active',
        lastModified: new Date()
      }
      
      recentProjects.unshift(project)
      stats.totalProjects++
      
      closeNewProjectModal()
      
      // Mostrar notificación de éxito
      window.showToast({
        type: 'success',
        title: 'Proyecto Creado',
        message: `El proyecto "${project.name}" ha sido creado exitosamente.`
      })
      
      // Navegar al proyecto
      router.push(`/projects/${project.id}`)
    }
    
    const openAgent = () => {
      router.push('/agent')
    }
    
    const openTemplates = () => {
      router.push('/templates')
    }
    
    const openProject = (project) => {
      router.push(`/projects/${project.id}`)
    }
    
    const editProject = (project) => {
      // Implementar edición de proyecto
      console.log('Editando proyecto:', project)
    }
    
    const shareProject = (project) => {
      // Implementar compartir proyecto
      console.log('Compartiendo proyecto:', project)
    }
    
    const viewAllProjects = () => {
      router.push('/projects')
    }
    
    const openAgentChat = () => {
      router.push('/agent?mode=chat')
    }
    
    const updateChart = () => {
      // Actualizar gráfico según el período seleccionado
      initChart()
    }
    
    const refreshPredictions = () => {
      // Simular actualización de predicciones
      window.showToast({
        type: 'info',
        title: 'Actualizando Predicciones',
        message: 'El agente IA está analizando nuevos datos...'
      })
      
      setTimeout(() => {
        window.showToast({
          type: 'success',
          title: 'Predicciones Actualizadas',
          message: 'Se encontraron 2 nuevas oportunidades de optimización.'
        })
      }, 2000)
    }
    
    const applyPrediction = (prediction) => {
      // Implementar aplicación de predicción
      console.log('Aplicando predicción:', prediction)
      
      window.showToast({
        type: 'success',
        title: 'Predicción Aplicada',
        message: `Se ha aplicado la recomendación: ${prediction.title}`
      })
    }
    
    const getProjectIcon = (type) => {
      const icons = {
        excel: 'fas fa-file-excel',
        powerpoint: 'fas fa-file-powerpoint',
        word: 'fas fa-file-word',
        project: 'fas fa-project-diagram',
        macro: 'fas fa-cogs',
        integration: 'fas fa-plug'
      }
      return icons[type] || 'fas fa-file'
    }
    
    const getActivityIcon = (type) => {
      const icons = {
        project: 'fas fa-project-diagram',
        automation: 'fas fa-cogs',
        template: 'fas fa-file-alt',
        agent: 'fas fa-robot'
      }
      return icons[type] || 'fas fa-circle'
    }
    
    const formatDate = (date) => {
      const now = new Date()
      const diff = now - date
      const minutes = Math.floor(diff / (1000 * 60))
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      
      if (minutes < 60) return `Hace ${minutes} min`
      if (hours < 24) return `Hace ${hours}h`
      return `Hace ${days}d`
    }
    
    const formatTime = (date) => {
      return date.toLocaleTimeString('es-ES', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    }
    
    const initChart = () => {
      nextTick(() => {
        if (!productivityChart.value) return
        
        const ctx = productivityChart.value.getContext('2d')
        
        // Datos de ejemplo para el gráfico
        const data = {
          labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
          datasets: [{
            label: 'Productividad',
            data: [85, 92, 88, 94, 96, 78, 82],
            borderColor: '#667eea',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4
          }]
        }
        
        // Limpiar gráfico anterior si existe
        if (window.productivityChartInstance) {
          window.productivityChartInstance.destroy()
        }
        
        // Crear nuevo gráfico (simulado - en producción usarías Chart.js)
        // Por ahora solo dibujamos una línea simple
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
        ctx.strokeStyle = '#667eea'
        ctx.lineWidth = 3
        ctx.beginPath()
        
        const points = data.datasets[0].data
        const width = ctx.canvas.width
        const height = ctx.canvas.height
        const stepX = width / (points.length - 1)
        
        points.forEach((point, index) => {
          const x = index * stepX
          const y = height - (point / 100) * height
          
          if (index === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        })
        
        ctx.stroke()
      })
    }
    
    // Lifecycle
    onMounted(() => {
      // Inicializar gráfico
      setTimeout(initChart, 100)
      
      // Simular actualizaciones en tiempo real
      setInterval(() => {
        // Actualizar métricas aleatoriamente
        if (Math.random() > 0.7) {
          stats.productivityScore = Math.min(100, stats.productivityScore + Math.floor(Math.random() * 3))
          insights.timeSavedToday += Math.floor(Math.random() * 5)
        }
      }, 30000) // Cada 30 segundos
    })
    
    return {
      // Estado
      stats,
      agentStatus,
      chartPeriod,
      showNewProjectModal,
      productivityChart,
      newProject,
      recentProjects,
      predictions,
      insights,
      recentActivity,
      
      // Métodos
      createNewProject,
      closeNewProjectModal,
      createProject,
      openAgent,
      openTemplates,
      openProject,
      editProject,
      shareProject,
      viewAllProjects,
      openAgentChat,
      updateChart,
      refreshPredictions,
      applyPrediction,
      getProjectIcon,
      getActivityIcon,
      formatDate,
      formatTime
    }
  }
}
</script>

<style scoped>
.dashboard-container {
  min-height: 100vh;
  background: var(--background-color);
  padding: 0;
}

.dashboard-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem 0;
  margin-bottom: 2rem;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome-section {
  flex: 1;
}

.dashboard-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.title-icon {
  font-size: 3rem;
  animation: pulse 2s infinite;
}

.dashboard-subtitle {
  font-size: 1.2rem;
  opacity: 0.9;
  margin: 0;
}

.quick-actions {
  display: flex;
  gap: 1rem;
}

.action-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.action-btn.primary {
  background: white;
  color: #667eea;
}

.action-btn.secondary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.action-btn.tertiary {
  background: transparent;
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.metrics-grid {
  max-width: 1400px;
  margin: 0 auto 2rem;
  padding: 0 2rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.metric-card {
  background: var(--surface-color);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: var(--shadow-sm);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.3s ease;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.metric-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
}

.metric-icon.projects { background: linear-gradient(135deg, #667eea, #764ba2); }
.metric-icon.automations { background: linear-gradient(135deg, #f093fb, #f5576c); }
.metric-icon.productivity { background: linear-gradient(135deg, #4facfe, #00f2fe); }
.metric-icon.savings { background: linear-gradient(135deg, #43e97b, #38f9d7); }

.metric-content {
  flex: 1;
}

.metric-value {
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 0.25rem 0;
  color: var(--text-primary);
}

.metric-label {
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin: 0 0 0.5rem 0;
}

.metric-change {
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.metric-change.positive {
  background: rgba(67, 233, 123, 0.1);
  color: #43e97b;
}

.dashboard-main {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.panel-section {
  background: var(--surface-color);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: var(--shadow-sm);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--border-color);
}

.section-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-primary);
}

.view-all-btn, .refresh-btn {
  background: none;
  border: none;
  color: var(--primary-color);
  cursor: pointer;
  font-weight: 500;
  padding: 0.5rem;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

.view-all-btn:hover, .refresh-btn:hover {
  background: rgba(102, 126, 234, 0.1);
}

.projects-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.project-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  cursor: pointer;
  transition: all 0.3s ease;
}

.project-item:hover {
  border-color: var(--primary-color);
  background: rgba(102, 126, 234, 0.05);
}

.project-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.1rem;
}

.project-icon.excel { background: #217346; }
.project-icon.powerpoint { background: #d24726; }
.project-icon.word { background: #2b579a; }
.project-icon.project { background: #0078d4; }
.project-icon.macro { background: #6c5ce7; }
.project-icon.integration { background: #fd79a8; }

.project-info {
  flex: 1;
}

.project-name {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.25rem 0;
  color: var(--text-primary);
}

.project-description {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0 0 0.5rem 0;
  line-height: 1.4;
}

.project-meta {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.project-date {
  font-size: 0.75rem;
  color: var(--text-tertiary);
}

.project-status {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-weight: 500;
}

.project-status.active {
  background: rgba(67, 233, 123, 0.1);
  color: #43e97b;
}

.project-status.completed {
  background: rgba(116, 75, 162, 0.1);
  color: #764ba2;
}

.project-status.in-progress {
  background: rgba(245, 87, 108, 0.1);
  color: #f5576c;
}

.project-actions {
  display: flex;
  gap: 0.5rem;
}

.action-icon {
  width: 32px;
  height: 32px;
  border: none;
  background: none;
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.action-icon:hover {
  background: var(--hover-color);
  color: var(--primary-color);
}

.agent-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  font-weight: 500;
  padding: 0.5rem 0.75rem;
  border-radius: 20px;
}

.agent-status.active {
  background: rgba(67, 233, 123, 0.1);
  color: #43e97b;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  animation: pulse 2s infinite;
}

.agent-panel {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.agent-avatar {
  position: relative;
  flex-shrink: 0;
}

.avatar-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
}

.avatar-pulse {
  position: absolute;
  top: -4px;
  left: -4px;
  right: -4px;
  bottom: -4px;
  border: 2px solid #43e97b;
  border-radius: 50%;
  opacity: 0;
}

.avatar-pulse.active {
  animation: pulse-ring 2s infinite;
}

.agent-info h4 {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: var(--text-primary);
}

.agent-info p {
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin: 0 0 1rem 0;
  line-height: 1.4;
}

.agent-capabilities {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.capability-tag {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  background: rgba(102, 126, 234, 0.1);
  color: var(--primary-color);
  border-radius: 12px;
  font-weight: 500;
}

.chat-with-agent-btn {
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
}

.chat-with-agent-btn:hover {
  background: var(--primary-hover);
  transform: translateY(-1px);
}

.chart-controls select {
  padding: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background: var(--surface-color);
  color: var(--text-primary);
}

.chart-container {
  height: 200px;
  margin-bottom: 1rem;
}

.productivity-chart {
  width: 100%;
  height: 100%;
}

.chart-insights {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.insight-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
}

.insight-label {
  color: var(--text-secondary);
}

.insight-value {
  font-weight: 600;
  color: var(--text-primary);
}

.predictions-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.prediction-item {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  border-radius: 8px;
  border-left: 4px solid;
}

.prediction-item.high {
  border-left-color: #f5576c;
  background: rgba(245, 87, 108, 0.05);
}

.prediction-item.medium {
  border-left-color: #fdcb6e;
  background: rgba(253, 203, 110, 0.05);
}

.prediction-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--primary-color);
  color: white;
  flex-shrink: 0;
}

.prediction-content {
  flex: 1;
}

.prediction-title {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: var(--text-primary);
}

.prediction-description {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin: 0 0 0.5rem 0;
  line-height: 1.4;
}

.prediction-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.75rem;
}

.confidence {
  color: var(--text-tertiary);
}

.impact.high {
  color: #f5576c;
  font-weight: 600;
}

.impact.medium {
  color: #fdcb6e;
  font-weight: 600;
}

.apply-prediction-btn {
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.apply-prediction-btn:hover {
  background: var(--primary-hover);
}

.activity-timeline {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.activity-item {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.activity-time {
  font-size: 0.75rem;
  color: var(--text-tertiary);
  min-width: 60px;
  text-align: right;
  margin-top: 0.25rem;
}

.activity-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  color: white;
  flex-shrink: 0;
}

.activity-icon.project { background: #0078d4; }
.activity-icon.automation { background: #6c5ce7; }
.activity-icon.template { background: #fd79a8; }
.activity-icon.agent { background: #43e97b; }

.activity-content {
  flex: 1;
}

.activity-description {
  font-size: 0.85rem;
  color: var(--text-primary);
  margin: 0 0 0.25rem 0;
}

.activity-project {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-container {
  background: var(--surface-color);
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: var(--shadow-lg);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.modal-header h3 {
  margin: 0;
  color: var(--text-primary);
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.modal-close:hover {
  background: var(--hover-color);
  color: var(--text-primary);
}

.modal-content {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--text-primary);
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--surface-color);
  color: var(--text-primary);
  font-size: 0.9rem;
  transition: border-color 0.3s ease;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--primary-color);
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
}

.btn-secondary,
.btn-primary {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-secondary {
  background: var(--surface-secondary);
  color: var(--text-secondary);
}

.btn-primary {
  background: var(--primary-color);
  color: white;
}

.btn-secondary:hover {
  background: var(--hover-color);
}

.btn-primary:hover {
  background: var(--primary-hover);
}

/* Animaciones */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@keyframes pulse-ring {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(1.2);
    opacity: 0;
  }
}

/* Responsive */
@media (max-width: 1200px) {
  .dashboard-main {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 1.5rem;
    text-align: center;
  }
  
  .quick-actions {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .dashboard-main {
    padding: 0 1rem;
  }
  
  .dashboard-title {
    font-size: 2rem;
  }
}
</style>