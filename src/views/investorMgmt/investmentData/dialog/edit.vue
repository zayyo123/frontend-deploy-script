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
          <el-form-item label="月份" prop="statMonth">
            <el-input v-model="form.statMonth" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="本月回款金额（元）" prop="currentMonthRepayment">
            <el-input
              v-if="!isPastMonth"
              v-model="form.currentMonthRepayment"
              style="width: 100%"
              :disabled="!isPastMonth"
            />
            <el-input-number
              v-else
              v-model="form.currentMonthRepayment"
              :min="0"
              :precision="2"
              :controls="true"
              controls-position="right"
              style="width: 100%"
              :disabled="!isPastMonth"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item
            label="累计优先本金回收"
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
            label="累计夹层本金回收"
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
            label="累计劣后本金回收"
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

      <el-form-item label="分配资方" required>
        <el-table :data="form.details" border style="width: 100%">
          <el-table-column
            label="分配资方（类别）"
            prop="funderName"
            min-width="320"
          />
          <el-table-column
            label="预计回款分配（元）"
            min-width="220"
            align="center"
          >
            <template #default="{ row, $index }">
              <el-form-item
                :prop="`details.${$index}.estimatedAmount`"
                :rules="allocationAmountRules"
                style="margin-bottom: 0"
              >
                <el-input-number
                  v-model="row.estimatedAmount"
                  :min="0"
                  :precision="2"
                  controls-position="right"
                  style="width: 100%"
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
  statMonth: "",
  currentMonthRepayment: 0,
  cumulativePriorityPrincipalRecovery: 0,
  cumulativeMezzaninePrincipalRecovery: 0,
  cumulativeSubordinatedPrincipalRecovery: 0,
  adjustAmount: 0,
  details: [],
});

const isPastMonth = computed(() => {
  if (!form.value.statMonth) return false;
  const [y, m] = form.value.statMonth.split("-").map((v) => Number(v));
  if (!y || !m) return false;
  const selected = y * 100 + m;
  const now = new Date();
  const current = now.getFullYear() * 100 + (now.getMonth() + 1);
  return selected < current;
});

const requiredNumber = (msg) => ({
  required: true,
  message: msg,
  trigger: ["blur", "change"],
});

const rules = {
  statMonth: [{ required: true, message: "请选择月份", trigger: "change" }],
  currentMonthRepayment: [requiredNumber("请输入本月回款金额")],
  cumulativePriorityPrincipalRecovery: [requiredNumber("请输入累计优先本金回收")],
  cumulativeMezzaninePrincipalRecovery: [requiredNumber("请输入累计夹层本金回收")],
  cumulativeSubordinatedPrincipalRecovery: [requiredNumber("请输入累计劣后本金回收")],
  adjustAmount: [requiredNumber("请输入调账金额")],
};

const allocationAmountRules = [
  requiredNumber("请输入预计回款分配金额"),
  {
    validator: (_rule, value, callback) => {
      if (value == null || value === "") {
        return callback(new Error("请输入预计回款分配金额"));
      }
      if (Number(value) < 0) {
        return callback(new Error("预计回款分配金额不能为负数"));
      }
      callback();
    },
    trigger: ["blur", "change"],
  },
];

async function openDrawer(id) {
  const res = await editInvestmentData(id);
  const row = res?.data?.rows?.[0] ?? res?.data ?? {};

  form.value = {
    ...row,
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
    adjustAmount: Number(row.adjustAmount ?? 0),
    details: Array.isArray(row.details)
      ? row.details.map((item) => ({
          ...item,
          estimatedAmount: Number(item?.estimatedAmount ?? 0),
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
  if (!isPastMonth.value && Number(form.value.currentMonthRepayment) < 0) {
    throw new Error("本月回款金额不能为负数");
  }

  const nonNegativeFields = [
    { key: "currentMonthRepayment", label: "本月回款金额" },
    {
      key: "cumulativePriorityPrincipalRecovery",
      label: "累计优先本金回收",
    },
    {
      key: "cumulativeMezzaninePrincipalRecovery",
      label: "累计夹层本金回收",
    },
    {
      key: "cumulativeSubordinatedPrincipalRecovery",
      label: "累计劣后本金回收",
    },
  ];

  for (const f of nonNegativeFields) {
    if (Number(form.value[f.key]) < 0) {
      throw new Error(`${f.label}不能为负数`);
    }
  }

  if (!Array.isArray(form.value.details) || form.value.details.length === 0) {
    throw new Error("请配置分配资方的预计回款分配金额");
  }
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
      await editInvestment(form.value);
      emit("success", form.value);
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
