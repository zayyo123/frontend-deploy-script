<template>
  <el-dialog v-model="dialogVisible" title="设置开放日期" width="500px" append-to-body @close="handleClose">


    <el-form :model="form" label-width="80px" ref="formRef" :rules="rules">
      <el-form-item label="每月" required>
        <div class="date-input-group">
          <el-input 
            v-model="form.startDay" 
            placeholder="请输入1-31"
            @input="handleStartDayInput"
            @blur="validateDayRange('startDay')"
            style="width: 100px"
            maxlength="2" />
          <span class="input-suffix">号至</span>
          <el-input 
            v-model="form.endDay" 
            placeholder="请输入1-31"
            @input="handleEndDayInput"
            @blur="validateDayRange('endDay')"
            style="width: 100px"
            maxlength="2" />
          <span class="input-suffix">号开放申请</span>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="SetOpenDate">
import { getOpenDateRange, editOpenDateRange } from "@/api/assets/casemanage/monthly.js";
const { proxy } = getCurrentInstance();

// Props
const props = defineProps({
  selectedIds: {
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
const emit = defineEmits(['success', 'close']);

// 响应式数据
const dialogVisible = ref(false);
const loading = ref(false);
const form = ref({
  startDay: "",
  endDay: ""
});

// 表单验证规则
const rules = {
  startDay: [
    { required: true, message: '请输入起始日期', trigger: 'blur' },
    { validator: validateStartDay, trigger: 'blur' }
  ],
  endDay: [
    { required: true, message: '请输入结束日期', trigger: 'blur' },
    { validator: validateEndDay, trigger: 'blur' }
  ]
};


// 打开弹窗
function openDialog() {
  form.value.startDay = "";
  form.value.endDay = "";
  dialogVisible.value = true;
  
  // 请求获取当前开放日期范围
  getOpenDateRange().then((res) => {
    if (res.data) {
      // 假设返回的数据格式为 { startDay: 1, endDay: 27 }
      form.value.startDay = res.data.startDay ? res.data.startDay.toString() : "";
      form.value.endDay = res.data.endDay ? res.data.endDay.toString() : "";
    }
  }).catch((error) => {
    console.error('获取开放日期范围失败:', error);
    // 如果请求失败，保持默认空值
  });
}

// 关闭弹窗
function handleClose() {
  dialogVisible.value = false;
  form.value.startDay = "";
  form.value.endDay = "";
  emit('close');
}

// 校验起始日期
function validateStartDay(rule, value, callback) {
  if (!value || value === '') {
    callback(new Error('请输入起始日期'));
    return;
  }
  
  const start = parseInt(value);
  const end = parseInt(form.value.endDay);
  
  if (isNaN(start) || start < 1 || start > 31) {
    callback(new Error('请输入1-31的正整数'));
  } else if (end && start > end) {
    callback(new Error('起始日期不能大于结束日期'));
  } else {
    callback();
  }
}

// 校验结束日期
function validateEndDay(rule, value, callback) {
  if (!value || value === '') {
    callback(new Error('请输入结束日期'));
    return;
  }
  
  const end = parseInt(value);
  const start = parseInt(form.value.startDay);
  
  if (isNaN(end) || end < 1 || end > 31) {
    callback(new Error('请输入1-31的正整数'));
  } else if (start && end < start) {
    callback(new Error('结束日期不能小于起始日期'));
  } else {
    callback();
  }
}

// 处理起始日期输入
function handleStartDayInput(value) {
  // 只允许输入数字，并实时校验范围
  let numericValue = value.replace(/[^\d]/g, '');
  
  // 实时校验：如果输入的值超出1-31范围，自动清空
  if (numericValue) {
    const num = parseInt(numericValue);
    if (num < 1 || num > 31) {
      numericValue = '';
      proxy.$modal.msgWarning('请输入1-31的正整数');
    }
  }
  
  form.value.startDay = numericValue;
}

// 处理结束日期输入
function handleEndDayInput(value) {
  // 只允许输入数字，并实时校验范围
  let numericValue = value.replace(/[^\d]/g, '');
  
  // 实时校验：如果输入的值超出1-31范围，自动清空
  if (numericValue) {
    const num = parseInt(numericValue);
    if (num < 1 || num > 31) {
      numericValue = '';
      proxy.$modal.msgWarning('请输入1-31的正整数');
    }
  }
  
  form.value.endDay = numericValue;
}

// 校验日期范围
function validateDayRange(field) {
  const value = form.value[field];
  
  // 如果为空，不处理（会在表单验证时处理）
  if (!value || value === '') {
    return;
  }
  
  const numValue = parseInt(value);
  
  // 超出范围时自动清空
  if (isNaN(numValue) || numValue < 1 || numValue > 31) {
    form.value[field] = "";
    proxy.$modal.msgWarning(`请输入1-31的正整数`);
    return;
  }
  
  // 校验区间逻辑
  const start = parseInt(form.value.startDay);
  const end = parseInt(form.value.endDay);
  
  if (start && end) {
    if (start > end) {
      proxy.$modal.msgError('起始日期不能大于结束日期');
    }
  }
}

// 确认设置开放日期
function handleConfirm() {
  // 手动校验两个输入框
  const { startDay, endDay } = form.value;
  
  if (!startDay || startDay === '') {
    proxy.$modal.msgWarning('请输入起始日期');
    return;
  }
  
  if (!endDay || endDay === '') {
    proxy.$modal.msgWarning('请输入结束日期');
    return;
  }
  
  // 校验日期范围逻辑
  const start = parseInt(startDay);
  const end = parseInt(endDay);
  
  if (isNaN(start) || start < 1 || start > 31) {
    proxy.$modal.msgWarning('起始日期必须是1-31的正整数');
    return;
  }
  
  if (isNaN(end) || end < 1 || end > 31) {
    proxy.$modal.msgWarning('结束日期必须是1-31的正整数');
    return;
  }
  
  if (start > end) {
    proxy.$modal.msgWarning('起始日期不能大于结束日期');
    return;
  }
  
  loading.value = true;
  
  let data = {
    startDay: parseInt(form.value.startDay),
    endDay: parseInt(form.value.endDay)
  };
  
  // 如果有选中数据，则操作选中的数据
  if (props.selectedIds.length > 0) {
    if (props.checkedType[0] === "本页选中" || props.checkedType.length === 0) {
      data.ids = props.selectedIds;
    }
  }
  
  editOpenDateRange(data).then(() => {
    proxy.$modal.msgSuccess(`设置成功：每月${form.value.startDay}号至${form.value.endDay}号开放申请`);
    handleClose();
    emit('success');
  }).finally(() => {
    loading.value = false;
  });
}

// 暴露方法给父组件
defineExpose({
  openDialog
});
</script>

<style lang="scss" scoped>
.mb15 {
  margin-bottom: 15px;
}

.date-input-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.input-suffix {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}


:deep(.el-alert__title) {
  font-weight: bold;
}
</style>
