import { create } from 'zustand'
import type { 
  RealTimeStore,
  WebSocketConnection,
  RealTimeEvent,
  NotificationMessage
} from '@/types/store-types'

/**
 * Real-Time Store
 * Manages WebSocket connections, live updates, and notifications
 * Provides tenant-scoped real-time communication
 */
export const useRealTimeStore = create<RealTimeStore>((set, get) => ({
  // Initial state
  connections: {},
  globalConnection: null,
  liveUpdates: [],
  notifications: [],
  onlineUsers: {},
  autoReconnect: true,
  heartbeatInterval: 30000, // 30 seconds
  lastHeartbeat: null,
  eventSubscriptions: {},
  connecting: false,
  connectionError: null,

  // Connection management
  connectToTenant: async (tenantId: number) => {
    const state = get()
    
    // Check if already connected to this tenant
    if (state.connections[tenantId]?.status === 'connected') {
      return
    }
    
    // Skip WebSocket connection in development if VITE_ENABLE_WEBSOCKET is not set
    if (!import.meta.env.VITE_ENABLE_WEBSOCKET) {
      set((state) => ({
        connecting: false,
        connections: {
          ...state.connections,
          [tenantId]: {
            connectionId: crypto.randomUUID(),
            tenantId,
            userId: 0,
            status: 'disabled' as any,
            reconnectAttempts: 0,
            maxReconnectAttempts: 0
          }
        }
      }))
      return
    }
    
    set({ connecting: true, connectionError: null })
    
    try {
      // Create WebSocket connection
      const wsUrl = `${import.meta.env.VITE_WS_URL || 'ws://localhost:8080'}/ws/tenant/${tenantId}`
      const ws = new WebSocket(wsUrl)
      
      const connection: WebSocketConnection = {
        connectionId: crypto.randomUUID(),
        tenantId,
        userId: 0, // Would be set from auth store
        status: 'connecting',
        reconnectAttempts: 0,
        maxReconnectAttempts: 5
      }
      
      // Set up WebSocket event handlers
      ws.onopen = () => {        
        set((state) => ({
          connections: {
            ...state.connections,
            [tenantId]: {
              ...connection,
              status: 'connected'
            }
          },
          connecting: false
        }))
        
        // Start heartbeat
        get().startHeartbeat()
        
        // Send authentication message
        ws.send(JSON.stringify({
          type: 'auth',
          tenantId,
          userId: connection.userId,
          sessionId: connection.connectionId
        }))
      }
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          handleWebSocketMessage(data, tenantId)
        } catch (error) {
        }
      }
      
      ws.onclose = (event) => {
        set((state) => ({
          connections: {
            ...state.connections,
            [tenantId]: {
              ...state.connections[tenantId],
              status: 'disconnected'
            }
          }
        }))
        
        // Auto-reconnect if enabled
        if (state.autoReconnect && connection.reconnectAttempts < connection.maxReconnectAttempts) {
          setTimeout(() => {
            connection.reconnectAttempts++
            get().connectToTenant(tenantId)
          }, Math.pow(2, connection.reconnectAttempts) * 1000) // Exponential backoff
        }
      }
      
      ws.onerror = (error) => { 
        set((state) => ({
          connections: {
            ...state.connections,
            [tenantId]: {
              ...state.connections[tenantId],
              status: 'error'
            }
          },
          connectionError: 'WebSocket connection failed'
        }))
      }
      
      // Store WebSocket reference in connection object
      ;(connection as any).ws = ws
      
      set((state) => ({
        connections: {
          ...state.connections,
          [tenantId]: connection
        }
      }))
      
    } catch (error) {
      set({ 
        connecting: false,
        connectionError: error instanceof Error ? error.message : 'Connection failed'
      })
    }
  },

  connectGlobal: async () => {
    const state = get()
    
    if (state.globalConnection?.status === 'connected') {
      return
    }
    
    // Skip WebSocket connection in development if VITE_ENABLE_WEBSOCKET is not set
    if (!import.meta.env.VITE_ENABLE_WEBSOCKET) {
      set({ 
        connecting: false,
        globalConnection: {
          connectionId: crypto.randomUUID(),
          tenantId: 0,
          userId: 0,
          status: 'disabled' as any,
          reconnectAttempts: 0,
          maxReconnectAttempts: 0
        }
      })
      return
    }
    
    set({ connecting: true, connectionError: null })
    
    try {
      const wsUrl = `${import.meta.env.VITE_WS_URL || 'ws://localhost:8080'}/ws/global`
      const ws = new WebSocket(wsUrl)
      
      const connection: WebSocketConnection = {
        connectionId: crypto.randomUUID(),
        tenantId: 0, // Global connection
        userId: 0,
        status: 'connecting',
        reconnectAttempts: 0,
        maxReconnectAttempts: 5
      }
      
      ws.onopen = () => {
        set({ 
          globalConnection: { ...connection, status: 'connected' },
          connecting: false
        })
      }
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          handleWebSocketMessage(data, 0) // Global messages
        } catch (error) {
        }
      }
      
      ws.onclose = () => {
        set({ globalConnection: { ...connection, status: 'disconnected' } })
        
        if (state.autoReconnect) {
          setTimeout(() => get().connectGlobal(), 5000)
        }
      }
      
      ws.onerror = (error) => {
        set({ 
          globalConnection: { ...connection, status: 'error' },
          connectionError: 'Global WebSocket connection failed'
        })
      }
      
      // Store WebSocket reference
      ;(connection as any).ws = ws
      
      set({ globalConnection: connection })
      
    } catch (error) {
      set({ 
        connecting: false,
        connectionError: error instanceof Error ? error.message : 'Global connection failed'
      })
    }
  },

  disconnect: (tenantId?: number) => {
    const state = get()
    
    if (tenantId) {
      const connection = state.connections[tenantId]
      if (connection && (connection as any).ws) {
        ;(connection as any).ws.close()
      }
      
      set((state) => {
        const connections = { ...state.connections }
        delete connections[tenantId]
        return { connections }
      })
    } else if (state.globalConnection && (state.globalConnection as any).ws) {
      ;(state.globalConnection as any).ws.close()
      set({ globalConnection: null })
    }
  },

  disconnectAll: () => {
    const state = get()
    
    // Disconnect all tenant connections
    Object.keys(state.connections).forEach(tenantId => {
      get().disconnect(parseInt(tenantId))
    })
    
    // Disconnect global connection
    get().disconnect()
    
    // Stop heartbeat
    get().stopHeartbeat()
  },

  // Event management
  subscribeToEvent: (eventType: string, handler: (event: RealTimeEvent) => void) => {
    const subscriptionId = crypto.randomUUID()
    
    set((state) => ({
      eventSubscriptions: {
        ...state.eventSubscriptions,
        [eventType]: [
          ...(state.eventSubscriptions[eventType] || []),
          handler
        ]
      }
    }))
    
    return subscriptionId
  },

  unsubscribeFromEvent: (eventType: string, _subscriptionId: string) => {
    // For simplicity, we'll remove all handlers for the event type
    // In a real implementation, you'd track subscription IDs
    set((state) => ({
      eventSubscriptions: {
        ...state.eventSubscriptions,
        [eventType]: []
      }
    }))
  },

  emitEvent: (event: Omit<RealTimeEvent, 'eventId' | 'timestamp'>) => {
    const state = get()
    const connection = state.connections[event.tenantId]
    
    if (connection && (connection as any).ws && connection.status === 'connected') {
      const fullEvent: RealTimeEvent = {
        ...event,
        eventId: crypto.randomUUID(),
        timestamp: new Date()
      }
      
      ;(connection as any).ws.send(JSON.stringify(fullEvent))
    }
  },

  // Notification management
  markNotificationAsRead: (notificationId: string) => {
    set((state) => ({
      notifications: state.notifications.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      )
    }))
  },

  clearNotifications: (tenantId?: number) => {
    set((state) => ({
      notifications: tenantId 
        ? state.notifications.filter(n => n.tenantId !== tenantId)
        : []
    }))
  },

  addNotification: (notification: Omit<NotificationMessage, 'id' | 'createdAt'>) => {
    const fullNotification: NotificationMessage = {
      ...notification,
      id: crypto.randomUUID(),
      createdAt: new Date()
    }
    
    set((state) => ({
      notifications: [fullNotification, ...state.notifications].slice(0, 100) // Keep only latest 100
    }))
  },

  // User presence
  updateUserPresence: (userId: number, status: 'online' | 'away' | 'offline') => {
    // Implementation would send presence update via WebSocket
  },

  getUserPresence: (tenantId: number) => {
    const state = get()
    return state.onlineUsers[tenantId] || []
  },

  // Heartbeat management
  startHeartbeat: () => {
    const state = get()
    
    if ((get() as any).heartbeatTimer) {
      return // Already running
    }
    
    const heartbeatTimer = setInterval(() => {
      const currentState = get()
      
      // Send heartbeat to all connected WebSockets
      Object.values(currentState.connections).forEach(connection => {
        if (connection.status === 'connected' && (connection as any).ws) {
          ;(connection as any).ws.send(JSON.stringify({
            type: 'heartbeat',
            timestamp: new Date().toISOString()
          }))
        }
      })
      
      if (currentState.globalConnection?.status === 'connected') {
        ;(currentState.globalConnection as any).ws?.send(JSON.stringify({
          type: 'heartbeat',
          timestamp: new Date().toISOString()
        }))
      }
      
      set({ lastHeartbeat: new Date() })
    }, state.heartbeatInterval)
    
    // Store timer reference
    ;(get() as any).heartbeatTimer = heartbeatTimer
  },

  stopHeartbeat: () => {
    const heartbeatTimer = (get() as any).heartbeatTimer
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer)
      delete (get() as any).heartbeatTimer
    }
  },

  // Error handling
  clearConnectionError: () => {
    set({ connectionError: null })
  }
}))

/**
 * Handle incoming WebSocket messages
 */
function handleWebSocketMessage(data: any, tenantId: number) {
  const store = useRealTimeStore.getState()
  
  switch (data.type) {
    case 'event':
      // Add to live updates
      const event: RealTimeEvent = {
        eventId: data.eventId || crypto.randomUUID(),
        eventType: data.eventType,
        tenantId: data.tenantId || tenantId,
        userId: data.userId,
        timestamp: new Date(data.timestamp),
        data: data.data,
        broadcast: data.broadcast || false,
        recipients: data.recipients
      }
      
      useRealTimeStore.setState((state) => ({
        liveUpdates: [event, ...state.liveUpdates].slice(0, 1000) // Keep latest 1000 events
      }))
      
      // Trigger event subscribers
      const handlers = store.eventSubscriptions[data.eventType] || []
      handlers.forEach(handler => handler(event))
      break
      
    case 'notification':
      const notification: NotificationMessage = {
        id: data.id || crypto.randomUUID(),
        tenantId: data.tenantId || tenantId,
        userId: data.userId,
        type: data.notificationType || 'info',
        title: data.title,
        message: data.message,
        data: data.data,
        read: false,
        createdAt: new Date(data.timestamp),
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
        actionUrl: data.actionUrl,
        actionLabel: data.actionLabel
      }
      
      store.addNotification(notification)
      break
      
    case 'user_presence':
      useRealTimeStore.setState((state) => ({
        onlineUsers: {
          ...state.onlineUsers,
          [tenantId]: data.onlineUsers || []
        }
      }))
      break
      
    case 'heartbeat_response':
      // Update last ping time
      useRealTimeStore.setState((state) => ({
        connections: {
          ...state.connections,
          [tenantId]: {
            ...state.connections[tenantId],
            lastPingAt: new Date()
          }
        }
      }))
      break
      
    default:
  }
}

// Export type for use in components
export type { RealTimeStore }