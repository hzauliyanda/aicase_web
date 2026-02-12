// 测试用例相关类型定义

import type { Module } from './module'

export interface TestCase {
  id: number
  test_point_id?: number
  requirement_id: number
  // 新的测试用例字段
  test_case_id: string          // 测试用例ID，格式：模块_功能_001
  title: string                  // 用例标题
  test_type: string              // 测试类型：功能/性能/安全/易用性/兼容性/可靠性
  priority: string               // 优先级：高/中/低
  // 模块信息
  module_name?: string           // 所属模块
  sub_module_name?: string       // 所属子模块
  module_path?: string           // 完整模块路径，如"策略中心/数据分析"
  // 测试内容
  preconditions?: string         // 前置条件
  test_steps: string             // 测试步骤，格式："步骤1：xxx；步骤2：xxx"
  test_data?: string             // 测试数据
  expected_result: string        // 预期结果
  requirement_ref?: string       // 关联需求引用
  // 标注相关字段
  label_type?: 'accurate' | 'hallucination' | 'too_coarse' | 'incomplete'  // 标注类型
  label_reason?: string          // 标注原因
  generation_type?: 'ai' | 'manual'  // 用例生成类型
  tags?: Record<string, any>     // 标签
  created_at: string
  updated_at: string
  deleted_at?: string            // 软删除时间戳
}

export interface TestPoint {
  id: number
  requirement_id: number
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  category: string
  module_path?: string           // 模块路径
  module_level?: number          // 模块层级深度
  sort_order?: number
  metadata?: Record<string, any>
  created_at: string
  updated_at: string
}

export interface UpdateTestCaseRequest {
  title?: string
  preconditions?: string
  test_steps?: string[]
  test_data?: string
  expected_result?: string
  priority?: string
  test_type?: string
}

export interface LabelStatistics {
  total_cases: number
  labeled_cases: number
  unlabeled_cases: number
  label_distribution: Record<string, number>
  accuracy_rate: number
}
