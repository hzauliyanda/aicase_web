<template>
  <div class="mindmap-wrapper">
    <div ref="chartContainer" class="chart-container"></div>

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
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'
import type { TestCase, TestPoint } from '@/types'
import { ElMessage } from 'element-plus'

interface Label {
  label_type: 'accurate' | 'hallucination' | 'too_coarse' | 'incomplete'
  label_reason?: string
}

interface Props {
  testCases: TestCase[]
  testPoints: TestPoint[]
  requirementId: number
  requirementTitle?: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  edit: [testCase: TestCase]
  label: [testCase: TestCase, label: Label]
}>()

const chartContainer = ref<HTMLElement>()
let chartInstance: echarts.ECharts | null = null

// 标注相关
const labelDialogVisible = ref(false)
const saving = ref(false)
const currentTestCase = ref<TestCase | null>(null)
const labelForm = ref({
  label_type: 'accurate' as Label['label_type'],
  label_reason: ''
})

// 按 module_name 和 sub_module_name 分组
const buildModuleTree = () => {
  const moduleMap = new Map<string, Map<string, TestCase[]>>()

  props.testCases.forEach(tc => {
    const moduleName = tc.module_name || '未分类'
    const subModuleName = tc.sub_module_name || '默认'

    if (!moduleMap.has(moduleName)) {
      moduleMap.set(moduleName, new Map())
    }

    const subModuleMap = moduleMap.get(moduleName)!
    if (!subModuleMap.has(subModuleName)) {
      subModuleMap.set(subModuleName, [])
    }

    subModuleMap.get(subModuleName)!.push(tc)
  })

  return moduleMap
}

// 获取标注图标
const getLabelIcon = (tc: TestCase) => {
  if (!tc.label_type) return ''

  switch (tc.label_type) {
    case 'accurate': return '✓ '
    case 'hallucination': return '✗ '
    case 'too_coarse': return '⚠ '
    case 'incomplete': return '… '
    default: return ''
  }
}

// 获取标注颜色
const getLabelColor = (tc: TestCase) => {
  if (!tc.label_type) return null

  switch (tc.label_type) {
    case 'accurate': return '#10B981'
    case 'hallucination': return '#EF4444'
    case 'too_coarse': return '#F59E0B'
    case 'incomplete': return '#9CA3AF'
    default: return null
  }
}

// 构建测试用例节点
const buildTestCaseNode = (tc: TestCase): any => {
  const priorityLabel = tc.priority === '高' ? 'P0' : tc.priority === '中' ? 'P1' : 'P2'
  const labelIcon = getLabelIcon(tc)
  const labelColor = getLabelColor(tc)

  const node: any = {
    name: `${labelIcon}${tc.title}`,
    testCase: tc,
    itemStyle: {
      color: labelColor || getPriorityColor(tc.priority || '中')
    },
    label: {
      formatter: [
        `{b|${labelIcon}${tc.title}}`,
        `{a|${priorityLabel} ${tc.test_type || '功能'}}`
      ].join('\n')
    },
    children: []
  }

  // 添加前置条件
  if (tc.preconditions) {
    node.children.push({
      name: '前置条件',
      itemStyle: { color: '#60A5FA' },
      label: {
        formatter: `前置条件：${tc.preconditions}`
      }
    })
  }

  // 添加测试步骤
  if (tc.test_steps && tc.test_steps.trim()) {
    // test_steps 现在是字符串格式，直接显示
    node.children.push({
      name: '测试步骤',
      itemStyle: { color: '#34D399' },
      label: {
        formatter: tc.test_steps
      }
    })
  }

  // 添加测试数据
  if (tc.test_data) {
    node.children.push({
      name: '测试数据',
      itemStyle: { color: '#FBBF24' },
      label: {
        formatter: `测试数据：${tc.test_data}`
      }
    })
  }

  // 添加预期结果
  if (tc.expected_result) {
    node.children.push({
      name: '预期结果',
      itemStyle: { color: '#F87171' },
      label: {
        formatter: `预期结果：${tc.expected_result}`
      }
    })
  }

  // 如果没有子节点，移除 children
  if (node.children.length === 0) {
    delete node.children
  }

  return node
}

// 获取优先级颜色
const getPriorityColor = (priority: string) => {
  switch (priority) {
    case '高': return '#EF4444'
    case '中': return '#F59E0B'
    case '低': return '#10B981'
    default: return '#6B7280'
  }
}

// 获取模块颜色
const getModuleColor = (index: number) => {
  const colors = ['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981']
  return colors[index % colors.length]
}

// 转换为 ECharts 树图数据
const convertToTreeData = () => {
  console.log('=== convertToTreeData ===')
  console.log('testCases数量:', props.testCases?.length)

  const moduleMap = buildModuleTree()
  const children: any[] = []

  let moduleIndex = 0
  moduleMap.forEach((subModuleMap, moduleName) => {
    const moduleNode: any = {
      name: moduleName,
      itemStyle: {
        color: getModuleColor(moduleIndex)
      },
      label: {
        formatter: [
          `{b|${moduleName}}`,
          `{a|模块}`
        ].join('\n')
      },
      children: []
    }

    let subIndex = 0
    subModuleMap.forEach((testCases, subModuleName) => {
      const subModuleNode: any = {
        name: subModuleName,
        itemStyle: {
          color: getModuleColor(moduleIndex + subIndex + 1)
        },
        label: {
          formatter: [
            `{b|${subModuleName}}`,
            `{a|${testCases.length}条用例}`
          ].join('\n')
        },
        children: []
      }

      testCases.forEach(tc => {
        subModuleNode.children.push(buildTestCaseNode(tc))
      })

      moduleNode.children.push(subModuleNode)
      subIndex++
    })

    children.push(moduleNode)
    moduleIndex++
  })

  const treeData = {
    name: props.requirementTitle || '测试用例',
    itemStyle: {
      color: '#1E40AF'
    },
    children: children
  }

  console.log('tree data:', treeData)
  return treeData
}

// 初始化图表
const initChart = () => {
  if (!chartContainer.value) {
    console.error('容器元素未找到')
    return
  }

  // 销毁旧实例
  if (chartInstance) {
    chartInstance.dispose()
  }

  // 创建新实例
  chartInstance = echarts.init(chartContainer.value)

  const treeData = convertToTreeData()

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item',
      triggerOn: 'mousemove',
      formatter: (params: any) => {
        if (params.data.testCase) {
          const tc = params.data.testCase
          return [
            `<strong>${tc.title}</strong>`,
            `ID: ${tc.test_case_id || '-'}`,
            `类型: ${tc.test_type || '功能'}`,
            `优先级: ${tc.priority || '中'}`,
            `模块: ${tc.module_name || '-'}${tc.sub_module_name ? ' / ' + tc.sub_module_name : ''}`,
            tc.label_type ? `标注: ${tc.label_type}` : ''
          ].filter(Boolean).join('<br/>')
        }
        return params.name
      }
    },
    series: [
      {
        type: 'tree',
        data: [treeData],

        top: '5%',
        left: '5%',
        bottom: '5%',
        right: '25%',

        symbol: 'emptyCircle',
        symbolSize: 8,

        edgeShape: 'curve',
        edgeForkPosition: '63%',
        initialTreeDepth: 2,

        roam: true,
        label: {
          position: 'left',
          verticalAlign: 'middle',
          align: 'right',
          fontSize: 13,
          backgroundColor: '#fff',
          padding: [4, 8],
          borderRadius: 4,
          borderWidth: 1,
          borderColor: '#E5E7EB',
          color: '#374151',
          rich: {
            b: {
              fontSize: 14,
              fontWeight: 'bold',
              color: '#1F2937'
            },
            a: {
              fontSize: 11,
              color: '#6B7280',
              padding: [2, 0, 0, 0]
            }
          }
        },

        leaves: {
          label: {
            position: 'right',
            verticalAlign: 'middle',
            align: 'left'
          }
        },

        emphasis: {
          focus: 'descendant'
        },

        expandAndCollapse: true,
        animationDuration: 550,
        animationDurationUpdate: 750
      }
    ]
  }

  chartInstance.setOption(option)

  // 绑定点击事件 - 单击打开标注
  chartInstance.on('click', (params: any) => {
    console.log('点击节点:', params)
    if (params.data.testCase) {
      // 检查是否按住 Ctrl/Command 键
      const event = params.event.event
      const isCtrlKey = event.ctrlKey || event.metaKey

      if (isCtrlKey) {
        // Ctrl + 单击：打开编辑
        emit('edit', params.data.testCase)
      } else {
        // 普通单击：打开标注对话框
        openLabelDialog(params.data.testCase)
      }
    }
  })

  // 保留双击事件作为备选
  chartInstance.on('dblclick', (params: any) => {
    console.log('双击节点:', params)
    if (params.data.testCase) {
      // 双击测试用例节点触发编辑
      emit('edit', params.data.testCase)
    }
  })

  console.log('ECharts 树图初始化成功')
}

// 打开标注对话框
const openLabelDialog = (testCase: TestCase) => {
  currentTestCase.value = testCase

  if (testCase.label_type) {
    labelForm.value.label_type = testCase.label_type
    labelForm.value.label_reason = testCase.label_reason || ''
  } else {
    labelForm.value.label_type = 'accurate'
    labelForm.value.label_reason = ''
  }

  labelDialogVisible.value = true
}

// 保存标注
const handleSaveLabel = async () => {
  if (!currentTestCase.value) return

  if (labelForm.value.label_type !== 'accurate' && !labelForm.value.label_reason.trim()) {
    ElMessage.warning('请输入标注原因')
    return
  }

  saving.value = true

  try {
    const label: Label = {
      label_type: labelForm.value.label_type,
      label_reason: labelForm.value.label_reason
    }

    emit('label', currentTestCase.value, label)

    labelDialogVisible.value = false
    ElMessage.success('标注成功')
  } catch (error) {
    ElMessage.error('标注失败')
  } finally {
    saving.value = false
  }
}

// 监听数据变化
watch(
  () => [props.testCases, props.testPoints],
  async () => {
    console.log('数据变化，重新渲染')
    if (chartInstance) {
      await nextTick()
      const treeData = convertToTreeData()
      chartInstance.setOption({
        series: [{
          data: [treeData]
        }]
      })
    }
  },
  { deep: true }
)

// 监听窗口大小变化
const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

onMounted(async () => {
  await nextTick()
  setTimeout(() => {
    try {
      initChart()
      window.addEventListener('resize', handleResize)
    } catch (error) {
      console.error('初始化失败:', error)
      ElMessage.error('思维导图加载失败')
    }
  }, 100)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})
</script>

<style scoped lang="scss">
.mindmap-wrapper {
  position: relative;
  width: 100%;
  height: calc(100vh - 200px);
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.chart-container {
  width: 100%;
  height: 100%;
}
</style>
