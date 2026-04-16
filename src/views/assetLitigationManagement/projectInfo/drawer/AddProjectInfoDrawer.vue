<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    size="760px"
    append-to-body
    destroy-on-close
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
          <el-form-item label="项目名称" prop="projectName" required>
            <el-input v-model="form.projectName" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label="原债权方全称" prop="creditorFullName">
            <el-input v-model="form.creditorFullName" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label="原债权方简称" prop="creditorShortName">
            <el-input v-model="form.creditorShortName" placeholder="请输入" clearable />
          </el-form-item>
        </div>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">
          {{ submitText }}
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="AddProjectDrawer">
import { computed, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";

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
const emptyForm = {
  projectName: "",
  creditorFullName: "",
  creditorShortName: "",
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
  projectName: [{ required: true, message: "请输入项目名称", trigger: ["blur", "change"] }],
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
  formRef.value?.validate?.((valid) => {
    if (!valid) return;
    saving.value = true;
    try {
      console.log("[ProjectInfo] submit =>", { mode: props.mode, data: { ...form } });
      emit("saved", { mode: props.mode, data: { ...form } });
      ElMessage.success("保存成功（演示）");
      visible.value = false;
    } finally {
      saving.value = false;
    }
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