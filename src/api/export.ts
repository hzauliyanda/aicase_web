import request from '@/utils/request'

export interface ExportOptions {
  format?: 'excel' | 'csv'
  includeLabels?: boolean
  filterStatus?: 'all' | 'draft' | 'reviewing' | 'approved'
  labelTypes?: string[]
}

/**
 * 导出测试用例
 */
export async function exportTestCases(requirementId: number, options: ExportOptions = {}) {
  const params = new URLSearchParams()

  if (options.format) params.append('format', options.format)
  if (options.includeLabels !== undefined) {
    params.append('include_labels', String(options.includeLabels))
  }
  if (options.filterStatus) params.append('filter_status', options.filterStatus)
  if (options.labelTypes && options.labelTypes.length > 0) {
    options.labelTypes.forEach(lt => params.append('label_types', lt))
  }

  const url = `/requirements/${requirementId}/export?${params.toString()}`

  const response = await request.download(url)

  // 从响应头获取文件名
  const contentDisposition = response.headers['content-disposition']
  let filename = `test_cases_${Date.now()}.xlsx`

  if (contentDisposition) {
    const match = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
    if (match && match[1]) {
      filename = match[1].replace(/['"]/g, '')
    }
  }

  // 创建下载链接
  const blob = new Blob([response.data], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  })

  const link = document.createElement('a')
  link.href = window.URL.createObjectURL(blob)
  link.download = filename
  link.click()

  // 清理
  window.URL.revokeObjectURL(link.href)
}

/**
 * 异步导出测试用例（大数据量）
 */
export async function exportTestCasesAsync(requirementId: number, options: ExportOptions = {}) {
  const response = await request.post(`/requirements/${requirementId}/export-async`, options)
  return response.data
}

/**
 * 查询导出任务状态
 */
export async function getExportTaskStatus(taskId: string) {
  const response = await request.get(`/export-tasks/${taskId}`)
  return response.data
}

/**
 * 下载导出文件
 */
export async function downloadExportFile(taskId: string) {
  const response = await request.download(`/export-tasks/${taskId}/download`)

  // 从响应头获取文件名
  const contentDisposition = response.headers['content-disposition']
  let filename = `export_${Date.now()}.xlsx`

  if (contentDisposition) {
    const match = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
    if (match && match[1]) {
      filename = match[1].replace(/['"]/g, '')
    }
  }

  const blob = new Blob([response.data], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  })

  const link = document.createElement('a')
  link.href = window.URL.createObjectURL(blob)
  link.download = filename
  link.click()

  window.URL.revokeObjectURL(link.href)
}
