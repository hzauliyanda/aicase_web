import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Requirement } from '@/types'
import * as requirementApi from '@/api/requirement'

export const useRequirementStore = defineStore('requirement', () => {
  const requirements = ref<Requirement[]>([])
  const currentRequirement = ref<Requirement | null>(null)
  const loading = ref(false)
  const total = ref(0)

  // 获取需求列表
  const fetchRequirements = async (params: { page: number; page_size: number; status?: string }) => {
    loading.value = true
    try {
      const response = await requirementApi.getRequirementList(params)
      requirements.value = response.data.items
      total.value = response.data.total
    } catch (error) {
      console.error('获取需求列表失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 获取需求详情
  const fetchRequirementDetail = async (id: number) => {
    loading.value = true
    try {
      const response = await requirementApi.getRequirementDetail(id)
      currentRequirement.value = response.data
      return response.data
    } catch (error) {
      console.error('获取需求详情失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 创建需求
  const createRequirement = async (data: { title: string; content: string }) => {
    try {
      const response = await requirementApi.createRequirement(data)
      return response.data
    } catch (error) {
      console.error('创建需求失败:', error)
      throw error
    }
  }

  // 更新需求
  const updateRequirement = async (id: number, data: Partial<Requirement>) => {
    try {
      const response = await requirementApi.updateRequirement(id, data)
      return response.data
    } catch (error) {
      console.error('更新需求失败:', error)
      throw error
    }
  }

  // 删除需求
  const deleteRequirement = async (id: number) => {
    try {
      await requirementApi.deleteRequirement(id)
    } catch (error) {
      console.error('删除需求失败:', error)
      throw error
    }
  }

  // 生成测试用例
  const generateTestCases = async (id: number, options: any) => {
    try {
      const response = await requirementApi.generateTestCases(id, options)
      return response.data
    } catch (error) {
      console.error('生成测试用例失败:', error)
      throw error
    }
  }

  // 清理测试用例
  const clearTestCases = async (id: number) => {
    try {
      const response = await requirementApi.clearTestCases(id)
      return response.data
    } catch (error) {
      console.error('清理测试用例失败:', error)
      throw error
    }
  }

  return {
    requirements,
    currentRequirement,
    loading,
    total,
    fetchRequirements,
    fetchRequirementDetail,
    createRequirement,
    updateRequirement,
    deleteRequirement,
    generateTestCases,
    clearTestCases
  }
})
