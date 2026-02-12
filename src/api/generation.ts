import request from '@/utils/request'

export interface GenerationTask {
  id: string
  requirement_id: number
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress?: {
    total: number
    processed: number
    percentage: number
  }
  current_step?: string
  started_at?: string
  completed_at?: string
}

export const getTaskStatus = (taskId: string) => {
  return request.get(`/tasks/${taskId}`)
}

export interface WebSocketMessage {
  type: 'progress' | 'case_generated' | 'completed' | 'error'
  data: any
}
