import { apiConfig } from '@/config/api.config'
import { useAuthStore } from '@/stores/authStore'

export type WebSocketEventType =
  | 'message:new'
  | 'message:edit'
  | 'message:delete'
  | 'user:online'
  | 'user:offline'
  | 'typing:start'
  | 'typing:stop'

export interface WebSocketMessage {
  type: WebSocketEventType
  data: any
  timestamp: string
}

class WebSocketService {
  private ws: WebSocket | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 3000
  private listeners: Map<WebSocketEventType, Set<(data: any) => void>> = new Map()
  private token: string | null = null

  reconnect(token: string) {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.connect(token)
  }

  connect(token: string) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return
    }

    this.token = token
    const wsUrl = `${apiConfig.wsURL}?token=${token}`

    this.ws = new WebSocket(wsUrl)

    this.ws.onopen = () => {
      console.log('WebSocket connected')
      this.reconnectAttempts = 0
    }

    this.ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data)
        this.handleMessage(message)
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error)
      }
    }

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error)
    }

    this.ws.onclose = () => {
      console.log('WebSocket disconnected')
      this.handleReconnect()
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.listeners.clear()
  }

  private async handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts && this.token) {
      this.reconnectAttempts++
      console.log(`Reconnecting... Attempt ${this.reconnectAttempts}`)

      try {
        // Attempt to refresh the token before reconnecting
        await useAuthStore.getState().refreshToken()
        const newToken = useAuthStore.getState().token

        if (newToken) {
          console.log('Token refreshed, reconnecting WebSocket')
          this.token = newToken
        }
      } catch (error) {
        console.error('Failed to refresh token during reconnection:', error)
        // If token refresh fails, continue with existing token
        // The auth store will handle logout if necessary
      }

      setTimeout(() => {
        this.connect(this.token!)
      }, this.reconnectDelay * this.reconnectAttempts)
    }
  }

  private handleMessage(message: WebSocketMessage) {
    const listeners = this.listeners.get(message.type)
    if (listeners) {
      listeners.forEach((callback) => callback(message.data))
    }
  }

  on(event: WebSocketEventType, callback: (data: any) => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)!.add(callback)
  }

  off(event: WebSocketEventType, callback: (data: any) => void) {
    const listeners = this.listeners.get(event)
    if (listeners) {
      listeners.delete(callback)
    }
  }

  send(type: WebSocketEventType, data: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, data }))
    }
  }
}

export const websocketService = new WebSocketService()
