import type { WebSocketMessage } from '@/api/generation'

export interface WebSocketCallbacks {
  onMessage: (data: WebSocketMessage) => void
  onError?: (error: Event) => void
  onClose?: (event: CloseEvent) => void
  onOpen?: (event: Event) => void
}

export function connectTaskWebSocket(taskId: string, callbacks: WebSocketCallbacks): WebSocket {
  const wsUrl = `ws://localhost:8080/api/v1/ws/tasks/${taskId}`
  const ws = new WebSocket(wsUrl)

  ws.onopen = (event) => {
    console.log('WebSocket连接已建立')
    callbacks.onOpen?.(event)
  }

  ws.onmessage = (event) => {
    try {
      const data: WebSocketMessage = JSON.parse(event.data)
      callbacks.onMessage(data)
    } catch (error) {
      console.error('解析WebSocket消息失败:', error)
    }
  }

  ws.onerror = (error) => {
    console.error('WebSocket错误:', error)
    callbacks.onError?.(error)
  }

  ws.onclose = (event) => {
    console.log('WebSocket连接已关闭')
    callbacks.onClose?.(event)
  }

  return ws
}
