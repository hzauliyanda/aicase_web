// 通用类型定义

export interface ApiResponse<T = any> {
  code: number
  message?: string
  data: T
}

export interface PaginationResponse<T> {
  total: number
  items: T[]
}

export interface PaginationParams {
  page: number
  page_size: number
}
