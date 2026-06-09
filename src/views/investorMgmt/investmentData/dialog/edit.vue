<template>
  <el-drawer v-model="drawerVisible" title="修改" size="760px" destroy-on-close>
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="auto"
      class="edit-form"
    >
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="资产包名称">
            <el-input v-model="form.packageName" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="月份" prop="statMonth">
            <el-input v-model="form.statMonth" disabled />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="本月回款金额（元）">
            <el-input v-model="form.currentMonthRepayment" disabled />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item
            label="优先本金回收（万元）"
            prop="cumulativePriorityPrincipalRecovery"
          >
            <el-input-number
              v-model="form.cumulativePriorityPrincipalRecovery"
              :min="0"
              :precision="2"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item
            label="夹层本金回收（万元）"
            prop="cumulativeMezzaninePrincipalRecovery"
          >
            <el-input-number
              v-model="form.cumulativeMezzaninePrincipalRecovery"
              :min="0"
              :precision="2"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item
            label="劣后本金回收（万元）"
            prop="cumulativeSubordinatedPrincipalRecovery"
          >
            <el-input-number
              v-model="form.cumulativeSubordinatedPrincipalRecovery"
              :min="0"
              :precision="2"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item
            label="优先出资收益（万元）"
            prop="priorityInvestmentIncome"
          >
            <el-input-number
              v-model="form.priorityInvestmentIncome"
              :min="0"
              :precision="2"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item
            label="夹层出资收益（万元）"
            prop="mezzanineInvestmentIncome"
          >
            <el-input-number
              v-model="form.mezzanineInvestmentIncome"
              :min="0"
              :precision="2"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="分配资方" required>
        <el-table :data="form.details" border style="width: 100%">
          <el-table-column label="分配资方（类别）" min-width="320">
            <template #default="{ row }">
              {{ row.funderName || "-" }}（{{ row.categoryName || "-" }}）
            </template>
          </el-table-column>
          <el-table-column label="预计回款分配（元）" min-width="220" align="center">
            <template #default="{ row, $index }">
              <el-form-item
                :prop="`details.${$index}.estimatedAmount`"
                :rules="getEstimatedAmountRules(row)"
                style="margin-bottom: 0"
              >
                <el-input-number
                  v-model="row.estimatedAmount"
                  :min="0"
                  :precision="2"
                  controls-position="right"
                  style="width: 100%"
                  :disabled="Number(row.categoryType) === 1"
                />
              </el-form-item>
            </template>
          </el-table-column>
        </el-table>
      </el-form-item>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="调账金额（元）" prop="adjustAmount">
            <el-input-number
              v-model="form.adjustAmount"
              :precision="2"
              controls-position="right"
              style="width: 100%"
              disabled
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave"
          >保存</el-button
        >
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="InvestmentDataEditDrawer">
import { editInvestmentData, editInvestment } from "@/api/investorMgmt/investmentData.js";
const emit = defineEmits(["success"]);
const { proxy } = getCurrentInstance();

const drawerVisible = ref(false);
const saving = ref(false);
const formRef = ref();

const form = ref({
  id: undefined,
  packageName: "",
  statMonth: "",
  currentMonthRepayment: 0,
  cumulativePriorityPrincipalRecovery: 0,
  cumulativeMezzaninePrincipalRecovery: 0,
  cumulativeSubordinatedPrincipalRecovery: 0,
  priorityInvestmentIncome: 0,
  mezzanineInvestmentIncome: 0,
  adjustAmount: 0,
  details: [],
});

const requiredNumber = (msg) => ({
  required: true,
  message: msg,
  trigger: ["blur", "change"],
});

function getEstimatedAmountRules(row) {
  if (Number(row.categoryType) === 1) {
    return [];
  }

  return [requiredNumber("请输入预计回款分配金额")];
}

const rules = {
  statMonth: [{ required: true, message: "请选择月份", trigger: "change" }],
  cumulativePriorityPrincipalRecovery: [requiredNumber("请输入优先本金回收")],
  cumulativeMezzaninePrincipalRecovery: [requiredNumber("请输入夹层本金回收")],
  cumulativeSubordinatedPrincipalRecovery: [requiredNumber("请输入劣后本金回收")],
  priorityInvestmentIncome: [requiredNumber("请输入优先出资收益")],
  mezzanineInvestmentIncome: [requiredNumber("请输入夹层出资收益")],
  adjustAmount: [requiredNumber("请输入调账金额")],
};

async function openDrawer(id) {
  const res = await editInvestmentData(id);
  const row = res?.data?.rows?.[0] ?? res?.data ?? {};

  form.value = {
    ...row,
    packageName: row.packageName ?? row.assetPackageName ?? "",
    currentMonthRepayment: Number(row.currentMonthRepayment ?? 0),
    cumulativePriorityPrincipalRecovery: Number(
      row.cumulativePriorityPrincipalRecovery ?? 0,
    ),
    cumulativeMezzaninePrincipalRecovery: Number(
      row.cumulativeMezzaninePrincipalRecovery ?? 0,
    ),
    cumulativeSubordinatedPrincipalRecovery: Number(
      row.cumulativeSubordinatedPrincipalRecovery ?? 0,
    ),
    priorityInvestmentIncome: Number(row.priorityInvestmentIncome ?? 0),
    mezzanineInvestmentIncome: Number(row.mezzanineInvestmentIncome ?? 0),
    adjustAmount: Number(row.adjustAmount ?? 0),
    details: Array.isArray(row.details)
      ? row.details.map((item) => ({
          ...item,
          estimatedAmount:
            item?.estimatedAmount === null ||
            item?.estimatedAmount === undefined ||
            item?.estimatedAmount === ""
              ? Number(item?.categoryType) === 1
                ? 0
                : undefined
              : Number(item.estimatedAmount),
          allocationRatio: Number(item?.allocationRatio ?? 0),
        }))
      : [],
  };

  drawerVisible.value = true;
  nextTick(() => proxy?.$refs?.formRef?.clearValidate?.());
}

function handleClose() {
  drawerVisible.value = false;
  saving.value = false;
}

function validateBusinessRules() {
  const nonNegativeFields = [
    {
      key: "cumulativePriorityPrincipalRecovery",
      label: "优先本金回收",
    },
    {
      key: "cumulativeMezzaninePrincipalRecovery",
      label: "夹层本金回收",
    },
    {
      key: "cumulativeSubordinatedPrincipalRecovery",
      label: "劣后本金回收",
    },
    {
      key: "priorityInvestmentIncome",
      label: "优先出资收益",
    },
    {
      key: "mezzanineInvestmentIncome",
      label: "夹层出资收益",
    },
  ];

  for (const f of nonNegativeFields) {
    if (Number(form.value[f.key]) < 0) {
      throw new Error(`${f.label}不能为负数`);
    }
  }
}

function buildSubmitData() {
  const submitData = {
    ...form.value,
    priorityInvestmentIncome: Number(form.value.priorityInvestmentIncome ?? 0),
    mezzanineInvestmentIncome: Number(form.value.mezzanineInvestmentIncome ?? 0),
  };

  return submitData;
}

function handleSave() {
  formRef.value?.validate(async (valid) => {
    if (!valid) return;
    try {
      validateBusinessRules();
    } catch (e) {
      proxy?.$modal?.msgError?.(e?.message || "校验失败");
      return;
    }

    saving.value = true;
    try {
      const submitData = buildSubmitData();
      await editInvestment(submitData);
      emit("success", submitData);
      proxy?.$modal?.msgSuccess?.("保存成功");
      handleClose();
    } finally {
      saving.value = false;
    }
  });
}

defineExpose({ openDrawer });
</script>

<style scoped lang="scss">
.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 20px;
}
</style>
