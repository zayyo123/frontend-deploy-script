<template>
    <el-dialog :title="dialogTitle" v-model="open" width="550px" append-to-body :before-close="cancel">
        <el-form :model="form" :rules="rules" ref="formRef" label-width="auto">
            <el-form-item :label="fieldLabel" prop="date" required>
                <el-date-picker 
                    v-model="form.date" 
                    value-format="YYYY-MM-DD" 
                    type="date" 
                    :placeholder="datePlaceholder"
                    style="width: 240px" />
            </el-form-item>
            <el-form-item v-if="isLockTime" label="锁定备注" prop="lockRemarks">
                <el-input v-model="form.lockRemarks" type="textarea" :rows="3" placeholder="请输入锁定备注" />
            </el-form-item>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button :loading="loading" @click="submit" type="primary">确定</el-button>
                <el-button @click="cancel">取 消</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
import { financialUpdateBelongTimeApi, } from "@/api/finance/belong";
const { proxy } = getCurrentInstance();

// Props 定义
const props = defineProps({
    query: { type: Object, default: () => ({}) },
    getList: { type: Function, default: () => {} }
})

// 响应式数据
const fileName = ref(null)
const open = ref(false)
const loading = ref(false)
const enableValidation = ref(false) // 控制是否启用验证
const selectedIds = ref([]) // 保存选中的ID数组
const selectedRows = ref([]) // 保存选中的行数据
const searchParams = ref(null) // 保存搜索条件
const isGlobalSelection = ref(false) // 标识是否为全选模式

// 表单数据
const form = ref({
    date: '',
    lockRemarks: ''
})

// 验证规则 - 保持简洁，通过 enableValidation 控制验证行为
const rules = computed(() => ({
    date: [
        {
            required: true,
            message: isLockTime.value ? '请选择锁定时间' : '请选择归属时间',
            trigger: ['blur', 'change'],
            validator: (rule, value, callback) => {
                // 如果验证未启用，直接通过
                if (!enableValidation.value) {
                    callback()
                    return
                }
                
                // 验证已启用时，使用标准的必填验证
                if (!value || value === '') {
                    callback(new Error(rule.message))
                } else {
                    callback()
                }
            }
        }
    ]
}))

// 计算属性
const isLockTime = computed(() => fileName.value === 'lockTime')

const dialogTitle = computed(() => {
    const titleMap = {
        belongTime: '绑定归属时间',
        lockTime: '绑定锁定时间'
    }
    return titleMap[fileName.value] || '绑定时间'
})

const fieldLabel = computed(() => isLockTime.value ? '锁定时间' : '归属时间')

const datePlaceholder = computed(() => isLockTime.value ? '请选择锁定时间' : '请选择归属时间')
// 方法定义
const submit = async () => {
    try {
        // 确保验证已启用
        if (!enableValidation.value) {
            enableValidation.value = true
            await nextTick()
        }
        
        // 进行表单验证，让验证错误显示在输入框下面
        const valid = await proxy.$refs['formRef'].validate()
        if (!valid) {
            // 不显示弹窗提示，让用户看到输入框下的红色错误信息
            return
        }
        
        loading.value = true
        
        // 构建请求参数
        const reqForm = buildRequestParams()
        
        // 发送请求
        await financialUpdateBelongTimeApi(reqForm)
        
        // 成功处理
        proxy.$modal.msgSuccess("保存成功！")
        props.getList?.()
        
        // 提交成功后重置所有状态数据
        resetForm(true)
        open.value = false
        loading.value = false
        
    } catch (error) {
        console.error('提交失败:', error)
        
        // 如果是参数验证错误，显示具体错误信息
        if (error.message && (error.message.includes('时间不能为空') || error.message.includes('请先选择'))) {
            proxy.$modal.msgWarning(error.message)
        } else {
            proxy.$modal.msgError("提交失败，请重试")
        }
    } finally {
        loading.value = false
    }
}

// 构建请求参数
const buildRequestParams = () => {
    // 验证必要参数
    if (!form.value.date) {
        throw new Error(isLockTime.value ? "锁定时间不能为空" : "归属时间不能为空")
    }
    
    let reqForm = {}
    
    // 根据选择模式构建请求参数
    if (isGlobalSelection.value && searchParams.value) {
   
        // 搜索结果全选：使用搜索条件
        reqForm = { ...searchParams.value }
        reqForm.allQuery = true
        delete reqForm.ids
        delete reqForm.originalIds
 
    } else {
        reqForm = { ...props.query }
        
        // 优先使用 selectedRows，如果为空则使用 selectedIds
        if (selectedRows.value && selectedRows.value.length > 0) {
            reqForm.ids = selectedRows.value.map(row => row.id).filter(Boolean)
        } else if (selectedIds.value && selectedIds.value.length > 0) {
            reqForm.ids = selectedIds.value.filter(Boolean)
        } else {
            reqForm.ids = []
        }

        reqForm.allQuery = false
        
        if (reqForm.ids.length === 0) {
            throw new Error("请先选择要更新的数据")
        }
    }
    
    // 设置时间字段
    reqForm[fileName.value] = form.value.date
    
    // 处理锁定备注（仅锁定时间时）
    if (isLockTime.value) {
        reqForm.lockRemarks = form.value.lockRemarks?.trim() || ''
    }
    
    // 添加更新类型标识，帮助后端识别操作类型
    reqForm.type = fileName.value
    
    // 清理不需要的分页参数
    delete reqForm.pageNum
    delete reqForm.pageSize
    delete reqForm.idsStr // 确保没有 idsStr
    return reqForm
}

// 打开弹窗
const openDialog = (data = {}) => {
    if (!data.fileName) {
        console.error('openDialog: fileName 参数是必需的')
        return
    }
    
    // 直接设置选择状态，不需要先重置
    if (data.isGlobalSelection && data.searchParams) {
        searchParams.value = data.searchParams
        isGlobalSelection.value = true
        selectedIds.value = []
        selectedRows.value = []
    } else if (data.selectedRows && Array.isArray(data.selectedRows)) {
        selectedRows.value = data.selectedRows
        isGlobalSelection.value = false
        selectedIds.value = []
        searchParams.value = null
    } else if (data.selectedIds && Array.isArray(data.selectedIds)) {
        selectedIds.value = data.selectedIds
        isGlobalSelection.value = false
        selectedRows.value = []
        searchParams.value = null
    } else {
        // 清空所有状态
        selectedIds.value = []
        selectedRows.value = []
        searchParams.value = null
        isGlobalSelection.value = false
    }
    
    // 如果弹窗已经打开，先关闭再重新打开
    if (open.value) {
        open.value = false
        nextTick(() => openDialogInternal(data))
    } else {
        openDialogInternal(data)
    }
}

// 内部打开弹窗逻辑
const openDialogInternal = (data) => {
    resetFormInputsOnly()
    fileName.value = data.fileName
    enableValidation.value = false
    open.value = true
    
    nextTick(() => {
        setTimeout(() => {
            enableValidation.value = true
        }, 500)
    })
}

// 关闭弹窗
const cancel = () => {
    resetForm(true)
    open.value = false
    loading.value = false
}

// 只重置表单输入数据
const resetFormInputsOnly = () => {
    enableValidation.value = false
    form.value = { date: '', lockRemarks: '' }
    
    nextTick(() => {
        if (proxy.$refs['formRef']) {
            proxy.$refs['formRef'].clearValidate()
        }
    })
}

// 重置表单和所有状态数据
const resetForm = (resetSelectionData = true) => {
    resetFormInputsOnly()
    fileName.value = null
    
    if (resetSelectionData) {
        selectedIds.value = []
        selectedRows.value = []
        searchParams.value = null
        isGlobalSelection.value = false
    }
}
defineExpose({ openDialog })
</script>

<style></style>