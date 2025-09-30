import { useEffect } from 'react'
import { websocketService, WebSocketEventType } from '@/services/websocket.service'

export const useWebSocket = (
  event: WebSocketEventType,
  callback: (data: any) => void
) => {
  useEffect(() => {
    websocketService.on(event, callback)

    return () => {
      websocketService.off(event, callback)
    }
  }, [event, callback])
}
