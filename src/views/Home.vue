<template>
  <div class="home-container">
    <el-container>
      <el-header>
        <h1>测试用例生成系统</h1>
      </el-header>

      <el-main>
        <!-- 操作栏 -->
        <div class="toolbar">
          <el-button type="primary" @click="showCreateDialog = true">
            <el-icon><Plus /></el-icon>
            创建需求
          </el-button>
          <el-button @click="handleRefresh">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>

        <!-- 需求列表 -->
        <el-table
          :data="requirementStore.requirements"
          v-loading="requirementStore.loading"
          stripe
          @row-click="handleRowClick"
          style="cursor: pointer"
        >
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="title" label="需求标题" min-width="300" />
          <el-table-column prop="status" label="状态" width="120">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="created_at" label="创建时间" width="180">
            <template #default="{ row }">
              {{ formatDate(row.created_at) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="small"
                @click.stop="handleView(row.id)"
              >
                查看详情
              </el-button>
              <el-button
                type="danger"
                size="small"
                @click.stop="handleDelete(row)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="requirementStore.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </el-main>
    </el-container>

    <!-- 创建需求对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      title="创建新需求"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="createForm" :rules="createRules" ref="createFormRef" label-width="100px">
        <el-form-item label="需求标题" prop="title">
          <el-input
            v-model="createForm.title"
            placeholder="请输入需求标题"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="需求内容" prop="content">
          <el-input
            v-model="createForm.content"
            type="textarea"
            :rows="10"
            placeholder="请输入需求文档内容（支持约9000字）"
            maxlength="9000"
            show-word-limit
          />
          <div class="form-tip">
            <el-text type="info" size="small">
              提示：建议提供详细的需求描述，包括功能需求、业务规则、用户场景等。
              <el-link
                type="primary"
                href="https://docs.example.com/requirement-template"
                target="_blank"
                :underline="false"
              >
                查看需求模板示例
              </el-link>
            </el-text>
          </div>
        </el-form-item>

        <el-form-item label="系统功能介绍" prop="system_function_intro">
          <el-input
            v-model="createForm.system_function_intro"
            type="textarea"
            :rows="6"
            placeholder="请输入系统功能介绍，包括系统整体架构、页面布局、模块划分和业务流程等信息，辅助AI判断需求合理性"
            maxlength="5000"
            show-word-limit
          />
          <div class="form-tip">
            <el-text type="info" size="small">
              提示：提供系统背景信息有助于AI更准确地理解需求，生成更合理的测试点。可包括：系统整体功能、主要模块、页面结构、业务流程等。
            </el-text>
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="handleCreate" :loading="creating">
          创建
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import { Plus, Refresh } from '@element-plus/icons-vue'
import { useRequirementStore } from '@/stores/requirement'

const router = useRouter()
const requirementStore = useRequirementStore()

const currentPage = ref(1)
const pageSize = ref(20)
const showCreateDialog = ref(false)
const creating = ref(false)
const createFormRef = ref<FormInstance>()

const createForm = reactive({
  title: '',
  content: '',
  system_function_intro: ''
})

const createRules = {
  title: [{ required: true, message: '请输入需求标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入需求内容', trigger: 'blur' }]
}

// 获取需求列表
const fetchRequirements = async () => {
  try {
    await requirementStore.fetchRequirements({
      page: currentPage.value,
      page_size: pageSize.value
    })
  } catch (error) {
    ElMessage.error('获取需求列表失败')
  }
}

// 刷新
const handleRefresh = () => {
  fetchRequirements()
}

// 查看详情
const handleView = (id: number) => {
  router.push(`/requirement/${id}`)
}

// 点击行
const handleRowClick = (row: any) => {
  handleView(row.id)
}

// 删除
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除这个需求吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await requirementStore.deleteRequirement(row.id)
    ElMessage.success('删除成功')
    fetchRequirements()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 创建需求
const handleCreate = async () => {
  if (!createFormRef.value) return

  try {
    await createFormRef.value.validate()
    creating.value = true

    await requirementStore.createRequirement({
      title: createForm.title,
      content: createForm.content,
      system_function_intro: createForm.system_function_intro || ''
    })

    ElMessage.success('创建成功')
    showCreateDialog.value = false
    createForm.title = ''
    createForm.content = ''
    createForm.system_function_intro = ''
    fetchRequirements()
  } catch (error) {
    if (error !== false) {
      ElMessage.error('创建失败')
    }
  } finally {
    creating.value = false
  }
}

// 分页
const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchRequirements()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  fetchRequirements()
}

// 工具函数
const getStatusType = (status: string) => {
  const map: Record<string, any> = {
    pending: 'info',
    processing: 'warning',
    completed: 'success',
    failed: 'danger'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '等待中',
    processing: '处理中',
    completed: '已完成',
    failed: '失败'
  }
  return map[status] || status
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchRequirements()
})
</script>

<style scoped lang="scss">
.home-container {
  height: 100vh;
  background: #f5f7fa;

  .el-container {
    height: 100%;
  }

  .el-header {
    background: #fff;
    border-bottom: 1px solid #e4e7ed;
    display: flex;
    align-items: center;
    padding: 0 20px;

    h1 {
      font-size: 24px;
      font-weight: 600;
      color: #303133;
    }
  }

  .el-main {
    padding: 20px;

    .toolbar {
      margin-bottom: 20px;
      display: flex;
      gap: 10px;
    }

    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }

    .form-tip {
      margin-top: 4px;
      line-height: 1.4;
    }
  }
}
</style>
