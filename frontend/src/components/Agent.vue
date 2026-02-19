<template>
  <div class="agent-container">
    <!-- Header del Agente -->
    <div class="agent-header">
      <div class="agent-avatar-large">
        <div class="avatar-icon">🤖</div>
        <div class="avatar-status" :class="agentStatus">
          <span class="status-dot"></span>
        </div>
      </div>
      
      <div class="agent-info">
        <h1 class="agent-name">Agente KODEBAEN</h1>
        <p class="agent-description">
          Asistente IA especializado en soluciones Office empresariales
        </p>
        <div class="agent-capabilities">
          <span class="capability">Excel Macros</span>
          <span class="capability">PowerPoint Automation</span>
          <span class="capability">Word Templates</span>
          <span class="capability">Project Management</span>
          <span class="capability">Predictive Analytics</span>
        </div>
      </div>
      
      <div class="agent-controls">
        <button class="control-btn" :class="{ active: mode === 'chat' }" @click="setMode('chat')">
          <i class="fas fa-comments"></i>
          Chat
        </button>
        <button class="control-btn" :class="{ active: mode === 'automation' }" @click="setMode('automation')">
          <i class="fas fa-cogs"></i>
          Automatización
        </button>
        <button class="control-btn" :class="{ active: mode === 'analysis' }" @click="setMode('analysis')">
          <i class="fas fa-chart-line"></i>
          Análisis
        </button>
      </div>
    </div>

    <!-- Contenido principal -->
    <div class="agent-main">
      <!-- Modo Chat -->
      <div v-if="mode === 'chat'" class="chat-mode">
        <div class="chat-container">
          <div class="chat-messages" ref="chatMessages">
            <div 
              v-for="message in chatHistory" 
              :key="message.id"
              class="message"
              :class="{ 'user': message.sender === 'user', 'agent': message.sender === 'agent' }"
            >
              <div class="message-avatar">
                <i v-if="message.sender === 'user'" class="fas fa-user"></i>
                <span v-else>🤖</span>
              </div>
              <div class="message-content">
                <div class="message-text" v-html="message.content"></div>
                <div class="message-time">{{ formatTime(message.timestamp) }}</div>
                <div v-if="message.attachments" class="message-attachments">
                  <div 
                    v-for="attachment in message.attachments" 
                    :key="attachment.id"
                    class="attachment"
                    @click="downloadAttachment(attachment)"
                  >
                    <i :class="getAttachmentIcon(attachment.type)"></i>
                    <span>{{ attachment.name }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Indicador de escritura -->
            <div v-if="isTyping" class="message agent typing">
              <div class="message-avatar">🤖</div>
              <div class="message-content">
                <div class="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="chat-input-container">
            <div class="input-toolbar">
              <button class="toolbar-btn" @click="attachFile" title="Adjuntar archivo">
                <i class="fas fa-paperclip"></i>
              </button>
              <button class="toolbar-btn" @click="insertTemplate" title="Insertar template">
                <i class="fas fa-file-alt"></i>
              </button>
              <button class="toolbar-btn" @click="voiceInput" title="Entrada de voz">
                <i class="fas fa-microphone"></i>
              </button>
            </div>
            
            <div class="input-area">
              <textarea
                v-model="currentMessage"
                @keydown="handleKeyDown"
                placeholder="Escribe tu mensaje aquí... (Shift+Enter para nueva línea)"
                class="chat-input"
                rows="1"
                ref="chatInput"
              ></textarea>
              <button 
                class="send-btn" 
                @click="sendMessage"
                :disabled="!currentMessage.trim() || isTyping"
              >
                <i class="fas fa-paper-plane"></i>
              </button>
            </div>
          </div>
        </div>
        
        <!-- Panel lateral con sugerencias -->
        <div class="chat-sidebar">
          <div class="suggestions-panel">
            <h3>Sugerencias Rápidas</h3>
            <div class="suggestion-categories">
              <div class="category">
                <h4>Excel</h4>
                <button 
                  v-for="suggestion in excelSuggestions" 
                  :key="suggestion.id"
                  class="suggestion-btn"
                  @click="applySuggestion(suggestion.text)"
                >
                  {{ suggestion.text }}
                </button>
              </div>
              
              <div class="category">
                <h4>PowerPoint</h4>
                <button 
                  v-for="suggestion in powerpointSuggestions" 
                  :key="suggestion.id"
                  class="suggestion-btn"
                  @click="applySuggestion(suggestion.text)"
                >
                  {{ suggestion.text }}
                </button>
              </div>
              
              <div class="category">
                <h4>Automatización</h4>
                <button 
                  v-for="suggestion in automationSuggestions" 
                  :key="suggestion.id"
                  class="suggestion-btn"
                  @click="applySuggestion(suggestion.text)"
                >
                  {{ suggestion.text }}
                </button>
              </div>
            </div>
          </div>
          
          <div class="context-panel">
            <h3>Contexto Actual</h3>
            <div class="context-info">
              <div class="context-item">
                <span class="label">Proyecto:</span>
                <span class="value">{{ currentContext.project || 'Ninguno' }}</span>
              </div>
              <div class="context-item">
                <span class="label">Archivo:</span>
                <span class="value">{{ currentContext.file || 'Ninguno' }}</span>
              </div>
              <div class="context-item">
                <span class="label">Modo:</span>
                <span class="value">{{ currentContext.mode || 'General' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modo Automatización -->
      <div v-if="mode === 'automation'" class="automation-mode">
        <div class="automation-grid">
          <!-- Panel de creación de automatizaciones -->
          <div class="automation-panel">
            <h2>Crear Automatización</h2>
            
            <div class="automation-form">
              <div class="form-group">
                <label>Tipo de Automatización</label>
                <select v-model="newAutomation.type">
                  <option value="">Seleccionar tipo</option>
                  <option value="excel-macro">Macro de Excel</option>
                  <option value="powerpoint-template">Template PowerPoint</option>
                  <option value="word-automation">Automatización Word</option>
                  <option value="data-processing">Procesamiento de Datos</option>
                  <option value="report-generation">Generación de Reportes</option>
                </select>
              </div>
              
              <div class="form-group">
                <label>Nombre</label>
                <input 
                  type="text" 
                  v-model="newAutomation.name"
                  placeholder="Ej: Reporte Mensual de Ventas"
                >
              </div>
              
              <div class="form-group">
                <label>Descripción</label>
                <textarea 
                  v-model="newAutomation.description"
                  placeholder="Describe qué hace esta automatización..."
                  rows="3"
                ></textarea>
              </div>
              
              <div class="form-group">
                <label>Trigger</label>
                <select v-model="newAutomation.trigger">
                  <option value="manual">Manual</option>
                  <option value="schedule">Programado</option>
                  <option value="file-change">Cambio de archivo</option>
                  <option value="email">Email recibido</option>
                </select>
              </div>
              
              <div v-if="newAutomation.trigger === 'schedule'" class="form-group">
                <label>Programación</label>
                <select v-model="newAutomation.schedule">
                  <option value="daily">Diario</option>
                  <option value="weekly">Semanal</option>
                  <option value="monthly">Mensual</option>
                  <option value="custom">Personalizado</option>
                </select>
              </div>
              
              <button class="create-automation-btn" @click="createAutomation">
                <i class="fas fa-plus"></i>
                Crear Automatización
              </button>
            </div>
          </div>
          
          <!-- Lista de automatizaciones existentes -->
          <div class="automations-list">
            <h2>Automatizaciones Activas</h2>
            
            <div class="automation-items">
              <div 
                v-for="automation in automations" 
                :key="automation.id"
                class="automation-item"
                :class="{ active: automation.status === 'active' }"
              >
                <div class="automation-icon" :class="automation.type">
                  <i :class="getAutomationIcon(automation.type)"></i>
                </div>
                
                <div class="automation-info">
                  <h4>{{ automation.name }}</h4>
                  <p>{{ automation.description }}</p>
                  <div class="automation-meta">
                    <span class="trigger">{{ automation.trigger }}</span>
                    <span class="last-run">{{ formatDate(automation.lastRun) }}</span>
                  </div>
                </div>
                
                <div class="automation-controls">
                  <button 
                    class="control-btn"
                    @click="toggleAutomation(automation)"
                    :title="automation.status === 'active' ? 'Pausar' : 'Activar'"
                  >
                    <i :class="automation.status === 'active' ? 'fas fa-pause' : 'fas fa-play'"></i>
                  </button>
                  <button class="control-btn" @click="editAutomation(automation)" title="Editar">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button class="control-btn" @click="runAutomation(automation)" title="Ejecutar">
                    <i class="fas fa-play-circle"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modo Análisis -->
      <div v-if="mode === 'analysis'" class="analysis-mode">
        <div class="analysis-dashboard">
          <!-- Métricas de análisis -->
          <div class="analysis-metrics">
            <div class="metric-card">
              <div class="metric-icon">
                <i class="fas fa-file-excel"></i>
              </div>
              <div class="metric-info">
                <h3>{{ analysisData.excelFiles }}</h3>
                <p>Archivos Excel</p>
              </div>
            </div>
            
            <div class="metric-card">
              <div class="metric-icon">
                <i class="fas fa-cogs"></i>
              </div>
              <div class="metric-info">
                <h3>{{ analysisData.macros }}</h3>
                <p>Macros Activos</p>
              </div>
            </div>
            
            <div class="metric-card">
              <div class="metric-icon">
                <i class="fas fa-clock"></i>
              </div>
              <div class="metric-info">
                <h3>{{ analysisData.timeSaved }}h</h3>
                <p>Tiempo Ahorrado</p>
              </div>
            </div>
            
            <div class="metric-card">
              <div class="metric-icon">
                <i class="fas fa-chart-line"></i>
              </div>
              <div class="metric-info">
                <h3>{{ analysisData.efficiency }}%</h3>
                <p>Eficiencia</p>
              </div>
            </div>
          </div>
          
          <!-- Gráficos de análisis -->
          <div class="analysis-charts">
            <div class="chart-panel">
              <h3>Uso de Herramientas</h3>
              <canvas ref="toolsChart" class="analysis-chart"></canvas>
            </div>
            
            <div class="chart-panel">
              <h3>Productividad por Día</h3>
              <canvas ref="productivityChart" class="analysis-chart"></canvas>
            </div>
          </div>
          
          <!-- Recomendaciones IA -->
          <div class="ai-recommendations">
            <h3>Recomendaciones IA</h3>
            <div class="recommendations-list">
              <div 
                v-for="recommendation in aiRecommendations" 
                :key="recommendation.id"
                class="recommendation-item"
                :class="recommendation.priority"
              >
                <div class="recommendation-icon">
                  <i :class="recommendation.icon"></i>
                </div>
                <div class="recommendation-content">
                  <h4>{{ recommendation.title }}</h4>
                  <p>{{ recommendation.description }}</p>
                  <div class="recommendation-impact">
                    <span class="impact-label">Impacto estimado:</span>
                    <span class="impact-value">{{ recommendation.impact }}</span>
                  </div>
                </div>
                <button class="apply-btn" @click="applyRecommendation(recommendation)">
                  Aplicar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'

export default {
  name: 'Agent',
  setup() {
    const route = useRoute()
    
    // Estado reactivo
    const mode = ref('chat')
    const agentStatus = ref('online')
    const isTyping = ref(false)
    const currentMessage = ref('')
    const chatMessages = ref(null)
    const chatInput = ref(null)
    
    const currentContext = reactive({
      project: null,
      file: null,
      mode: 'General'
    })
    
    const chatHistory = reactive([
      {
        id: 1,
        sender: 'agent',
        content: '¡Hola! Soy el Agente KODEBAEN, tu asistente especializado en soluciones Office empresariales. ¿En qué puedo ayudarte hoy?',
        timestamp: new Date(Date.now() - 5 * 60 * 1000)
      },
      {
        id: 2,
        sender: 'agent',
        content: 'Puedo ayudarte con:<br>• Crear macros de Excel<br>• Automatizar PowerPoint<br>• Generar templates de Word<br>• Análisis predictivo<br>• Gestión de proyectos',
        timestamp: new Date(Date.now() - 4 * 60 * 1000)
      }
    ])
    
    const newAutomation = reactive({
      type: '',
      name: '',
      description: '',
      trigger: 'manual',
      schedule: 'daily'
    })
    
    const automations = reactive([
      {
        id: 1,
        name: 'Reporte Semanal de Ventas',
        description: 'Genera automáticamente el reporte de ventas cada lunes',
        type: 'excel-macro',
        trigger: 'schedule',
        status: 'active',
        lastRun: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        id: 2,
        name: 'Presentación Mensual',
        description: 'Crea presentación ejecutiva con datos del mes',
        type: 'powerpoint-template',
        trigger: 'manual',
        status: 'active',
        lastRun: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      },
      {
        id: 3,
        name: 'Procesamiento de Facturas',
        description: 'Extrae datos de facturas y actualiza base de datos',
        type: 'data-processing',
        trigger: 'file-change',
        status: 'paused',
        lastRun: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      }
    ])
    
    const analysisData = reactive({
      excelFiles: 47,
      macros: 23,
      timeSaved: 156,
      efficiency: 94
    })
    
    const aiRecommendations = reactive([
      {
        id: 1,
        title: 'Optimizar Macro de Inventario',
        description: 'Tu macro de inventario puede optimizarse para reducir tiempo de ejecución en 60%',
        icon: 'fas fa-rocket',
        priority: 'high',
        impact: '+2.5h/semana'
      },
      {
        id: 2,
        title: 'Automatizar Reportes Diarios',
        description: 'Detectamos un patrón repetitivo en tus reportes diarios que puede automatizarse',
        icon: 'fas fa-robot',
        priority: 'medium',
        impact: '+1.2h/día'
      },
      {
        id: 3,
        title: 'Template PowerPoint Personalizado',
        description: 'Basado en tu estilo, podemos crear un template que ahorre 30 min por presentación',
        icon: 'fas fa-file-powerpoint',
        priority: 'low',
        impact: '+30min/presentación'
      }
    ])
    
    // Sugerencias rápidas
    const excelSuggestions = [
      { id: 1, text: 'Crear macro para consolidar datos' },
      { id: 2, text: 'Generar gráfico dinámico' },
      { id: 3, text: 'Automatizar formato de tabla' },
      { id: 4, text: 'Crear dashboard interactivo' }
    ]
    
    const powerpointSuggestions = [
      { id: 1, text: 'Crear template corporativo' },
      { id: 2, text: 'Automatizar inserción de gráficos' },
      { id: 3, text: 'Generar presentación desde datos' },
      { id: 4, text: 'Aplicar animaciones consistentes' }
    ]
    
    const automationSuggestions = [
      { id: 1, text: 'Programar envío de reportes' },
      { id: 2, text: 'Automatizar backup de archivos' },
      { id: 3, text: 'Crear workflow de aprobaciones' },
      { id: 4, text: 'Integrar con sistema ERP' }
    ]
    
    // Métodos
    const setMode = (newMode) => {
      mode.value = newMode
    }
    
    const sendMessage = async () => {
      if (!currentMessage.value.trim() || isTyping.value) return
      
      // Agregar mensaje del usuario
      const userMessage = {
        id: Date.now(),
        sender: 'user',
        content: currentMessage.value,
        timestamp: new Date()
      }
      
      chatHistory.push(userMessage)
      
      const messageText = currentMessage.value
      currentMessage.value = ''
      
      // Scroll al final
      nextTick(() => {
        scrollToBottom()
      })
      
      // Simular respuesta del agente
      isTyping.value = true
      
      setTimeout(() => {
        const agentResponse = generateAgentResponse(messageText)
        chatHistory.push(agentResponse)
        isTyping.value = false
        
        nextTick(() => {
          scrollToBottom()
        })
      }, 1500 + Math.random() * 1000)
    }
    
    const generateAgentResponse = (userMessage) => {
      const responses = [
        {
          keywords: ['excel', 'macro', 'hoja'],
          response: 'Perfecto, puedo ayudarte con Excel. ¿Qué tipo de macro necesitas? Puedo crear macros para:<br>• Automatizar cálculos<br>• Formatear datos<br>• Generar reportes<br>• Consolidar información'
        },
        {
          keywords: ['powerpoint', 'presentación', 'slides'],
          response: 'Excelente, trabajemos en PowerPoint. Puedo ayudarte a:<br>• Crear templates personalizados<br>• Automatizar la inserción de contenido<br>• Generar presentaciones desde datos<br>• Aplicar formatos consistentes'
        },
        {
          keywords: ['word', 'documento', 'template'],
          response: 'Genial, para Word puedo asistirte con:<br>• Templates personalizados<br>• Automatización de documentos<br>• Combinación de correspondencia<br>• Formatos corporativos'
        },
        {
          keywords: ['automatizar', 'automatización', 'proceso'],
          response: 'La automatización es mi especialidad. Puedo crear soluciones para:<br>• Procesos repetitivos<br>• Generación de reportes<br>• Integración entre aplicaciones<br>• Workflows personalizados<br><br>¿Qué proceso específico quieres automatizar?'
        },
        {
          keywords: ['dashboard', 'gráfico', 'análisis'],
          response: 'Los dashboards son muy útiles para visualizar datos. Puedo crear:<br>• Dashboards interactivos en Excel<br>• Gráficos dinámicos<br>• Indicadores KPI<br>• Reportes automatizados<br><br>¿Qué tipo de datos quieres visualizar?'
        }
      ]
      
      const lowerMessage = userMessage.toLowerCase()
      
      for (const response of responses) {
        if (response.keywords.some(keyword => lowerMessage.includes(keyword))) {
          return {
            id: Date.now(),
            sender: 'agent',
            content: response.response,
            timestamp: new Date()
          }
        }
      }
      
      // Respuesta por defecto
      return {
        id: Date.now(),
        sender: 'agent',
        content: 'Entiendo tu consulta. Como agente especializado en Office, puedo ayudarte con Excel, PowerPoint, Word y automatizaciones. ¿Podrías ser más específico sobre lo que necesitas?',
        timestamp: new Date()
      }
    }
    
    const handleKeyDown = (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault()
        sendMessage()
      }
    }
    
    const scrollToBottom = () => {
      if (chatMessages.value) {
        chatMessages.value.scrollTop = chatMessages.value.scrollHeight
      }
    }
    
    const applySuggestion = (suggestionText) => {
      currentMessage.value = suggestionText
      chatInput.value?.focus()
    }
    
    const attachFile = () => {
      // Implementar adjuntar archivo
      console.log('Adjuntar archivo')
    }
    
    const insertTemplate = () => {
      // Implementar insertar template
      console.log('Insertar template')
    }
    
    const voiceInput = () => {
      // Implementar entrada de voz
      console.log('Entrada de voz')
    }
    
    const createAutomation = () => {
      if (!newAutomation.name || !newAutomation.type) {
        window.showToast({
          type: 'error',
          title: 'Error',
          message: 'Por favor completa todos los campos requeridos.'
        })
        return
      }
      
      const automation = {
        id: Date.now(),
        name: newAutomation.name,
        description: newAutomation.description,
        type: newAutomation.type,
        trigger: newAutomation.trigger,
        schedule: newAutomation.schedule,
        status: 'active',
        lastRun: null
      }
      
      automations.push(automation)
      
      // Limpiar formulario
      Object.assign(newAutomation, {
        type: '',
        name: '',
        description: '',
        trigger: 'manual',
        schedule: 'daily'
      })
      
      window.showToast({
        type: 'success',
        title: 'Automatización Creada',
        message: `La automatización "${automation.name}" ha sido creada exitosamente.`
      })
    }
    
    const toggleAutomation = (automation) => {
      automation.status = automation.status === 'active' ? 'paused' : 'active'
      
      window.showToast({
        type: 'info',
        title: 'Estado Actualizado',
        message: `La automatización "${automation.name}" ha sido ${automation.status === 'active' ? 'activada' : 'pausada'}.`
      })
    }
    
    const editAutomation = (automation) => {
      // Implementar edición de automatización
      console.log('Editando automatización:', automation)
    }
    
    const runAutomation = (automation) => {
      automation.lastRun = new Date()
      
      window.showToast({
        type: 'success',
        title: 'Automatización Ejecutada',
        message: `La automatización "${automation.name}" se ha ejecutado correctamente.`
      })
    }
    
    const applyRecommendation = (recommendation) => {
      window.showToast({
        type: 'success',
        title: 'Recomendación Aplicada',
        message: `Se ha aplicado la recomendación: ${recommendation.title}`
      })
    }
    
    const getAutomationIcon = (type) => {
      const icons = {
        'excel-macro': 'fas fa-file-excel',
        'powerpoint-template': 'fas fa-file-powerpoint',
        'word-automation': 'fas fa-file-word',
        'data-processing': 'fas fa-database',
        'report-generation': 'fas fa-chart-bar'
      }
      return icons[type] || 'fas fa-cog'
    }
    
    const getAttachmentIcon = (type) => {
      const icons = {
        'excel': 'fas fa-file-excel',
        'powerpoint': 'fas fa-file-powerpoint',
        'word': 'fas fa-file-word',
        'pdf': 'fas fa-file-pdf',
        'image': 'fas fa-file-image'
      }
      return icons[type] || 'fas fa-file'
    }
    
    const downloadAttachment = (attachment) => {
      // Implementar descarga de adjunto
      console.log('Descargando:', attachment)
    }
    
    const formatTime = (date) => {
      return date.toLocaleTimeString('es-ES', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    }
    
    const formatDate = (date) => {
      if (!date) return 'Nunca'
      
      const now = new Date()
      const diff = now - date
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      
      if (days === 0) return 'Hoy'
      if (days === 1) return 'Ayer'
      if (days < 7) return `Hace ${days} días`
      
      return date.toLocaleDateString('es-ES')
    }
    
    const initCharts = () => {
      // Inicializar gráficos (simulado)
      nextTick(() => {
        // En producción usarías Chart.js o similar
        console.log('Inicializando gráficos de análisis')
      })
    }
    
    // Watchers
    watch(mode, (newMode) => {
      if (newMode === 'analysis') {
        setTimeout(initCharts, 100)
      }
    })
    
    // Lifecycle
    onMounted(() => {
      // Verificar si hay un modo específico en la query
      if (route.query.mode) {
        setMode(route.query.mode)
      }
      
      // Auto-scroll al final del chat
      setTimeout(scrollToBottom, 100)
    })
    
    return {
      // Estado
      mode,
      agentStatus,
      isTyping,
      currentMessage,
      chatMessages,
      chatInput,
      currentContext,
      chatHistory,
      newAutomation,
      automations,
      analysisData,
      aiRecommendations,
      excelSuggestions,
      powerpointSuggestions,
      automationSuggestions,
      
      // Métodos
      setMode,
      sendMessage,
      handleKeyDown,
      applySuggestion,
      attachFile,
      insertTemplate,
      voiceInput,
      createAutomation,
      toggleAutomation,
      editAutomation,
      runAutomation,
      applyRecommendation,
      getAutomationIcon,
      getAttachmentIcon,
      downloadAttachment,
      formatTime,
      formatDate
    }
  }
}
</script>

<style scoped>
.agent-container {
  min-height: 100vh;
  background: var(--background-color);
  display: flex;
  flex-direction: column;
}

.agent-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem;
  display: flex;
  align-items: center;
  gap: 2rem;
}

.agent-avatar-large {
  position: relative;
  flex-shrink: 0;
}

.avatar-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  backdrop-filter: blur(10px);
}

.avatar-status {
  position: absolute;
  bottom: 5px;
  right: 5px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 3px solid white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-status.online {
  background: #43e97b;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: white;
  animation: pulse 2s infinite;
}

.agent-info {
  flex: 1;
}

.agent-name {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
}

.agent-description {
  font-size: 1.2rem;
  opacity: 0.9;
  margin: 0 0 1rem 0;
}

.agent-capabilities {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.capability {
  background: rgba(255, 255, 255, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
}

.agent-controls {
  display: flex;
  gap: 1rem;
}

.control-btn {
  padding: 0.75rem 1.5rem;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
}

.control-btn:hover,
.control-btn.active {
  background: white;
  color: #667eea;
}

.agent-main {
  flex: 1;
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

/* Modo Chat */
.chat-mode {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 2rem;
  height: calc(100vh - 200px);
}

.chat-container {
  display: flex;
  flex-direction: column;
  background: var(--surface-color);
  border-radius: 12px;
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.chat-messages {
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.message {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.message.user {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 1.1rem;
}

.message.user .message-avatar {
  background: var(--primary-color);
  color: white;
}

.message.agent .message-avatar {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
}

.message-content {
  max-width: 70%;
  background: var(--surface-secondary);
  padding: 1rem;
  border-radius: 12px;
  position: relative;
}

.message.user .message-content {
  background: var(--primary-color);
  color: white;
}

.message-text {
  margin-bottom: 0.5rem;
  line-height: 1.5;
}

.message-time {
  font-size: 0.75rem;
  opacity: 0.7;
}

.message-attachments {
  margin-top: 0.5rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.attachment {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
}

.typing-indicator {
  display: flex;
  gap: 0.25rem;
  align-items: center;
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--text-secondary);
  animation: typing 1.4s infinite ease-in-out;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

.chat-input-container {
  border-top: 1px solid var(--border-color);
  padding: 1rem;
}

.input-toolbar {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.toolbar-btn {
  width: 36px;
  height: 36px;
  border: none;
  background: var(--surface-secondary);
  color: var(--text-secondary);
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.toolbar-btn:hover {
  background: var(--primary-color);
  color: white;
}

.input-area {
  display: flex;
  gap: 0.5rem;
  align-items: flex-end;
}

.chat-input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--surface-color);
  color: var(--text-primary);
  resize: none;
  min-height: 44px;
  max-height: 120px;
  font-family: inherit;
}

.chat-input:focus {
  outline: none;
  border-color: var(--primary-color);
}

.send-btn {
  width: 44px;
  height: 44px;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.send-btn:hover:not(:disabled) {
  background: var(--primary-hover);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.chat-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.suggestions-panel,
.context-panel {
  background: var(--surface-color);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: var(--shadow-sm);
}

.suggestions-panel h3,
.context-panel h3 {
  margin: 0 0 1rem 0;
  color: var(--text-primary);
  font-size: 1.1rem;
}

.suggestion-categories {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.category h4 {
  margin: 0 0 0.5rem 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
  font-weight: 600;
}

.suggestion-btn {
  display: block;
  width: 100%;
  text-align: left;
  padding: 0.5rem;
  background: none;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  color: var(--text-primary);
  cursor: pointer;
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
  transition: all 0.3s ease;
}

.suggestion-btn:hover {
  border-color: var(--primary-color);
  background: rgba(102, 126, 234, 0.05);
}

.context-info {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.context-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.context-item .label {
  font-weight: 600;
  color: var(--text-secondary);
  font-size: 0.85rem;
}

.context-item .value {
  color: var(--text-primary);
  font-size: 0.85rem;
}

/* Modo Automatización */
.automation-mode {
  height: calc(100vh - 200px);
}

.automation-grid {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 2rem;
  height: 100%;
}

.automation-panel {
  background: var(--surface-color);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: var(--shadow-sm);
  height: fit-content;
}

.automation-panel h2 {
  margin: 0 0 1.5rem 0;
  color: var(--text-primary);
}

.automation-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 600;
  color: var(--text-primary);
  font-size: 0.9rem;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--surface-color);
  color: var(--text-primary);
  font-size: 0.9rem;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--primary-color);
}

.create-automation-btn {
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
  justify-content: center;
  transition: all 0.3s ease;
  margin-top: 1rem;
}

.create-automation-btn:hover {
  background: var(--primary-hover);
}

.automations-list {
  background: var(--surface-color);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: var(--shadow-sm);
  overflow-y: auto;
}

.automations-list h2 {
  margin: 0 0 1.5rem 0;
  color: var(--text-primary);
}

.automation-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.automation-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  transition: all 0.3s ease;
}

.automation-item.active {
  border-color: #43e97b;
  background: rgba(67, 233, 123, 0.05);
}

.automation-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.1rem;
  flex-shrink: 0;
}

.automation-icon.excel-macro { background: #217346; }
.automation-icon.powerpoint-template { background: #d24726; }
.automation-icon.word-automation { background: #2b579a; }
.automation-icon.data-processing { background: #0078d4; }
.automation-icon.report-generation { background: #6c5ce7; }

.automation-info {
  flex: 1;
}

.automation-info h4 {
  margin: 0 0 0.25rem 0;
  color: var(--text-primary);
  font-size: 1rem;
}

.automation-info p {
  margin: 0 0 0.5rem 0;
  color: var(--text-secondary);
  font-size: 0.85rem;
  line-height: 1.4;
}

.automation-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.75rem;
}

.trigger {
  color: var(--primary-color);
  font-weight: 500;
}

.last-run {
  color: var(--text-tertiary);
}

.automation-controls {
  display: flex;
  gap: 0.5rem;
}

.automation-controls .control-btn {
  width: 36px;
  height: 36px;
  background: none;
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.automation-controls .control-btn:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

/* Modo Análisis */
.analysis-mode {
  height: calc(100vh - 200px);
  overflow-y: auto;
}

.analysis-dashboard {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.analysis-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.metric-card {
  background: var(--surface-color);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: var(--shadow-sm);
  display: flex;
  align-items: center;
  gap: 1rem;
}

.metric-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  background: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

.metric-info h3 {
  margin: 0;
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--text-primary);
}

.metric-info p {
  margin: 0.25rem 0 0 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.analysis-charts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.chart-panel {
  background: var(--surface-color);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: var(--shadow-sm);
}

.chart-panel h3 {
  margin: 0 0 1rem 0;
  color: var(--text-primary);
}

.analysis-chart {
  width: 100%;
  height: 200px;
}

.ai-recommendations {
  background: var(--surface-color);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: var(--shadow-sm);
}

.ai-recommendations h3 {
  margin: 0 0 1.5rem 0;
  color: var(--text-primary);
}

.recommendations-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.recommendation-item {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  border-radius: 8px;
  border-left: 4px solid;
}

.recommendation-item.high {
  border-left-color: #f5576c;
  background: rgba(245, 87, 108, 0.05);
}

.recommendation-item.medium {
  border-left-color: #fdcb6e;
  background: rgba(253, 203, 110, 0.05);
}

.recommendation-item.low {
  border-left-color: #74b9ff;
  background: rgba(116, 185, 255, 0.05);
}

.recommendation-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.recommendation-content {
  flex: 1;
}

.recommendation-content h4 {
  margin: 0 0 0.5rem 0;
  color: var(--text-primary);
  font-size: 1rem;
}

.recommendation-content p {
  margin: 0 0 0.5rem 0;
  color: var(--text-secondary);
  font-size: 0.85rem;
  line-height: 1.4;
}

.recommendation-impact {
  display: flex;
  gap: 0.5rem;
  font-size: 0.75rem;
}

.impact-label {
  color: var(--text-tertiary);
}

.impact-value {
  color: var(--primary-color);
  font-weight: 600;
}

.apply-btn {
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

.apply-btn:hover {
  background: var(--primary-hover);
}

/* Animaciones */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
  }
  30% {
    transform: translateY(-10px);
  }
}

/* Responsive */
@media (max-width: 1200px) {
  .chat-mode {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .automation-grid {
    grid-template-columns: 1fr;
  }
  
  .analysis-charts {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .agent-header {
    flex-direction: column;
    text-align: center;
    gap: 1rem;
  }
  
  .agent-controls {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .agent-main {
    padding: 1rem;
  }
  
  .analysis-metrics {
    grid-template-columns: 1fr;
  }
}
</style>