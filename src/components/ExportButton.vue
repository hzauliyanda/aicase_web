<template>
  <div class="export-container">
    <el-dropdown @command="handleExport" trigger="click">
      <el-button type="success" :loading="exporting">
        导出测试用例
      </el-button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="excel_all">
            导出全部用例
          </el-dropdown-item>
          <el-dropdown-item command="excel_accurate">
            仅导出"准确"用例
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { exportTestCases } from '@/api/export'

interface Props {
  requirementId: number
}

const props = defineProps<Props>()

const exporting = ref(false)

const handleExport = async (command: string) => {
  exporting.value = true

  try {
    let opts: any = {
      format: 'excel',
      includeLabels: true,
      filterStatus: 'all'
    }

    switch (command) {
      case 'excel_all':
        // 默认选项
        break
      case 'excel_accurate':
        opts.labelTypes = ['accurate']
        break
    }

    await exportTestCases(props.requirementId, opts)
    ElMessage.success('导出成功')
  } catch (error: any) {
    const errorMsg = error.message || '导出失败'
    // 如果是未标注用例的提示，使用警告而不是错误
    if (errorMsg.includes('未标注') || errorMsg.includes('无法导出')) {
      ElMessage.warning({
        message: errorMsg,
        duration: 5000,
        showClose: true
      })
    } else {
      ElMessage.error(errorMsg)
    }
  } finally {
    exporting.value = false
  }
}
</script>

<style scoped lang="scss">
.export-container {
  display: inline-block;
}
</style>
