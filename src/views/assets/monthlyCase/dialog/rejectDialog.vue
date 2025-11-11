<template>
  <el-dialog 
    v-model="dialogVisible" 
    title="不通过" 
    width="500px" 
    append-to-body 
    @close="handleClose"
    :show-close="false">
    
    <div class="reject-content">
      <el-form :model="form" ref="formRef" >
        <el-form-item label="不通过原因">
          <el-input 
            v-model="form.notPassReason" 
            type="textarea" 
            :rows="4"
            placeholder="请输入不通过原因（可选）" />
        </el-form-item>
      </el-form>
    </div>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="RejectDialog">
import { updateReviewed } from "@/api/assets/casemanage/monthly.js";
const { proxy } = getCurrentInstance();

// Props
const props = defineProps({
  rowData: {
    type: Object,
    default: () => ({})
  },
  operationType: {
    type: String,
    default: "single" // "single" 或 "batch"
  },
  selectedIds: {
    type: Array,
    default: () => []
  },
  selectedArr: {
    type: Array,
    default: () => []
  },
  checkedType: {
    type: Array,
    default: () => []
  },
  queryParams: {
    type: Object,
    default: () => ({})
  }
});

// Emits
const emit = defineEmits(['success', 'cancel', 'close']);

// 响应式数据
const dialogVisible = ref(false);
const loading = ref(false);
const form = ref({
  notPassReason: ""
});

// 表单验证规则

// 引用
const formRef = ref();

// 工具函数：将applyMonth数组拆分成applicationMonth1和applicationMonth2，将teamId和productName数组转换为逗号拼接字符串
function transformApplyMonth(params) {
  const result = { ...params };
  
  // 处理申请月份范围
  if (params.applyMonth && Array.isArray(params.applyMonth) && params.applyMonth.length === 2) {
    result.applicationMonth1 = params.applyMonth[0];
    result.applicationMonth2 = params.applyMonth[1];
    delete result.applyMonth;
  } else {
    // 如果没有选择月份范围，删除相关字段
    delete result.applyMonth;
    delete result.applicationMonth1;
    delete result.applicationMonth2;
  }
  
  // 处理机构ID数组
  if (params.teamId && Array.isArray(params.teamId) && params.teamId.length > 0) {
    result.teamId = params.teamId.join(',');
  } else {
    // 如果没有选择机构，删除该字段
    delete result.teamId;
  }
  
  // 处理产品名称数组
  if (params.productName && Array.isArray(params.productName) && params.productName.length > 0) {
    result.productName = params.productName.join(',');
  } else {
    // 如果没有选择产品，删除该字段
    delete result.productName;
  }
  
  // 删除其他可能的空值字段
  Object.keys(result).forEach(key => {
    const value = result[key];
    if (value === null || value === undefined || value === '' || 
        (Array.isArray(value) && value.length === 0)) {
      delete result[key];
    }
  });
  
  return result;
}

// 工具函数：过滤出父数据的ID（确保只传递父数据ID，不传递子数据ID）
function getParentIds(ids) {
  if (!ids || ids.length === 0) return [];
  
  // 从选中的数据中过滤出父数据
  const parentRows = props.selectedArr.filter(row => 
    row.monthlyCaseAllocations && row.monthlyCaseAllocations.length > 0
  );
  
  return parentRows.map(row => row.id);
}

// 打开弹窗
function openDialog() {
  form.value.notPassReason = "";
  dialogVisible.value = true;
}

// 关闭弹窗
function handleClose() {
  dialogVisible.value = false;
  form.value.notPassReason = "";
  emit('close');
}

// 取消操作
function handleCancel() {
  dialogVisible.value = false;
  form.value.notPassReason = "";
  emit('cancel');
}

// 确认操作
function handleConfirm() {
  loading.value = true;
  
  if (props.operationType === "single") {
    // 单个不通过
    handleSingleReject();
  } else if (props.operationType === "batch") {
    // 批量不通过
    handleBatchReject();
  }
}

// 单个不通过处理
function handleSingleReject() {
  if (!props.rowData || !props.rowData.id) {
    proxy.$modal.msgError("数据异常，请重试");
    loading.value = false;
    return;
  }
  
  const params = {
    ids: [props.rowData.id], // id以数组格式传递
    approvalFlag: 2, // 固定传2表示不通过
    notPassReason: form.value.notPassReason
  };
  
  updateReviewed(params).then(() => {
    proxy.$modal.msgSuccess("操作成功");
    handleClose();
    emit('success');
  }).catch((error) => {
    // 优先显示接口返回的错误信息
    const errorMsg = error?.msg || error?.message || "操作失败，请重试";
    proxy.$modal.msgWarning(errorMsg);
    console.error('单个不通过失败:', error);
  }).finally(() => {
    loading.value = false;
  });
}

// 批量不通过处理
function handleBatchReject() {
 
  
  let params = {
    approvalFlag: 2, // 固定传2表示不通过
    notPassReason: form.value.notPassReason
  };
  
  if (props.checkedType[0] === "搜索结果全选") {
    // 搜索结果全选
    params.allQuery = true;
    // 将搜索条件直接合并到params中，与allQuery同级
    Object.assign(params, transformApplyMonth(props.queryParams));
  } else {
    // 本页选中 - 只传递父数据ID
    params.allQuery = false;
    params.ids = getParentIds(props.selectedIds);
  }
  
  updateReviewed(params).then(() => {
    proxy.$modal.msgSuccess("操作成功");
    handleClose();
    emit('success');
  }).catch((error) => {
    // 优先显示接口返回的错误信息
    const errorMsg = error?.msg || error?.message || "操作失败，请重试";
    proxy.$modal.msgWarning(errorMsg);
    console.error('批量不通过失败:', error);
  }).finally(() => {
    loading.value = false;
  });
}

// 设置加载状态
function setLoading(isLoading) {
  loading.value = isLoading;
}

// 关闭对话框
function closeDialog() {
  dialogVisible.value = false;
  loading.value = false;
  form.value.notPassReason = "";
}

// 暴露方法给父组件
defineExpose({
  openDialog,
  setLoading,
  closeDialog
});
</script>

<style lang="scss" scoped>
.reject-content {
  padding: 20px 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.el-dialog__header) {
  padding: 20px 20px 10px 20px;
  
  .el-dialog__title {
    font-size: 18px;
    font-weight: bold;
    color: #303133;
  }
}

:deep(.el-dialog__body) {
  padding: 10px 20px 20px 20px;
}

:deep(.el-dialog__footer) {
  padding: 0 20px 20px 20px;
}

:deep(.el-form-item__label) {
  font-weight: 600;
  color: #303133;
}

:deep(.el-textarea__inner) {
  resize: none;
}
</style>


