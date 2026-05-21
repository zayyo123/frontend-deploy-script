<template>
  <el-dialog
    v-model="dialogVisible"
    title="冲账"
    width="500px"
    :before-close="handleClose"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-form-item label="可调整金额">
        {{ initData.availableOffsetAmount }}
      </el-form-item>
      <el-form-item label="冲账类型" prop="offsetType">
        <el-select
          v-model="form.offsetType"
          placeholder="请选择冲账类型"
          @change="onOffsetTypeChange"
        >
          <el-option
            v-for="item in offsetTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="isAdjust" label="原资产包">
        {{ initData.packageName }}
      </el-form-item>
      <el-form-item label="冲账金额" prop="offsetAmount">
        <el-input-number
          v-model="form.offsetAmount"
          :min="0"
          :max="Number(initData.availableOffsetAmount) || 0"
          :precision="2"
          :controls="false"
          placeholder="请输入冲账金额"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item
        v-if="isAdjust"
        label="冲账资产包"
        prop="targetAssetManageId"
      >
        <el-select
          v-model="form.targetAssetManageId"
          placeholder="请选择冲账资产包"
        >
          <el-option
            v-for="item in filteredPackageOptions"
            :key="item.assetManageId"
            :label="`${item.packageName}(${item.batchNum})`"
            :value="item.assetManageId"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="冲账原因"
        :prop="isReasonRequired ? 'reason' : undefined"
      >
        <el-input
          v-model="form.reason"
          type="textarea"
          :rows="3"
          placeholder="请输入冲账原因"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="submitLoading" @click="handleSubmit"
        >提交</el-button
      >
    </template>
  </el-dialog>
</template>

<script setup>
import {
  packageOptions,
  getOffsetEntryInfo,
  addOffsetEntry,
} from "@/api/finance/offsetEntry";

const { proxy } = getCurrentInstance();
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();

const initData = ref({});
const packageList = ref([]);

const offsetTypeOptions = [
  { label: "退款", value: 1 },
  { label: "调帐", value: 2 },
  { label: "诉讼费用", value: 3 },
  { label: "其他", value: 4 },
];

const isAdjust = computed(() => form.value.offsetType === 2);
const isReasonRequired = computed(() => [3, 4].includes(form.value.offsetType));

const filteredPackageOptions = computed(() =>
  packageList.value.filter(
    (item) => item.assetManageId !== initData.value.assetManageId,
  ),
);

const form = ref({
  billPsId: undefined,
  offsetType: undefined,
  offsetAmount: undefined,
  targetAssetManageId: undefined,
  reason: undefined,
});

const rules = computed(() => ({
  offsetType: [
    { required: true, message: "请选择冲账类型", trigger: "change" },
  ],
  offsetAmount: [
    { required: true, message: "请输入冲账金额", trigger: "blur" },
    {
      validator: (_, value, callback) => {
        if (value !== undefined && value <= 0)
          callback(new Error("冲账金额不能小于0"));
        else if (
          value !== undefined &&
          Number(initData.value.availableOffsetAmount) &&
          value > Number(initData.value.availableOffsetAmount)
        )
          callback(new Error("冲账金额不能超过可调整金额"));
        else callback();
      },
      trigger: "blur",
    },
  ],
  targetAssetManageId: [
    { required: true, message: "请选择冲账资产包", trigger: "change" },
  ],
  reason: isReasonRequired.value
    ? [{ required: true, message: "请输入冲账原因", trigger: "blur" }]
    : [],
}));

function onOffsetTypeChange(val) {
  form.value.targetAssetManageId = undefined;
  form.value.reason = undefined;
  if (val === 2 && packageList.value.length === 0) {
    packageOptions().then((res) => {
      packageList.value = res.data || [];
    });
  }
}

function openDialog(row) {
  proxy.$modal.loading("正在加载...");
  getOffsetEntryInfo(row.id)
    .then((res) => {
      initData.value = res.data || {};
      form.value = {
        billPsId: row.id,
        offsetType: undefined,
        offsetAmount: undefined,
        targetAssetManageId: undefined,
        reason: undefined,
      };
      dialogVisible.value = true;
    })
    .finally(() => {
      proxy.$modal.closeLoading();
    });
}

function handleClose() {
  formRef.value?.resetFields();
  packageList.value = [];
  dialogVisible.value = false;
}

function handleSubmit() {
  formRef.value?.validate((valid) => {
    if (!valid) return;
    submitLoading.value = true;
    addOffsetEntry(form.value)
      .then(() => {
        proxy.$modal.msgSuccess("提交成功");
        handleClose();
      })
      .finally(() => {
        submitLoading.value = false;
      });
  });
}

defineExpose({ openDialog });
</script>
