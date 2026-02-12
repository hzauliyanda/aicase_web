<template>
  <div class="requirement-detail-container">
    <el-container>
      <el-header>
        <div class="header-content">
          <div class="header-left">
            <el-button @click="handleBack" circle>
              <el-icon><ArrowLeft /></el-icon>
            </el-button>
            <h1>{{ requirement?.title || '加载中...' }}</h1>
          </div>
          <div class="header-actions">
            <ExportButton :requirement-id="requirementId" />
            <el-button
              type="success"
              @click="handleCreateTestCase"
            >
              <el-icon><Plus /></el-icon>
              新增用例
            </el-button>
            <el-button
              type="primary"
              @click="handleGenerate"
              :loading="generating"
              :disabled="requirement?.status === 'processing'"
            >
              <el-icon><MagicStick /></el-icon>
              生成测试用例
            </el-button>
          </div>
        </div>
      </el-header>

      <el-main>
        <!-- 生成进度 -->
        <GenerationProgress
          v-if="currentTaskId"
          :task-id="currentTaskId"
          @completed="handleGenerationCompleted"
        />

        <!-- 统计信息 -->
        <el-row :gutter="20" class="statistics-row">
          <el-col :span="12">
            <el-card>
              <el-statistic title="总用例数" :value="statistics.total" />
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card>
              <el-statistic title="测试点数" :value="statistics.testPoints" />
            </el-card>
          </el-col>
        </el-row>

        <!-- 过滤器 -->
        <div class="toolbar">
          <el-radio-group v-model="viewMode" @change="handleViewModeChange">
            <el-radio-button label="list">列表视图</el-radio-button>
            <el-radio-button label="mindmap">思维导图</el-radio-button>
          </el-radio-group>

          <template v-if="viewMode === 'list'">
            <el-select
              v-model="filterTestType"
              placeholder="测试类型"
              clearable
              @change="handleFilterChange"
              style="width: 150px"
            >
              <el-option label="功能" value="功能" />
              <el-option label="性能" value="性能" />
              <el-option label="安全" value="安全" />
              <el-option label="易用性" value="易用性" />
              <el-option label="兼容性" value="兼容性" />
              <el-option label="可靠性" value="可靠性" />
            </el-select>

            <el-select
              v-model="filterPriority"
              placeholder="优先级"
              clearable
              @change="handleFilterChange"
              style="width: 120px"
            >
              <el-option label="高" value="高" />
              <el-option label="中" value="中" />
              <el-option label="低" value="低" />
            </el-select>

            <el-select
              v-model="filterLabelType"
              placeholder="标注状态"
              clearable
              @change="handleFilterChange"
              style="width: 150px"
            >
              <el-option label="未标注" value="unlabeled" />
              <el-option label="准确" value="accurate" />
              <el-option label="幻觉" value="hallucination" />
              <el-option label="颗粒粗" value="too_coarse" />
              <el-option label="不完整" value="incomplete" />
            </el-select>
          </template>
        </div>

        <!-- 测试用例展示 -->
        <div v-if="viewMode === 'mindmap'" class="mindmap-view">
          <TestCaseMindMap
            :test-cases="mindMapTestCases"
            :test-points="testPoints"
            :requirement-id="requirementId"
            :requirement-title="requirement?.title"
            @edit="handleEdit"
            @label="handleLabel"
          />
        </div>

        <div v-else class="test-cases-list">
          <TestCaseCard
            v-for="testCase in testCaseStore.testCases"
            :key="testCase.id"
            :test-case="testCase"
            @edit="handleEdit"
            @delete="handleDelete"
            @label="handleLabel"
          />
        </div>

        <!-- 分页 -->
        <div class="pagination" v-show="viewMode === 'list'">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[20, 50, 100]"
            :total="testCaseStore.total"
            layout="total, sizes, prev, pager, next"
            @size-change="fetchTestCases"
            @current-change="fetchTestCases"
          />
        </div>
      </el-main>
    </el-container>

    <!-- 编辑对话框 -->
    <TestCaseEditor
      v-model="showEditor"
      :test-case="editingTestCase"
      :mode="editorMode"
      :requirement-id="requirementId"
      @saved="handleEditorSaved"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, MagicStick, Plus } from '@element-plus/icons-vue'
import { useRequirementStore } from '@/stores/requirement'
import { useTestCaseStore } from '@/stores/testcase'
import { useTestPointStore } from '@/stores/testpoint'
import TestCaseCard from '@/components/TestCaseCard.vue'
import TestCaseEditor from '@/components/TestCaseEditor.vue'
import TestCaseMindMap from '@/components/TestCaseMindMap.vue'
import GenerationProgress from '@/components/GenerationProgress.vue'
import ExportButton from '@/components/ExportButton.vue'
import type { TestCase } from '@/types'
import * as testcaseApi from '@/api/testcase'

const route = useRoute()
const router = useRouter()
const requirementStore = useRequirementStore()
const testCaseStore = useTestCaseStore()
const testPointStore = useTestPointStore()

const requirementId = computed(() => Number(route.params.id))
const requirement = computed(() => requirementStore.currentRequirement)
const currentTaskId = ref('')
const generating = ref(false)

const currentPage = ref(1)
const pageSize = ref(20)
const filterTestType = ref('')
const filterPriority = ref('')
const filterLabelType = ref('')
const viewMode = ref<'list' | 'mindmap'>('list')
const testPoints = ref<any[]>([])
const mindMapTestCases = ref<any[]>([])  // 思维导图专用数据（不分页）

const showEditor = ref(false)
const editingTestCase = ref<TestCase | null>(null)
const editorMode = ref<'edit' | 'create'>('edit')  // 编辑器模式

// 统计信息
const statistics = computed(() => {
  const total = testCaseStore.total
  const testPointsCount = testPoints.value.length

  return {
    total,
    testPoints: testPointsCount
  }
})

// 获取需求详情
const fetchRequirementDetail = async () => {
  try {
    await requirementStore.fetchRequirementDetail(requirementId.value)
  } catch (error) {
    ElMessage.error('获取需求详情失败')
  }
}

// 获取测试用例列表
const fetchTestCases = async () => {
  try {
    await testCaseStore.fetchTestCases(requirementId.value, {
      page: currentPage.value,
      page_size: pageSize.value,
      test_type: filterTestType.value || undefined,
      priority: filterPriority.value || undefined,
      label_type: filterLabelType.value || undefined
    })
  } catch (error) {
    ElMessage.error('获取测试用例列表失败')
  }
}

// 获取测试点
const fetchTestPoints = async () => {
  try {
    const points = await testPointStore.getByRequirementID(requirementId.value)
    testPoints.value = points
  } catch (error) {
    console.error('获取测试点失败:', error)
  }
}

// 切换视图模式
const handleViewModeChange = async () => {
  if (viewMode.value === 'mindmap') {
    // 切换到思维导图时，获取所有测试用例（不分页）
    await fetchAllTestCases()
    if (testPoints.value.length === 0) {
      fetchTestPoints()
    }
  }
}

// 获取所有测试用例（用于思维导图）
const fetchAllTestCases = async () => {
  try {
    // 使用与列表视图相同的接口，但获取所有数据
    await testCaseStore.fetchTestCases(requirementId.value, {
      page: 1,
      page_size: 10000
    })
    // 从 store 获取所有数据
    mindMapTestCases.value = testCaseStore.testCases
  } catch (error) {
    console.error('获取所有测试用例失败:', error)
    ElMessage.error('获取测试用例失败')
  }
}

// 生成测试用例
const handleGenerate = async () => {
  try {
    // 检查是否已存在测试用例
    if (testCaseStore.total > 0) {
      const confirmResult = await ElMessageBox.confirm(
        `该需求已有 ${testCaseStore.total} 条测试用例，重新生成将清除所有现有用例。确定要继续吗？`,
        '警告：现有数据将被清除',
        {
          confirmButtonText: '确定重新生成',
          cancelButtonText: '取消',
          type: 'warning',
          distinguishCancelAndClose: true
        }
      )

      if (confirmResult !== 'confirm') {
        return
      }
    } else {
      // 首次生成，普通确认
      await ElMessageBox.confirm(
        '确定要使用AI生成测试用例吗？这可能需要几分钟时间。',
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'info'
        }
      )
    }

    generating.value = true

    // 如果有旧数据，先清理
    if (testCaseStore.total > 0) {
      try {
        // 清理该需求的所有测试用例
        await requirementStore.clearTestCases(requirementId.value)
        ElMessage.info('已清理旧数据，开始重新生成...')
      } catch (error) {
        ElMessage.error('清理旧数据失败')
        return
      }
    }

    const result = await requirementStore.generateTestCases(requirementId.value, {
      ai_model: 'gpt-4',
      options: {
        generate_points: true,
        generate_cases: true,
        max_cases_per_point: 5
      }
    })

    currentTaskId.value = result.task_id
    ElMessage.success('已开始生成测试用例')
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('生成失败')
    }
  } finally {
    generating.value = false
  }
}

// 生成完成
const handleGenerationCompleted = async () => {
  ElMessage.success('测试用例生成完成')
  currentTaskId.value = ''
  fetchRequirementDetail()
  fetchTestCases()
  fetchTestPoints()
  // 如果当前是思维导图视图，也刷新思维导图数据
  if (viewMode.value === 'mindmap') {
    await fetchAllTestCases()
  }
}

// 编辑用例
const handleEdit = (testCase: TestCase) => {
  editingTestCase.value = testCase
  editorMode.value = 'edit'
  showEditor.value = true
}

// 创建用例
const handleCreateTestCase = () => {
  editingTestCase.value = null
  editorMode.value = 'create'
  showEditor.value = true
}

// 删除用例
const handleDelete = async (testCase: TestCase) => {
  try {
    await ElMessageBox.confirm('确定要删除此测试用例吗？', '提示', {
      type: 'warning'
    })
    await testCaseStore.deleteTestCase(testCase.id)
    ElMessage.success('删除成功')
    // 根据当前视图刷新数据
    if (viewMode.value === 'mindmap') {
      await fetchAllTestCases()
    } else {
      fetchTestCases()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 编辑保存
const handleEditorSaved = async (testCase: TestCase) => {
  ElMessage.success(editorMode.value === 'create' ? '创建成功' : '保存成功')
  if (viewMode.value === 'mindmap') {
    await fetchAllTestCases()
  } else {
    fetchTestCases()
  }
}

// 标注用例
const handleLabel = async (testCase: TestCase, label: any) => {
  try {
    // 调用更新 API 保存标注（标注现在直接在 test_cases 表中）
    await testcaseApi.updateTestCase(testCase.id, {
      label_type: label.label_type,
      label_reason: label.label_reason
    })
    ElMessage.success('标注成功')
    // 刷新数据
    if (viewMode.value === 'mindmap') {
      await fetchAllTestCases()
    } else {
      fetchTestCases()
    }
  } catch (error) {
    console.error('标注失败:', error)
    ElMessage.error('标注失败')
  }
}

// 过滤器变化
const handleFilterChange = () => {
  currentPage.value = 1
  fetchTestCases()
}

// 返回
const handleBack = () => {
  router.push('/')
}

onMounted(async () => {
  await fetchRequirementDetail()
  await fetchTestCases()
  await fetchTestPoints()
})
</script>

<style scoped lang="scss">
.requirement-detail-container {
  height: 100vh;
  background: #f5f7fa;

  .el-container {
    height: 100%;
  }

  .el-header {
    background: #fff;
    border-bottom: 1px solid #e4e7ed;

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 100%;

      .header-left {
        display: flex;
        align-items: center;
        gap: 15px;

        h1 {
          font-size: 20px;
          font-weight: 600;
          color: #303133;
          margin: 0;
        }
      }

      .header-actions {
        display: flex;
        gap: 10px;
      }
    }
  }

  .el-main {
    padding: 20px;

    .statistics-row {
      margin-bottom: 20px;
    }

    .toolbar {
      margin-bottom: 20px;
      display: flex;
      gap: 15px;
      align-items: center;
    }

    .test-cases-list {
      min-height: 400px;
    }

    .mindmap-view {
      min-height: 400px;
    }

    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: center;
    }
  }
}
</style>
