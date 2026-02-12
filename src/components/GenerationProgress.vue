<template>
  <div class="generation-progress">
    <el-card>
      <template #header>
        <div class="progress-header">
          <span>AI生成进度</span>
          <el-tag :type="statusType">{{ statusText }}</el-tag>
        </div>
      </template>

      <div class="progress-content">
        <!-- 进度条 -->
        <el-progress
          :percentage="progress"
          :status="progressStatus"
          :stroke-width="20"
          text-inside
        />

        <!-- 当前步骤 -->
        <div v-if="currentStep" class="current-step">
          <el-icon class="is-loading"><Loading /></el-icon>
          <span>{{ currentStep }}</span>
        </div>

        <!-- 统计信息 -->
        <div v-if="statistics" class="statistics">
          <el-statistic title="已生成测试点" :value="statistics.test_points || 0" />
          <el-statistic title="已生成用例" :value="statistics.test_cases || 0" />
        </div>

        <!-- 最新生成的用例 -->
        <div v-if="latestCase" class="latest-case">
          <div class="case-title">
            最新生成：{{ latestCase.title }}
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Loading } from '@element-plus/icons-vue'
import { connectTaskWebSocket } from '@/utils/websocket'
import type { WebSocketMessage } from '@/api/generation'

interface Props {
  taskId: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  completed: []
}>()

const progress = ref(0)
const currentStep = ref('')
const status = ref<'pending' | 'running' | 'completed' | 'failed'>('pending')
const statistics = ref<any>(null)
const latestCase = ref<any>(null)

let ws: WebSocket | null = null

const statusType = computed(() => {
  const map: Record<string, any> = {
    pending: 'info',
    running: 'warning',
    completed: 'success',
    failed: 'danger'
  }
  return map[status.value] || 'info'
})

const statusText = computed(() => {
  const map: Record<string, string> = {
    pending: '等待中',
    running: '生成中',
    completed: '已完成',
    failed: '失败'
  }
  return map[status.value] || ''
})

const progressStatus = computed(() => {
  if (status.value === 'completed') return 'success'
  if (status.value === 'failed') return 'exception'
  return undefined
})

onMounted(() => {
  ws = connectTaskWebSocket(props.taskId, {
    onMessage: (data: WebSocketMessage) => {
      switch (data.type) {
        case 'progress':
          if (data.data.progress) {
            progress.value = data.data.progress.percentage
          }
          currentStep.value = data.data.current_step || ''
          status.value = data.data.status
          break

        case 'case_generated':
          latestCase.value = data.data.generated_case
          if (statistics.value) {
            statistics.value.test_cases = (statistics.value.test_cases || 0) + 1
          }
          break

        case 'completed':
          status.value = 'completed'
          progress.value = 100
          statistics.value = data.data.statistics
          emit('completed')
          break

        case 'error':
          status.value = 'failed'
          break
      }
    },
    onError: (error) => {
      console.error('WebSocket error:', error)
      status.value = 'failed'
    }
  })
})

onUnmounted(() => {
  ws?.close()
})
</script>

<style scoped lang="scss">
.generation-progress {
  margin-bottom: 20px;

  .progress-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .progress-content {
    .current-step {
      margin-top: 20px;
      display: flex;
      align-items: center;
      gap: 8px;
      color: #606266;
    }

    .statistics {
      margin-top: 20px;
      display: flex;
      gap: 40px;
    }

    .latest-case {
      margin-top: 20px;
      padding: 12px;
      background: #f0f9ff;
      border-left: 3px solid #409EFF;
      border-radius: 4px;

      .case-title {
        color: #303133;
        font-weight: 600;
      }
    }
  }
}
</style>
