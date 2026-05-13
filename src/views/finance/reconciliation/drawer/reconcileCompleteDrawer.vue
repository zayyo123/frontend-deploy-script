<template>
  <el-drawer
    v-model="drawerVisible"
    :title="drawerTitle"
    size="520px"
    destroy-on-close
    @closed="handleClosed"
  >
    <div class="drawer-body">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="资产包">
          <span class="readonly-text">{{ displayPackageName }}</span>
        </el-form-item>
        <el-form-item label="月份">
          <span class="readonly-text">{{ displayStatMonth }}</span>
        </el-form-item>
        <el-form-item label="回款总额">
          <span class="readonly-text">{{ displayRepayment }}</span>
        </el-form-item>
        <el-form-item label="AMC对账时间" prop="amcReconciliationTime">
          <el-date-picker
            v-model="form.amcReconciliationTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="选择日期"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="close">取消</el-button>
        <el-button
          type="primary"
          :loading="submitting"
          @click="handleConfirm"
          >确定</el-button
        >
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="ReconcileCompleteDrawer">
import {
  assetPackageRepaymentReconcileComplete,
  assetPackageRepaymentUpdateReconcileMessage,
} from "@/api/finance/offsetEntry";
import { numFilter } from "@/utils/common";

const emit = defineEmits(["success"]);

const { proxy } = getCurrentInstance();

const MODE_RECONCILE_COMPLETE = "reconcileComplete";
const MODE_EDIT_RECONCILE_MESSAGE = "editReconcileMessage";

const drawerVisible = ref(false);
const drawerMode = ref(MODE_RECONCILE_COMPLETE);
const formRef = ref(null);
const currentRow = ref(null);
const submitting = ref(false);

const form = reactive({
  amcReconciliationTime: undefined,
});

const rules = {
  amcReconciliationTime: [
    { required: true, message: "请选择AMC对账时间", trigger: "change" },
  ],
};

const drawerTitle = computed(() =>
  drawerMode.value === MODE_EDIT_RECONCILE_MESSAGE
    ? "修改对账消息"
    : "对账完成"
);

const displayPackageName = computed(() => {
  const name = currentRow.value?.packageName;
  return name != null && String(name).trim() !== "" ? name : "-";
});

const displayStatMonth = computed(() => {
  const m = currentRow.value?.statMonth;
  return m != null && String(m).trim() !== "" ? m : "-";
});

const displayRepayment = computed(() =>
  numFilter(currentRow.value?.repaymentAmount)
);

function pickExistingAmcDate(row) {
  if (!row || typeof row !== "object") return undefined;
  const v =
    row.amcReconciliationTime ??
    row.amcReconcileDate ??
    row.amcCheckTime ??
    row.amcReconciliationDate;
  if (v == null || String(v).trim() === "") return undefined;
  const s = String(v).trim();
  return s.length >= 10 ? s.slice(0, 10) : s;
}

function resetFormState() {
  form.amcReconciliationTime = undefined;
  currentRow.value = null;
  drawerMode.value = MODE_RECONCILE_COMPLETE;
  submitting.value = false;
  formRef.value?.clearValidate?.();
}

function open(row, mode = MODE_RECONCILE_COMPLETE) {
  if (!row) return;
  drawerMode.value =
    mode === MODE_EDIT_RECONCILE_MESSAGE
      ? MODE_EDIT_RECONCILE_MESSAGE
      : MODE_RECONCILE_COMPLETE;
  currentRow.value = { ...row };
  form.amcReconciliationTime =
    drawerMode.value === MODE_EDIT_RECONCILE_MESSAGE
      ? pickExistingAmcDate(row)
      : undefined;
  drawerVisible.value = true;
  nextTick(() => formRef.value?.clearValidate?.());
}

function close() {
  drawerVisible.value = false;
}

function handleClosed() {
  resetFormState();
}

function buildPayload() {
  const monthRepaymentId =
    currentRow.value?.monthRepaymentId ??
    currentRow.value?.monthRepaymentID ??
    currentRow.value?.monthRepayId ??
    currentRow.value?.id;
  return {
    monthRepaymentId,
    amcReconciliationTime: form.amcReconciliationTime,
  };
}

function handleConfirm() {
  formRef.value?.validate?.(async (valid) => {
    if (!valid) return;
    submitting.value = true;
    const payload = buildPayload();
    try {
      const apiFn =
        drawerMode.value === MODE_EDIT_RECONCILE_MESSAGE
          ? assetPackageRepaymentUpdateReconcileMessage
          : assetPackageRepaymentReconcileComplete;
      const res = await apiFn(payload);
      if (res?.code !== 200) {
        proxy.$modal?.msgError?.(res?.msg || "操作失败");
        return;
      }
      proxy.$modal?.msgSuccess?.(
        drawerMode.value === MODE_EDIT_RECONCILE_MESSAGE
          ? "修改成功"
          : "对账完成"
      );
      drawerVisible.value = false;
      emit("success");
    } catch (e) {
      const msg =
        e?.response?.data?.msg || e?.message || "请求失败，请检查接口配置";
      proxy.$modal?.msgError?.(msg);
    } finally {
      submitting.value = false;
    }
  });
}

defineExpose({ open });
</script>

<style lang="scss" scoped>
.drawer-body {
  padding-right: 6px;
}

.readonly-text {
  color: var(--el-text-color-regular);
  word-break: break-all;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
