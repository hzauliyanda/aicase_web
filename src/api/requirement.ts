import request from '@/utils/request'
import type {
  Requirement,
  CreateRequirementRequest,
  ApiResponse,
  PaginationResponse,
  PaginationParams
} from '@/types'

export const createRequirement = (data: CreateRequirementRequest) => {
  return request.post<ApiResponse<Requirement>>('/requirements', data)
}

export const getRequirementList = (params: PaginationParams & { status?: string }) => {
  return request.get<ApiResponse<PaginationResponse<Requirement>>>('/requirements', { params })
}

export const getRequirementDetail = (id: number) => {
  return request.get<ApiResponse<Requirement>>(`/requirements/${id}`)
}

export const updateRequirement = (id: number, data: Partial<Requirement>) => {
  return request.put<ApiResponse<Requirement>>(`/requirements/${id}`, data)
}

export const deleteRequirement = (id: number) => {
  return request.delete<ApiResponse<void>>(`/requirements/${id}`)
}

export const generateTestCases = (id: number, options: {
  ai_model?: string
  options?: {
    generate_points?: boolean
    generate_cases?: boolean
    max_cases_per_point?: number
  }
}) => {
  return request.post<ApiResponse<{ task_id: string; status: string; estimated_time: number }>>(
    `/requirements/${id}/generate`,
    options
  )
}

export const clearTestCases = (id: number) => {
  return request.delete<ApiResponse<{ cleared_count: number }>>(`/requirements/${id}/cases`)
}
