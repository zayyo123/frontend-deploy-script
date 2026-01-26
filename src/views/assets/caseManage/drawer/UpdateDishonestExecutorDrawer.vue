<template>
  <el-drawer
    v-model="drawerVisible"
    title="更新失信执行人"
    direction="rtl"
    size="800px"
    :before-close="handleClose"
  >
    <div class="drawer-wrapper">
      <div class="drawer-content">
        <!-- 下载模板文件按钮 -->
        <div class="mb-20">
          <el-button type="primary" @click="downloadTemplate">
            <el-icon><Download /></el-icon>
            下载模板文件
          </el-button>
        </div>

        <!-- 上传文件区域 -->
        <div class="upload-section">
          <el-form :model="formData" :rules="formRules" ref="formRef" label-width="120px">
            <el-form-item label="上传文件" prop="fileList">
              <CustomUpload
                v-model="fileList"
                :upload-url="uploadUrl"
                :limit="1"
                :file-size="20"
                accept=".xlsx,.xls"
                tip="每次仅能上传一份excel文件，最大不能超过20M"
              />
            </el-form-item>
          </el-form>
        </div>

        <!-- 历史更新记录表格 -->
        <div class="history-section">
          <div class="section-title mb-10">历史更新记录</div>
          <el-table
            v-loading="tableLoading"
            :data="historyList"
            border
            stripe
            style="width: 100%"
          >
            <el-table-column
              prop="importTime"
              label="上传时间"
              width="180"
              align="center"
            />
            <el-table-column
              prop="operatorName"
              label="上传人"
              width="120"
              align="center"
            />
            <el-table-column
              prop="originalFilename"
              label="上传文件"
              align="center"
            >
              <template #default="{ row }">
                <el-button
                  v-if="row.originalFilename"
                  type="primary"
                  link
                  @click="downloadFile(row)"
                >
                  {{ row.originalFilename }}
                </el-button>
                <span v-else>--</span>
              </template>
            </el-table-column>
            <el-table-column
              prop="importStartInfo"
              label="更新状态"
              width="120"
              align="center"
            >
              <template #default="{ row }">
                <el-tag
                  :type="getStatusType(row.importStartInfo)"
                  size="small"
                >
                  {{ row.importStartInfo }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 分页 -->
          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="queryParams.pageNum"
              v-model:page-size="queryParams.pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="total"
              background
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="submitLoading">
          确认
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import CustomUpload from '@/components/CustomUpload/index.vue'
import { exportDishonestTemplate, getDishonestHistoryList, uploadDishonestFile } from '@/api/assets/casemanage'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['update:modelValue'])

// 抽屉显示状态
const drawerVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

// 文件上传相关
const fileList = ref([])
const uploadUrl = '/file/upload'

// 表单相关
const formRef = ref()
const formData = reactive({
  fileList: []
})

// 表单验证规则
const formRules = reactive({
  fileList: [
    { required: true, message: '请上传文件', trigger: 'change' }
  ]
})

// 表格相关
const tableLoading = ref(false)
const historyList = ref([])
const total = ref(0)

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10
})

// 提交加载状态
const submitLoading = ref(false)

// 获取历史记录
const getHistoryList = async () => {
  tableLoading.value = true
  try {
    const response = await getDishonestHistoryList(queryParams)
    
    if (response.code === 200) {
      historyList.value = response.rows
      total.value = response.total
    } else {
      ElMessage.error(response.msg || '获取历史记录失败')
    }
  } catch (error) {
    console.error('获取历史记录失败:', error)
    ElMessage.error('获取历史记录失败')
  } finally {
    tableLoading.value = false
  }
}

// 下载模板文件
const downloadTemplate = async () => {
  try {
    const response = await exportDishonestTemplate()
    
    // 创建下载链接
    const blob = new Blob([response], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = '失信执行人更新模板.xlsx'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('模板文件下载成功')
  } catch (error) {
    console.error('下载模板文件失败:', error)
    ElMessage.error('下载模板文件失败')
  }
}

// 下载文件
const downloadFile = (row) => {
  if (!row.sourceFileUrl) {
    ElMessage.warning('文件不存在')
    return
  }
  
  const link = document.createElement('a')
  link.href = row.sourceFileUrl
  link.download = row.originalFilename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  ElMessage.success('文件下载中...')
}

// 获取状态类型
const getStatusType = (status) => {
  switch (status) {
    case '成功':
      return 'success'
    case '失败':
      return 'danger'
    case '处理中':
      return 'warning'
    default:
      return 'info'
  }
}

// 分页处理
const handleSizeChange = (val) => {
  queryParams.pageSize = val
  queryParams.pageNum = 1
  getHistoryList()
}

const handleCurrentChange = (val) => {
  queryParams.pageNum = val
  getHistoryList()
}

// 关闭抽屉
const handleClose = () => {
  drawerVisible.value = false
}

// 确认提交
const handleConfirm = async () => {
  try {
    await formRef.value.validate()
    
    if (fileList.value.length === 0) {
      ElMessage.error('请上传文件')
      return
    }
    
    submitLoading.value = true
    
    // 获取上传文件信息
    const fileInfo = fileList.value[0]
    console.log('文件信息:', fileInfo)
    
    // 检查上传是否成功
    if (fileInfo.status !== 'success' || !fileInfo.response) {
      ElMessage.error('文件上传未完成，请等待上传完成后再提交')
      submitLoading.value = false
      return
    }
    
    const responseData = fileInfo.response.data
    const uploadData = {
      originalFilename: responseData.originalFilename,
      name: responseData.name,
      url: responseData.url,
      path: responseData.path
    }
    
    console.log('上传数据:', uploadData)
    
    // 调用上传接口
    const response = await uploadDishonestFile(uploadData)
    
    if (response.code === 200) {
      ElMessage.success('文件上传成功')
      handleClose()
      // 清空文件列表
      fileList.value = []
      formData.fileList = []
      // 刷新历史记录
      getHistoryList()
    } else {
      ElMessage.error(response.msg || '文件上传失败')
    }
  } catch (error) {
    if (error === 'cancel') return
    console.error('提交失败:', error)
    ElMessage.error('提交失败')
  } finally {
    submitLoading.value = false
  }
}

// 监听抽屉显示状态
watch(drawerVisible, (val) => {
  if (val) {
    getHistoryList()
  } else {
    // 关闭时重置表单
    formRef.value?.resetFields()
    fileList.value = []
  }
})

// 监听文件列表变化，同步到表单数据
watch(fileList, (val) => {
  formData.fileList = val
}, { deep: true })
</script>

<style lang="scss" scoped>
.drawer-wrapper {
  display: flex;
  flex-direction: column;
  max-height: 100%;
  overflow: hidden;
}

.drawer-content {
  flex: 1;
  padding: 0 20px;
  overflow-y: auto;
  overflow-x: hidden;
  
  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 16px;
  }
  
  .upload-section {
    border-radius: 8px;
    padding:20px 0 20px 0;
    margin-bottom: 20px;
  }
}

.history-section {
  padding: 0 0 20px;
  
  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 16px;
  }
  
  .el-table {
    margin-bottom: 16px;
  }
  
  .pagination-wrapper {
    display: flex;
    justify-content: flex-end;
    padding-right: 0;
  }
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px;
  border-top: 1px solid #e4e7ed;
}

.mb-20 {
  margin-bottom: 20px;
}

.mb-10 {
  margin-bottom: 10px;
}
</style>
