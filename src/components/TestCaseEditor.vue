<template>
  <el-dialog
    v-model="visible"
    :title="mode === 'create' ? '创建测试用例' : '编辑测试用例'"
    width="800px"
    :close-on-click-modal="false"
  >
    <el-form :model="formData" :rules="rules" ref="formRef" label-width="100px">
      <el-form-item label="用例标题" prop="title">
        <el-input v-model="formData.title" placeholder="请输入用例标题" />
      </el-form-item>

      <el-form-item label="测试类型" prop="test_type">
        <el-select v-model="formData.test_type" placeholder="请选择测试类型">
          <el-option label="功能" value="功能" />
          <el-option label="性能" value="性能" />
          <el-option label="安全" value="安全" />
          <el-option label="易用性" value="易用性" />
          <el-option label="兼容性" value="兼容性" />
          <el-option label="可靠性" value="可靠性" />
        </el-select>
      </el-form-item>

      <el-form-item label="优先级" prop="priority">
        <el-radio-group v-model="formData.priority">
          <el-radio label="高">高</el-radio>
          <el-radio label="中">中</el-radio>
          <el-radio label="低">低</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="模块名称" prop="module_name">
        <el-input
          v-model="formData.module_name"
          placeholder="请输入模块名称，如：用户管理"
        />
      </el-form-item>

      <el-form-item label="子模块名称" prop="sub_module_name">
        <el-input
          v-model="formData.sub_module_name"
          placeholder="请输入子模块名称，如：登录模块"
        />
      </el-form-item>

      <el-form-item label="前置条件" prop="preconditions">
        <el-input
          v-model="formData.preconditions"
          type="textarea"
          :rows="2"
          placeholder="请输入前置条件"
        />
      </el-form-item>

      <el-form-item label="测试步骤" prop="test_steps">
        <div class="steps-container">
          <div
            v-for="(step, index) in formData.test_steps"
            :key="index"
            class="step-item"
          >
            <span class="step-number">{{ index + 1 }}</span>
            <el-input
              v-model="formData.test_steps[index]"
              :placeholder="`步骤${index + 1}：具体操作描述`"
              class="step-input"
            />
            <el-button
              type="danger"
              circle
              size="small"
              @click="removeStep(index)"
            >
              ×
            </el-button>
          </div>
          <el-button
            type="primary"
            @click="addStep"
            class="add-step-btn"
          >
            + 添加步骤
          </el-button>
        </div>
      </el-form-item>

      <el-form-item label="测试数据" prop="test_data">
        <el-input
          v-model="formData.test_data"
          type="textarea"
          :rows="2"
          placeholder="请输入测试数据说明"
        />
      </el-form-item>

      <el-form-item label="预期结果" prop="expected_result">
        <el-input
          v-model="formData.expected_result"
          type="textarea"
          :rows="3"
          placeholder="请输入预期结果"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSave" :loading="saving">
        保存
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { TestCase } from '@/types'
import { useTestCaseStore } from '@/stores/testcase'

interface Props {
  modelValue: boolean
  testCase: TestCase | null
  mode?: 'edit' | 'create'  // 新增 mode 属性
  requirementId?: number  // 创建模式时需要需求ID
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'edit',
  requirementId: undefined
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'saved': [testCase: TestCase]
}>()

const testCaseStore = useTestCaseStore()

const visible = ref(false)
const saving = ref(false)
const formRef = ref()

// 计算当前模式
const currentMode = computed(() => props.mode)

const formData = reactive<{
  title: string
  test_type: string
  priority: string
  module_name: string
  sub_module_name: string
  preconditions: string
  test_steps: string[]
  test_data: string
  expected_result: string
}>({
  title: '',
  test_type: '功能',
  priority: '中',
  module_name: '',
  sub_module_name: '',
  preconditions: '',
  test_steps: [],
  test_data: '',
  expected_result: ''
})

const rules = {
  title: [{ required: true, message: '请输入用例标题', trigger: 'blur' }],
  test_steps: [
    {
      required: true,
      validator: (_rule: any, value: any, callback: any) => {
        if (!value || value.length === 0) {
          callback(new Error('请至少添加一个测试步骤'))
        } else {
          callback()
        }
      }
    }
  ],
  expected_result: [{ required: true, message: '请输入预期结果', trigger: 'blur' }]
}

watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val) {
    if (currentMode.value === 'create') {
      // 创建模式：初始化默认值
      Object.assign(formData, {
        title: '',
        test_type: '功能',
        priority: '中',
        module_name: '',
        sub_module_name: '',
        preconditions: '',
        test_steps: [''],
        test_data: '',
        expected_result: ''
      })
    } else if (props.testCase) {
      // 编辑模式：从现有数据初始化
      let steps: string[] = []
      if (props.testCase.test_steps) {
        steps = props.testCase.test_steps.split(/；|;/).filter(s => s.trim())
      }

      if (steps.length === 0) {
        steps = ['']
      }

      Object.assign(formData, {
        title: props.testCase.title,
        test_type: props.testCase.test_type || '功能',
        priority: props.testCase.priority || '中',
        module_name: props.testCase.module_name || '',
        sub_module_name: props.testCase.sub_module_name || '',
        preconditions: props.testCase.preconditions || '',
        test_steps: steps,
        test_data: props.testCase.test_data || '',
        expected_result: props.testCase.expected_result
      })
    }
  }
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

const addStep = () => {
  formData.test_steps.push('')
}

const removeStep = (index: number) => {
  if (formData.test_steps.length > 1) {
    formData.test_steps.splice(index, 1)
  } else {
    ElMessage.warning('至少保留一个测试步骤')
  }
}

const handleSave = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    saving.value = true

    // 过滤掉空步骤
    const validSteps = formData.test_steps.filter(step => step.trim() !== '')

    if (validSteps.length === 0) {
      ElMessage.error('请至少填写一个测试步骤')
      return
    }

    // 将步骤数组转换为字符串，用中文分号连接
    const stepsStr = validSteps.join('；')

    let saved: TestCase

    if (currentMode.value === 'create') {
      // 创建模式：调用创建 API
      if (!props.requirementId) {
        ElMessage.error('缺少需求ID')
        return
      }

      saved = await testCaseStore.createTestCase({
        requirement_id: props.requirementId,
        ...formData,
        test_steps: stepsStr
      })
      ElMessage.success('创建成功')
    } else {
      // 编辑模式：调用更新 API
      if (!props.testCase) return

      saved = await testCaseStore.updateTestCase(props.testCase.id, {
        ...formData,
        test_steps: stepsStr
      })
      ElMessage.success('保存成功')
    }

    visible.value = false
    emit('saved', saved)
  } catch (error) {
    if (error !== false) {
      ElMessage.error(currentMode.value === 'create' ? '创建失败' : '保存失败')
    }
  } finally {
    saving.value = false
  }
}
</script>

<style scoped lang="scss">
.steps-container {
  width: 100%;

  .step-item {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;

    .step-number {
      min-width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #409EFF;
      color: white;
      border-radius: 50%;
      font-weight: 600;
      flex-shrink: 0;
      font-size: 14px;
    }

    .step-input {
      flex: 1;
    }
  }

  .add-step-btn {
    width: 100%;
  }
}
</style>
