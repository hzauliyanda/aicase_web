// 需求相关类型定义

export interface Requirement {
  id: number
  title: string
  content: string
  system_function_intro?: string
  content_hash?: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  user_id?: number
  metadata?: Record<string, any>
  created_at: string
  updated_at: string
  test_points?: TestPoint[]
  test_cases?: TestCase[]
  statistics?: RequirementStatistics
}

export interface TestPoint {
  id: number
  requirement_id: number
  title: string
  description?: string
  priority: 'high' | 'medium' | 'low'
  category?: string
  sort_order: number
  created_at: string
  updated_at: string
}

export interface RequirementStatistics {
  total_cases: number
  accurate_cases: number
  hallucination_cases: number
  too_coarse_cases: number
}

export interface CreateRequirementRequest {
  title: string
  content: string
  system_function_intro?: string
}
