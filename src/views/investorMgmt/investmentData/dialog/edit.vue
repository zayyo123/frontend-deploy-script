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
            <!-- <el-date-picker
              v-model="form.month"
              type="month"
              clearable="{false}"
              format="YYYY-MM"
              value-format="YYYY-MM"
              style="width: 100%"
              disabled
            /> -->
            <el-input v-model="form.month" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="本月回款金额（元）" prop="currentMonthAmount">
            <el-input
              v-if="!isPastMonth"
              v-model="form.currentMonthAmount"
              style="width: 100%"
              :disabled="!isPastMonth"
            />
            <el-input-number
              v-else
              v-model="form.currentMonthAmount"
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
          <el-form-item label="累计优先本金回收" prop="accumPriority">
            <el-input-number
              v-model="form.accumPriority"
              :min="0"
              :precision="2"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="累计夹层本金回收" prop="accumMezzanine">
            <el-input-number
              v-model="form.accumMezzanine"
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
          <el-form-item label="累计劣后本金回收" prop="accumSubordinate">
            <el-input-number
              v-model="form.accumSubordinate"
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
            prop="name"
            min-width="320"
          />
          <el-table-column
            label="预计回款分配（元）"
            min-width="220"
            align="center"
          >
            <template #default="{ row, $index }">
              <el-form-item
                :prop="`allocations.${$index}.amount`"
                :rules="allocationAmountRules"
                style="margin-bottom: 0"
              >
                <el-input-number
                  v-model="row.amount"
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
const emit = defineEmits(["success"]);
const { proxy } = getCurrentInstance();

const drawerVisible = ref(false);
const saving = ref(false);
const formRef = ref();

const form = ref({
  id: undefined,
  month: "",
  currentMonthAmount: 0,
  accumPriority: 0,
  accumMezzanine: 0,
  accumSubordinate: 0,
  adjustAmount: 0,
  allocations: [],
});

const isPastMonth = computed(() => {
  if (!form.value.month) return false;
  // YYYY-MM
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
  currentMonthAmount: [requiredNumber("请输入本月回款金额")],
  accumPriority: [requiredNumber("请输入累计优先本金回收")],
  accumMezzanine: [requiredNumber("请输入累计夹层本金回收")],
  accumSubordinate: [requiredNumber("请输入累计劣后本金回收")],
  adjustAmount: [requiredNumber("请输入调账金额")],
};

const allocationAmountRules = [
  requiredNumber("请输入预计回款分配金额"),
  {
    validator: (_rule, value, callback) => {
      if (value == null || value === "")
        return callback(new Error("请输入预计回款分配金额"));
      if (Number(value) < 0)
        return callback(new Error("预计回款分配金额不能为负数"));
      callback();
    },
    trigger: ["blur", "change"],
  },
];

function normalizeAllocations(input) {
  const list = Array.isArray(input) ? input : [];
  return list.map((x) => ({
    id: x?.id,
    name: x?.name ?? x?.label ?? x?.investorName ?? "",
    amount: typeof x?.amount === "number" ? x.amount : Number(x?.amount ?? 0),
  }));
}

function openDrawer(payload) {
  const row = payload?.row ?? payload ?? {};

  form.value = {
    id: row.id,
    month: row.month ?? row.batchNo ?? row.targetMonth ?? "",
    currentMonthAmount: Number(
      row.currentMonthAmount ?? row.monthAmount ?? row.repaymentTarget ?? 0,
    ),
    accumPriority: Number(row.accumPriority ?? row.priorityAmount ?? 0),
    accumMezzanine: Number(row.accumMezzanine ?? row.mezzanineAmount ?? 0),
    accumSubordinate: Number(
      row.accumSubordinate ?? row.subordinateAmount ?? 0,
    ),
    adjustAmount: Number(row.adjustAmount ?? row.adjust ?? 0),
    allocations: normalizeAllocations(
      row.allocations ?? row.distributions ?? row.investorAllocations ?? [],
    ),
  };

  // 预计回款分配初始值都为0
  if (!form.value.allocations.length) {
    form.value.allocations = [];
  } else {
    form.value.allocations = form.value.allocations.map((x) => ({
      ...x,
      amount: Number(x.amount ?? 0),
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
  // 本月回款金额：只有过去月份允许修改
  if (!isPastMonth.value) {
    // 禁用时也允许提交，但金额仍必须是非负数
    if (Number(form.value.currentMonthAmount) < 0) {
      throw new Error("本月回款金额不能为负数");
    }
  }

  const nonNegativeFields = [
    { key: "currentMonthAmount", label: "本月回款金额" },
    { key: "accumPriority", label: "累计优先本金回收" },
    { key: "accumMezzanine", label: "累计夹层本金回收" },
    { key: "accumSubordinate", label: "累计劣后本金回收" },
  ];
  for (const f of nonNegativeFields) {
    if (Number(form.value[f.key]) < 0) throw new Error(`${f.label}不能为负数`);
  }

  if (
    !Array.isArray(form.value.allocations) ||
    form.value.allocations.length === 0
  ) {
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
      // 这里先只做前端校验与回传；保存接口可在接入后补上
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
