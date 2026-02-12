import request from '@/utils/request'
import type {
  TestCase,
  UpdateTestCaseRequest,
  ApiResponse,
  PaginationResponse,
  PaginationParams
} from '@/types'

export const getTestCaseList = (requirementId: number, params: PaginationParams & {
  label_type?: string
  status?: string
}) => {
  return request.get<ApiResponse<PaginationResponse<TestCase>>>(
    `/requirements/${requirementId}/cases`,
    { params }
  )
}

export const getTestCaseDetail = (id: number) => {
  return request.get<ApiResponse<TestCase>>(`/test-cases/${id}`)
}

export const updateTestCase = (id: number, data: UpdateTestCaseRequest) => {
  return request.put<ApiResponse<TestCase>>(`/test-cases/${id}`, data)
}

export const createTestCase = (data: Partial<TestCase>) => {
  return request.post<ApiResponse<TestCase>>('/test-cases', data)
}

export const deleteTestCase = (id: number) => {
  return request.delete<ApiResponse<void>>(`/test-cases/${id}`)
}

export const batchUpdateTestCases = (caseIds: number[], updates: Partial<TestCase>) => {
  return request.post<ApiResponse<{ updated_count: number }>>('/test-cases/batch', {
    case_ids: caseIds,
    updates
  })
}
