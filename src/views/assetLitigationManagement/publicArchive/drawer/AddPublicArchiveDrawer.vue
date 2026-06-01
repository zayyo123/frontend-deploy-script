<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    size="720px"
    append-to-body
    destroy-on-close
    :close-on-click-modal="!saving && !submitting"
    :close-on-press-escape="!saving && !submitting"
    :show-close="!saving && !submitting"
  >
    <div class="drawer-body">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="160px"
      >
        <el-row :gutter="20">
          <el-col :span="24" class="form-col">
            <el-form-item label="档案名称" prop="archiveName" required>
              <el-input v-model="form.archiveName" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="档案数量" prop="archiveCount" required>
              <el-input v-model.number="form.archiveCount" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="线下出借数量" prop="offlineBorrowNum" required>
              <el-input v-model.number="form.offlineBorrowNum" placeholder="请输入" clearable />
            </el-form-item>

          </el-col>
        </el-row>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button :disabled="saving || submitting" @click="visible = false">取消</el-button>
        <el-button type="primary" :loading="saving || submitting" :disabled="saving || submitting" @click="handleSave">
          {{ submitText }}
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="AddPublicArchiveDrawer">
import { computed, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { addLawsuitArchive, editLawsuitArchive } from "@/api/assets/casemanage/publicArchive";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  mode: { type: String, default: "add" },
  editData: { type: Object, default: () => ({}) },
});
const emit = defineEmits(["update:modelValue", "saved"]);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const formRef = ref(null);
const saving = ref(false);
const submitting = ref(false);
const emptyForm = {
  id: undefined,
  archiveName: "",
  archiveCount: 0,
  offlineBorrowNum: 0,
};

const drawerTitle = computed(() => (props.mode === "edit" ? "编辑档案" : "新增档案"));
const submitText = computed(() => (props.mode === "edit" ? "保存修改" : "保存"));

const form = reactive({ ...emptyForm });

function resetFormData() {
  Object.assign(form, { ...emptyForm });
  formRef.value?.clearValidate?.();
}

function fillFormData(data = {}) {
  Object.assign(form, {
    ...emptyForm,
    ...data,
    archiveCount: Number.isFinite(Number(data.archiveCount ?? data.archiveNum))
      ? Number(data.archiveCount ?? data.archiveNum)
      : 0,
    offlineBorrowNum: Number.isFinite(Number(data.offlineBorrowNum))
      ? Number(data.offlineBorrowNum)
      : 0,
  });
  formRef.value?.clearValidate?.();
}

const rules = {
  archiveName: [{ required: true, message: "请输入档案名称", trigger: "blur" }],
  archiveCount: [
    { required: true, message: "请输入档案数量", trigger: "blur" },
    {
      validator: (_rule, value, callback) => {
        if (value === "" || value === null || value === undefined) {
          callback(new Error("请输入档案数量"));
          return;
        }
        const num = Number(value);
        if (!Number.isFinite(num)) {
          callback(new Error("档案数量必须为数字"));
          return;
        }
        if (num < 0) {
          callback(new Error("档案数量必须大于或等于0"));
          return;
        }
        callback();
      },
      trigger: "blur",
    },
  ],
  offlineBorrowNum: [
    { required: true, message: "请输入线下出借数量", trigger: "blur" },
    {
      validator: (_rule, value, callback) => {
        if (value === "" || value === null || value === undefined) {
          callback(new Error("请输入线下出借数量"));
          return;
        }
        const num = Number(value);
        if (!Number.isFinite(num)) {
          callback(new Error("线下出借数量必须为数字"));
          return;
        }
        if (num < 0) {
          callback(new Error("线下出借数量必须大于或等于0"));
          return;
        }
        callback();
      },
      trigger: "blur",
    },
  ],
};

watch(
  () => visible.value,
  (isOpen) => {
    if (!isOpen) return;
    if (props.mode === "edit") {
      fillFormData(props.editData || {});
      return;
    }
    resetFormData();
  }
);

function handleSave() {
  if (saving.value || submitting.value) return;
  submitting.value = true;
  formRef.value?.validate?.((valid) => {
    if (!valid) {
      submitting.value = false;
      return;
    }
    saving.value = true;
    const payload = {
      id: props.mode === "edit" ? (form.id ?? props.editData?.id) : undefined,
      archiveName: (form.archiveName || "").trim(),
      archiveNum: Number(form.archiveCount || 0),
      offlineBorrowNum: Number(form.offlineBorrowNum || 0),
    };
    const api = props.mode === "edit" ? editLawsuitArchive : addLawsuitArchive;
    api(payload)
      .then(() => {
        emit("saved", {
          mode: props.mode,
          data: {
            ...form,
            id: payload.id ?? form.id,
            archiveNum: payload.archiveNum,
          },
        });
        ElMessage.success("保存成功");
        visible.value = false;
      })
      .finally(() => {
        saving.value = false;
        submitting.value = false;
      });
  });
}
</script>

<style scoped>
.drawer-body {
  max-height: calc(100vh - 160px);
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 8px;
}

.form-col :deep(.el-form-item) {
  margin-bottom: 22px; /* 原来 16px，加大给错误提示留空间 */
}

/* 防止错误提示文字被 overflow 裁掉 */
.form-col :deep(.el-form-item__error) {
  padding-top: 2px;
  white-space: nowrap;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>