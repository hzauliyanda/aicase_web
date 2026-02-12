<template>
  <el-card class="test-case-card" :class="labelClass">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <!-- 标注状态图标 -->
          <span v-if="currentLabel" class="label-icon" :class="`label-${currentLabel.label_type}`">
            {{ labelIcon }}
          </span>
          <!-- 测试用例ID -->
          <span class="case-id">{{ testCase.test_case_id }}</span>
          <span class="case-title">{{ testCase.title }}</span>
        </div>
        <div class="header-actions">
          <el-tag :type="priorityType" size="small">{{ priorityText }}</el-tag>
          <el-tag :type="testTypeColor" size="small">{{ testCase.test_type }}</el-tag>
        </div>
      </div>
    </template>

    <!-- 模块信息 -->
    <div v-if="testCase.module_name" class="module-info">
      <el-tag v-if="testCase.module_name" type="primary" size="small" class="module-tag">
        {{ testCase.module_name }}
      </el-tag>
      <el-tag v-if="testCase.sub_module_name" type="info" size="small" class="sub-module-tag">
        {{ testCase.sub_module_name }}
      </el-tag>
      <span v-if="testCase.module_path" class="module-path">{{ testCase.module_path }}</span>
    </div>

    <!-- 标注信息 -->
    <div v-if="currentLabelType && currentLabelType !== 'accurate'" class="label-info">
      <el-alert :type="labelAlertType" :closable="false" show-icon>
        <template #title>
          <span>{{ labelText }}: {{ currentLabelReason }}</span>
        </template>
      </el-alert>
    </div>

    <div class="case-content">
      <!-- 前置条件 -->
      <div v-if="testCase.preconditions" class="case-section">
        <div class="section-label">前置条件：</div>
        <div class="section-content">{{ testCase.preconditions }}</div>
      </div>

      <!-- 测试步骤 -->
      <div class="case-section">
        <div class="section-label">测试步骤：</div>
        <div v-if="testCase.test_steps" class="steps-list">
          <div v-for="(step, index) in parseTestSteps(testCase.test_steps)" :key="index" class="step-item">
            <span class="step-text">{{ step }}</span>
          </div>
        </div>
        <div v-else class="section-content">暂无测试步骤</div>
      </div>

      <!-- 测试数据 -->
      <div v-if="testCase.test_data" class="case-section">
        <div class="section-label">测试数据：</div>
        <div class="section-content">{{ testCase.test_data }}</div>
      </div>

      <!-- 预期结果 -->
      <div class="case-section">
        <div class="section-label">预期结果：</div>
        <div class="section-content">{{ testCase.expected_result }}</div>
      </div>

      <!-- 关联需求 -->
      <div v-if="testCase.requirement_ref" class="case-section">
        <div class="section-label">关联需求：</div>
        <div class="section-content">{{ testCase.requirement_ref }}</div>
      </div>
    </div>

    <template #footer>
      <div class="card-footer">
        <el-button-group>
          <el-button size="small" @click="handleEdit">
            编辑
          </el-button>
          <el-button size="small" :type="labelButtonType" @click="handleLabel">
            {{ labelButtonText }}
          </el-button>
          <el-button size="small" type="danger" @click="handleDelete">
            删除
          </el-button>
        </el-button-group>
      </div>
    </template>

    <!-- 标注对话框 -->
    <el-dialog
      v-model="labelDialogVisible"
      title="标注测试用例"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="labelForm" label-width="80px">
        <el-form-item label="标注类型">
          <el-radio-group v-model="labelForm.label_type">
            <el-radio label="accurate" size="large">准确</el-radio>
            <el-radio label="hallucination" size="large">幻觉</el-radio>
            <el-radio label="too_coarse" size="large">颗粒粗</el-radio>
            <el-radio label="incomplete" size="large">不完整</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="标注原因" v-if="labelForm.label_type !== 'accurate'">
          <el-input
            v-model="labelForm.label_reason"
            type="textarea"
            :rows="4"
            placeholder="请详细描述问题..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="labelDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveLabel" :loading="saving">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { TestCase } from '@/types'

interface Label {
  label_type: 'accurate' | 'hallucination' | 'too_coarse' | 'incomplete'
  label_reason?: string
}

interface Props {
  testCase: TestCase
}

const props = defineProps<Props>()
const emit = defineEmits<{
  edit: [testCase: TestCase]
  delete: [testCase: TestCase]
  label: [testCase: TestCase, label: Label]
}>()

// 标注相关
const labelDialogVisible = ref(false)
const saving = ref(false)
const labelForm = ref({
  label_type: 'accurate' as Label['label_type'],
  label_reason: ''
})

// 当前标注类型 - 从 testCase.label_type 直接读取
const currentLabelType = computed((): Label['label_type'] | undefined => {
  return props.testCase.label_type
})

// 当前标注原因
const currentLabelReason = computed(() => {
  return props.testCase.label_reason
})

// 标注图标
const labelIcon = computed(() => {
  if (!currentLabelType.value) return ''
  switch (currentLabelType.value) {
    case 'accurate': return '✓'
    case 'hallucination': return '✗'
    case 'too_coarse': return '⚠'
    case 'incomplete': return '…'
    default: return ''
  }
})

// 标注文字
const labelText = computed(() => {
  if (!currentLabelType.value) return ''
  switch (currentLabelType.value) {
    case 'accurate': return '准确'
    case 'hallucination': return '幻觉'
    case 'too_coarse': return '颗粒粗'
    case 'incomplete': return '不完整'
    default: return ''
  }
})

// 标注样式类
const labelClass = computed(() => {
  if (!currentLabelType.value) return ''
  return `label-border-${currentLabelType.value}`
})

// 标注按钮文字
const labelButtonText = computed(() => {
  return currentLabelType.value ? '修改标注' : '标注'
})

// 标注按钮类型
const labelButtonType = computed(() => {
  if (!currentLabelType.value) return 'primary'
  switch (currentLabelType.value) {
    case 'accurate': return 'success'
    case 'hallucination': return 'danger'
    case 'too_coarse': return 'warning'
    case 'incomplete': return 'info'
    default: return 'primary'
  }
})

// 标注 Alert 类型
const labelAlertType = computed(() => {
  if (!currentLabelType.value) return 'info'
  switch (currentLabelType.value) {
    case 'accurate': return 'success'
    case 'hallucination': return 'error'
    case 'too_coarse': return 'warning'
    case 'incomplete': return 'info'
    default: return 'info'
  }
})

// 解析测试步骤 - 按分号分割
const parseTestSteps = (steps: string): string[] => {
  if (!steps) return []
  // 按中文分号或英文分号分割
  return steps.split(/；|;/).filter(s => s.trim())
}

const priorityType = computed(() => {
  const map: Record<string, any> = {
    '高': 'danger',
    '中': 'warning',
    '低': 'info'
  }
  return map[props.testCase.priority] || 'info'
})

const priorityText = computed(() => {
  return props.testCase.priority || '中'
})

// 根据测试类型返回颜色
const testTypeColor = computed(() => {
  const map: Record<string, string> = {
    '功能': 'primary',
    '性能': 'success',
    '安全': 'danger',
    '易用性': 'warning',
    '兼容性': 'info',
    '可靠性': 'primary'
  }
  return map[props.testCase.test_type] || 'primary'
})

const handleEdit = () => {
  emit('edit', props.testCase)
}

const handleDelete = () => {
  emit('delete', props.testCase)
}

const handleLabel = () => {
  if (currentLabelType.value) {
    labelForm.value.label_type = currentLabelType.value
    labelForm.value.label_reason = currentLabelReason.value || ''
  } else {
    labelForm.value.label_type = 'accurate'
    labelForm.value.label_reason = ''
  }
  labelDialogVisible.value = true
}

const handleSaveLabel = async () => {
  if (labelForm.value.label_type !== 'accurate' && !labelForm.value.label_reason.trim()) {
    // ElMessage.warning('请输入标注原因')
    return
  }

  saving.value = true

  try {
    const label: Label = {
      label_type: labelForm.value.label_type,
      label_reason: labelForm.value.label_reason
    }

    emit('label', props.testCase, label)
    labelDialogVisible.value = false
  } catch (error) {
    // ElMessage.error('标注失败')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped lang="scss">
.test-case-card {
  margin-bottom: 16px;
  transition: all 0.3s;

  &:hover {
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  }

  // 标注边框样式
  &.label-border-accurate {
    border-left: 4px solid #10B981;
  }

  &.label-border-hallucination {
    border-left: 4px solid #EF4444;
  }

  &.label-border-too_coarse {
    border-left: 4px solid #F59E0B;
  }

  &.label-border-incomplete {
    border-left: 4px solid #9CA3AF;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .header-left {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    overflow: hidden;
  }

  .label-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    font-size: 14px;
    flex-shrink: 0;

    &.label-accurate {
      background: #10B981;
      color: white;
    }

    &.label-hallucination {
      background: #EF4444;
      color: white;
    }

    &.label-too_coarse {
      background: #F59E0B;
      color: white;
    }

    &.label-incomplete {
      background: #9CA3AF;
      color: white;
    }
  }

  .case-id {
    font-size: 12px;
    color: #909399;
    font-family: 'Monaco', 'Consolas', monospace;
    background: #f5f7fa;
    padding: 2px 6px;
    border-radius: 3px;
    white-space: nowrap;
  }

  .case-title {
    font-weight: 600;
    font-size: 16px;
    color: #303133;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .header-actions {
    display: flex;
    gap: 8px;
    flex-shrink: 0;
  }
}

.module-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;

  .module-tag, .sub-module-tag {
    font-size: 12px;
  }

  .module-path {
    font-size: 12px;
    color: #909399;
    font-family: 'Monaco', 'Consolas', monospace;
  }
}

.label-info {
  margin-bottom: 16px;
}

.case-content {
  .case-section {
    margin-bottom: 16px;

    &:last-child {
      margin-bottom: 0;
    }

    .section-label {
      font-weight: 600;
      color: #606266;
      margin-bottom: 8px;
      font-size: 14px;
    }

    .section-content {
      color: #303133;
      line-height: 1.6;
      font-size: 14px;
    }

    .steps-list {
      .step-item {
        display: flex;
        gap: 8px;
        margin-bottom: 8px;
        line-height: 1.6;
        font-size: 14px;

        &:last-child {
          margin-bottom: 0;
        }

        .step-number {
          color: #409EFF;
          font-weight: 600;
          flex-shrink: 0;
        }

        .step-text {
          color: #303133;
          flex: 1;
        }
      }
    }
  }
}

.card-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
</style>
