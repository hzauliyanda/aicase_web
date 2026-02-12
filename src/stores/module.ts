import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Module } from '@/types'
import * as moduleApi from '@/api/module'

export const useModuleStore = defineStore('module', () => {
  const moduleTree = ref<Module[]>([])
  const loading = ref(false)

  // 获取模块树
  const fetchModuleTree = async (requirementId: number) => {
    loading.value = true
    try {
      const response = await moduleApi.getModuleTree(requirementId)
      moduleTree.value = response.data.modules || []
      return moduleTree.value
    } catch (error) {
      console.error('获取模块树失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 创建模块
  const createModule = async (requirementId: number, data: {
    name: string
    parent_id?: number
    sort_order?: number
  }) => {
    try {
      const response = await moduleApi.createModule(requirementId, data)
      // 刷新模块树
      await fetchModuleTree(requirementId)
      return response.data
    } catch (error) {
      console.error('创建模块失败:', error)
      throw error
    }
  }

  // 更新模块
  const updateModule = async (requirementId: number, moduleId: number, data: {
    name?: string
    parent_id?: number
    sort_order?: number
  }) => {
    try {
      const response = await moduleApi.updateModule(requirementId, moduleId, data)
      // 刷新模块树
      await fetchModuleTree(requirementId)
      return response.data
    } catch (error) {
      console.error('更新模块失败:', error)
      throw error
    }
  }

  // 删除模块
  const deleteModule = async (requirementId: number, moduleId: number) => {
    try {
      await moduleApi.deleteModule(requirementId, moduleId)
      // 刷新模块树
      await fetchModuleTree(requirementId)
    } catch (error) {
      console.error('删除模块失败:', error)
      throw error
    }
  }

  // 清空模块树
  const clearModuleTree = () => {
    moduleTree.value = []
  }

  return {
    moduleTree,
    loading,
    fetchModuleTree,
    createModule,
    updateModule,
    deleteModule,
    clearModuleTree
  }
})
