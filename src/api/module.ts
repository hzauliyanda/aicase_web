import request from '@/utils/request'
import type { Module, ApiResponse } from '@/types'

export const getModuleTree = (requirementId: number) => {
  return request.get<ApiResponse<{ modules: Module[] }>>(
    `/requirements/${requirementId}/modules`
  )
}

export const createModule = (requirementId: number, data: {
  name: string
  parent_id?: number
  sort_order?: number
}) => {
  return request.post<ApiResponse<Module>>(
    `/requirements/${requirementId}/modules`,
    data
  )
}

export const updateModule = (requirementId: number, moduleId: number, data: {
  name?: string
  parent_id?: number
  sort_order?: number
}) => {
  return request.put<ApiResponse<Module>>(
    `/requirements/${requirementId}/modules/${moduleId}`,
    data
  )
}

export const deleteModule = (requirementId: number, moduleId: number) => {
  return request.delete<ApiResponse<void>>(
    `/requirements/${requirementId}/modules/${moduleId}`
  )
}
