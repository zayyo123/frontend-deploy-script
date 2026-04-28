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
          <el-form-item label="月份" prop="month">
            <el-input v-model="form.month" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="本月回款金额（元）" prop="currentMonthRepaymentAmount">
            <el-input
              v-if="!isPastMonth"
              v-model="form.currentMonthRepaymentAmount"
              style="width: 100%"
              :disabled="!isPastMonth"
            />
            <el-input-number
              v-else
              v-model="form.currentMonthRepaymentAmount"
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
            prop="accumulatedSeniorPrincipalRecovery"
          >
            <el-input-number
              v-model="form.accumulatedSeniorPrincipalRecovery"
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
            prop="accumulatedMezzaninePrincipalRecovery"
          >
            <el-input-number
              v-model="form.accumulatedMezzaninePrincipalRecovery"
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
            prop="accumulatedSubordinatePrincipalRecovery"
          >
            <el-input-number
              v-model="form.accumulatedSubordinatePrincipalRecovery"
              :min="0"
              :precision="2"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="分配资方" required>
        <el-table :data="form.allocations" border style="width: 100%">
          <el-table-column
            label="分配资方（类别）"
            prop="fundCategory"
            min-width="320"
          />
          <el-table-column
            label="预计回款分配（元）"
            min-width="220"
            align="center"
          >
            <template #default="{ row, $index }">
              <el-form-item
                :prop="`allocations.${$index}.expectedRepaymentAmount`"
                :rules="allocationAmountRules"
                style="margin-bottom: 0"
              >
                <el-input-number
                  v-model="row.expectedRepaymentAmount"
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
          <el-form-item label="调账金额（元）" prop="adjustmentAmount">
            <el-input-number
              v-model="form.adjustmentAmount"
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
const emit = defineEmits(["success"]);
const { proxy } = getCurrentInstance();

const drawerVisible = ref(false);
const saving = ref(false);
const formRef = ref();

const form = ref({
  id: undefined,
  month: "",
  currentMonthRepaymentAmount: 0,
  accumulatedSeniorPrincipalRecovery: 0,
  accumulatedMezzaninePrincipalRecovery: 0,
  accumulatedSubordinatePrincipalRecovery: 0,
  adjustmentAmount: 0,
  allocations: [],
});

const isPastMonth = computed(() => {
  if (!form.value.month) return false;
  const [y, m] = form.value.month.split("-").map((v) => Number(v));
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
  month: [{ required: true, message: "请选择月份", trigger: "change" }],
  currentMonthRepaymentAmount: [requiredNumber("请输入本月回款金额")],
  accumulatedSeniorPrincipalRecovery: [requiredNumber("请输入累计优先本金回收")],
  accumulatedMezzaninePrincipalRecovery: [requiredNumber("请输入累计夹层本金回收")],
  accumulatedSubordinatePrincipalRecovery: [requiredNumber("请输入累计劣后本金回收")],
  adjustmentAmount: [requiredNumber("请输入调账金额")],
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

function normalizeAllocations(input) {
  const list = Array.isArray(input) ? input : [];
  return list.map((x) => ({
    id: x?.id,
    fundCategory: x?.fundCategory ?? x?.name ?? x?.label ?? x?.investorName ?? "",
    expectedRepaymentAmount:
      typeof x?.expectedRepaymentAmount === "number"
        ? x.expectedRepaymentAmount
        : Number(x?.expectedRepaymentAmount ?? x?.amount ?? 0),
  }));
}

function openDrawer(payload) {
  const row = payload?.row ?? payload ?? {};

  form.value = {
    id: row.id,
    month: row.month ?? "",
    currentMonthRepaymentAmount: Number(row.currentMonthRepaymentAmount ?? 0),
    accumulatedSeniorPrincipalRecovery: Number(
      row.accumulatedSeniorPrincipalRecovery ?? 0,
    ),
    accumulatedMezzaninePrincipalRecovery: Number(
      row.accumulatedMezzaninePrincipalRecovery ?? 0,
    ),
    accumulatedSubordinatePrincipalRecovery: Number(
      row.accumulatedSubordinatePrincipalRecovery ?? 0,
    ),
    adjustmentAmount: Number(row.adjustmentAmount ?? 0),
    allocations: normalizeAllocations(row.allocations ?? []),
  };

  if (!form.value.allocations.length) {
    form.value.allocations = [];
  } else {
    form.value.allocations = form.value.allocations.map((x) => ({
      ...x,
      expectedRepaymentAmount: Number(x.expectedRepaymentAmount ?? 0),
    }));
  }

  drawerVisible.value = true;
  nextTick(() => proxy?.$refs?.formRef?.clearValidate?.());
}

function handleClose() {
  drawerVisible.value = false;
  saving.value = false;
}

function validateBusinessRules() {
  if (!isPastMonth.value && Number(form.value.currentMonthRepaymentAmount) < 0) {
    throw new Error("本月回款金额不能为负数");
  }

  const nonNegativeFields = [
    { key: "currentMonthRepaymentAmount", label: "本月回款金额" },
    {
      key: "accumulatedSeniorPrincipalRecovery",
      label: "累计优先本金回收",
    },
    {
      key: "accumulatedMezzaninePrincipalRecovery",
      label: "累计夹层本金回收",
    },
    {
      key: "accumulatedSubordinatePrincipalRecovery",
      label: "累计劣后本金回收",
    },
  ];

  for (const f of nonNegativeFields) {
    if (Number(form.value[f.key]) < 0) {
      throw new Error(`${f.label}不能为负数`);
    }
  }

  if (!Array.isArray(form.value.allocations) || form.value.allocations.length === 0) {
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
      emit("success", { ...form.value });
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
