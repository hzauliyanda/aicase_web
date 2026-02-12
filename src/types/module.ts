export interface Module {
  id: number
  name: string
  parent_id?: number
  path: string
  level: number
  sort_order: number
  requirement_id: number
  created_at: string
  updated_at: string
  children?: Module[]
  test_cases?: any[]
}
