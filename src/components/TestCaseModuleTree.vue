<template>
  <div class="module-tree-container">
    <div v-if="loading" class="loading-wrapper">
      <el-skeleton :rows="3" animated />
    </div>

    <div v-else-if="!moduleTree || moduleTree.length === 0" class="empty-wrapper">
      <el-empty description="暂无模块数据" />
    </div>

    <div v-else class="tree-content">
      <el-tree
        :data="moduleTree"
        :props="treeProps"
        node-key="id"
        :default-expand-all="false"
        :expand-on-click-node="false"
        @node-click="handleNodeClick"
      >
        <template #default="{ node, data }">
          <div class="tree-node">
            <span class="node-label">
              <el-icon v-if="data.children?.length > 0">
                <Folder />
              </el-icon>
              <el-icon v-else>
                <Document />
              </el-icon>
              {{ node.label }}
            </span>
            <span class="node-count">({{ getTestCaseCount(data) }})</span>
          </div>
        </template>
      </el-tree>
    </div>

    <!-- 选中模块的测试用例列表 -->
    <div v-if="selectedModule" class="test-cases-panel">
      <div class="panel-header">
        <h3>{{ selectedModule.name }}</h3>
        <el-tag size="small">{{ getTestCaseCount(selectedModule) }} 个用例</el-tag>
      </div>

      <el-collapse v-if="selectedModuleTestCases.length > 0" v-model="activeNames" accordion>
        <el-collapse-item
          v-for="testCase in selectedModuleTestCases"
          :key="testCase.id"
          :name="testCase.id"
        >
          <template #title>
            <div class="case-title-wrapper">
              <span class="case-title">{{ testCase.title }}</span>
              <el-tag :type="getPriorityType(testCase.priority)" size="small">
                {{ getPriorityText(testCase.priority) }}
              </el-tag>
            </div>
          </template>

          <TestCaseCard
            v-if="activeNames.includes(testCase.id)"
            :test-case="testCase"
            @edit="handleEdit(testCase)"
            @label="handleLabel(testCase)"
            @delete="handleDelete(testCase)"
          />
        </el-collapse-item>
      </el-collapse>

      <el-empty v-if="selectedModuleTestCases.length === 0" description="该模块下暂无测试用例" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Folder, Document } from '@element-plus/icons-vue'
import type { Module, TestCase } from '@/types'
import TestCaseCard from './TestCaseCard.vue'

interface Props {
  modules: Module[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modules: () => [],
  loading: false
})

const emit = defineEmits<{
  edit: [testCase: TestCase]
  label: [testCase: TestCase]
  delete: [testCase: TestCase]
}>()

const treeProps = {
  children: 'children',
  label: 'name'
}

const selectedModule = ref<Module | null>(null)
const activeNames = ref<number[]>([])

// 确保 moduleTree 是响应式的，并有默认值
const moduleTree = computed(() => props.modules || [])

// 计算选中模块的测试用例
const selectedModuleTestCases = computed(() => {
  if (!selectedModule.value) return []
  return getModuleTestCases(selectedModule.value)
})

// 递归获取模块及其所有子模块的测试用例
const getModuleTestCases = (module: Module): TestCase[] => {
  let cases: TestCase[] = [...(module.test_cases || [])]

  if (module.children && module.children.length > 0) {
    for (const child of module.children) {
      cases = cases.concat(getModuleTestCases(child))
    }
  }

  return cases
}

// 获取模块的测试用例数量（包括子模块）
const getTestCaseCount = (module: Module): number => {
  return getModuleTestCases(module).length
}

const handleNodeClick = (data: Module) => {
  selectedModule.value = data
  activeNames.value = []
}

const handleEdit = (testCase: TestCase) => {
  emit('edit', testCase)
}

const handleLabel = (testCase: TestCase) => {
  emit('label', testCase)
}

const handleDelete = (testCase: TestCase) => {
  emit('delete', testCase)
}

const getPriorityType = (priority: string) => {
  const map: Record<string, any> = {
    high: 'danger',
    medium: 'warning',
    low: 'info'
  }
  return map[priority] || 'info'
}

const getPriorityText = (priority: string) => {
  const map: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低'
  }
  return map[priority] || priority
}
</script>

<style scoped lang="scss">
.module-tree-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
}

.loading-wrapper {
  padding: 20px;
}

.empty-wrapper {
  padding: 40px;
}

.tree-content {
  flex: 1;
  overflow: auto;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  padding: 10px;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  padding: 4px 0;

  .node-label {
    display: flex;
    align-items: center;
    gap: 4px;
    flex: 1;
  }

  .node-count {
    color: var(--el-text-color-secondary);
    font-size: 12px;
  }
}

.test-cases-panel {
  flex: 1;
  overflow: auto;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  padding: 16px;

  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;

    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }
  }

  .case-title-wrapper {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;

    .case-title {
      flex: 1;
      font-weight: 500;
    }
  }
}
</style>
