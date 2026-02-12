import request from '@/utils/request'
import type { ApiResponse, TestPoint } from '@/types'

export const getTestPointsByRequirement = (requirementId: number) => {
  return request.get<ApiResponse<TestPoint[]>>(`/requirements/${requirementId}/test-points`)
}
