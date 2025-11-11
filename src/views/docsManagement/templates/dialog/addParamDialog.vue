<template>
  <el-dialog
    v-model="visible"
    title="新建参数"
    width="600px"
    @close="handleCancel"
  >
    <el-form
      :model="form"
      ref="formRef"
      :rules="rules"
      label-width="120px"
    >
      <el-form-item label="参数名称" prop="variableName">
        <el-input
          v-model="form.variableName"
          placeholder="请输入参数名称"
          style="width: 400px"
        />
      </el-form-item>
      <el-form-item label="映射字段" prop="originalClassifyName">
        <el-select
          v-model="form.originalClassifyName"
          placeholder="请选择映射字段"
          style="width: 400px"
          filterable
        >
          <el-option
            v-for="item in mappingOptions"
            :key="item.code"
            :label="item.info"
            :value="item.info"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="AddParamDialog">
import { ref, reactive, onMounted, getCurrentInstance, nextTick } from 'vue'
import { getVariableOptions, addVariable } from '@/api/docsManagement/templates'

const { proxy } = getCurrentInstance()

// 弹框显示状态
const visible = ref(false)
const loading = ref(false)

// 表单数据
const form = reactive({
  variableName: '',
  originalClassifyName: ''
})

// 表单验证规则
const rules = reactive({
  variableName: [
    { required: true, message: '请输入参数名称', trigger: 'blur' }
  ],
  originalClassifyName: [
    { required: true, message: '请选择映射字段', trigger: 'change' }
  ]
})

// 映射字段选项
const mappingOptions = ref([])

// 获取映射字段选项
function getMappingOptions() {
  getVariableOptions().then((res) => {
    mappingOptions.value = res.data || []
  }).catch((err) => {
    console.error('获取映射字段选项失败:', err)
  })
}

// 组件挂载时获取映射字段选项
onMounted(() => {
  getMappingOptions()
})

// 事件定义
const emit = defineEmits(['confirm', 'cancel'])

// 表单引用
const formRef = ref(null)

// 打开弹框
function openDialog() {
  visible.value = true
  // 重置表单数据
  form.variableName = ''
  form.originalClassifyName = ''
  // 清除表单验证
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

// 确认
function handleConfirm() {
  // 验证表单
  formRef.value?.validate((valid) => {
    if (!valid) {
      return false
    }

    loading.value = true
    
    // 调用新增参数接口
    addVariable(form).then((res) => {
      proxy.$modal.msgSuccess('参数创建成功')
      loading.value = false
      visible.value = false
      emit('confirm', { ...form })
    }).catch((err) => {
      loading.value = false
      console.error('新增参数失败:', err)
    })
  })
}

// 取消
function handleCancel() {
  visible.value = false
  emit('cancel')
}

// 暴露方法
defineExpose({
  openDialog
})
</script>

<style scoped>
.dialog-footer {
  text-align: right;
}
</style>
