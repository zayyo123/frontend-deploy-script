<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    size="760px"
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
        :show-message="true"
        :scroll-to-error="true"
      >
        <div class="project-form">
          <el-form-item label="项目名称" prop="itemName" required>
            <el-input v-model="form.itemName" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label="原债权方全称" prop="originalCreditorName">
            <el-input v-model="form.originalCreditorName" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label="原债权方简称" prop="originalCreditorAbbreviation">
            <el-input v-model="form.originalCreditorAbbreviation" placeholder="请输入" clearable />
          </el-form-item>
        </div>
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

<script setup name="AddProjectDrawer">
import { computed, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { addProjectInfo, editProjectInfo } from "@/api/assets/casemanage/projectInfo";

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
  itemName: "",
  originalCreditorName: "",
  originalCreditorAbbreviation: "",
};

const drawerTitle = computed(() => (props.mode === "edit" ? "编辑项目信息" : "新增项目信息"));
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
  });
  formRef.value?.clearValidate?.();
}

const rules = {
  itemName: [{ required: true, message: "请输入项目名称", trigger: ["blur", "change"] }],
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
      id: props.mode === "edit" ? props.editData?.id : undefined,
      itemName: (form.itemName || "").trim(),
      originalCreditorName: (form.originalCreditorName || "").trim(),
      originalCreditorAbbreviation: (form.originalCreditorAbbreviation || "").trim(),
    };
    const api = props.mode === "edit" ? editProjectInfo : addProjectInfo;
    api(payload)
      .then(() => {
        emit("saved", { mode: props.mode, data: { ...form } });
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

.project-form {
  padding: 12px 0;
}

.project-form :deep(.el-form-item) {
  margin-bottom: 22px;
}

/* 防止错误提示文字被 overflow 裁掉 */
.project-form :deep(.el-form-item__error) {
  padding-top: 2px;
  white-space: nowrap;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
