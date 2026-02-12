import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as testpointApi from '@/api/testpoint'
import type { TestPoint } from '@/types'

export const useTestPointStore = defineStore('testpoint', () => {
  const testPoints = ref<TestPoint[]>([])

  // 根据需求ID获取测试点
  const getByRequirementID = async (requirementId: number) => {
    try {
      const response = await testpointApi.getTestPointsByRequirement(requirementId)
      testPoints.value = response.data
      return response.data
    } catch (error) {
      console.error('获取测试点失败:', error)
      throw error
    }
  }

  return {
    testPoints,
    getByRequirementID
  }
})
