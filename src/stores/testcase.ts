import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { TestCase } from '@/types'
import * as testcaseApi from '@/api/testcase'

export const useTestCaseStore = defineStore('testcase', () => {
  const testCases = ref<TestCase[]>([])
  const currentTestCase = ref<TestCase | null>(null)
  const loading = ref(false)
  const total = ref(0)

  // 获取测试用例列表
  const fetchTestCases = async (
    requirementId: number,
    params: {
      page: number
      page_size: number
      test_type?: string
      priority?: string
      label_type?: string
    }
  ) => {
    loading.value = true
    try {
      const response = await testcaseApi.getTestCaseList(requirementId, params)
      // test_steps 现在是字符串格式，不需要解析
      testCases.value = response.data.items
      total.value = response.data.total
    } catch (error) {
      console.error('获取测试用例列表失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 获取测试用例详情
  const fetchTestCaseDetail = async (id: number) => {
    loading.value = true
    try {
      const response = await testcaseApi.getTestCaseDetail(id)
      // test_steps 现在是字符串格式，不需要解析
      currentTestCase.value = response.data
      return response.data
    } catch (error) {
      console.error('获取测试用例详情失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 创建测试用例
  const createTestCase = async (data: Partial<TestCase>) => {
    try {
      const response = await testcaseApi.createTestCase(data)
      // 添加到列表中
      testCases.value.unshift(response.data)
      total.value++
      return response.data
    } catch (error) {
      console.error('创建测试用例失败:', error)
      throw error
    }
  }

  // 更新测试用例
  const updateTestCase = async (id: number, data: Partial<TestCase>) => {
    try {
      // 直接发送数据，不转换 test_steps（后端期望数组格式）
      const response = await testcaseApi.updateTestCase(id, data)
      // 更新列表中的数据
      const index = testCases.value.findIndex(tc => tc.id === id)
      if (index !== -1) {
        testCases.value[index] = response.data
      }
      return response.data
    } catch (error) {
      console.error('更新测试用例失败:', error)
      throw error
    }
  }

  // 删除测试用例
  const deleteTestCase = async (id: number) => {
    try {
      await testcaseApi.deleteTestCase(id)
      // 从列表中移除
      testCases.value = testCases.value.filter(tc => tc.id !== id)
      total.value--
    } catch (error) {
      console.error('删除测试用例失败:', error)
      throw error
    }
  }

  // 批量更新测试用例
  const batchUpdateTestCases = async (caseIds: number[], updates: Partial<TestCase>) => {
    try {
      const response = await testcaseApi.batchUpdateTestCases(caseIds, updates)
      // 重新获取列表
      return response.data
    } catch (error) {
      console.error('批量更新测试用例失败:', error)
      throw error
    }
  }

  return {
    testCases,
    currentTestCase,
    loading,
    total,
    fetchTestCases,
    fetchTestCaseDetail,
    createTestCase,
    updateTestCase,
    deleteTestCase,
    batchUpdateTestCases
  }
})
