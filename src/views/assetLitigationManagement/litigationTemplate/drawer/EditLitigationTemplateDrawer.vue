<template>
  <el-drawer
    v-model="visible"
    title="修改模板"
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
        label-width="120px"
        :show-message="true"
        :scroll-to-error="true"
      >
        <el-form-item label="资产包名称">
          <div class="readonly-text">{{ showText(form.assetPackageName) }}</div>
        </el-form-item>
        <el-form-item label="资产批次号">
          <div class="readonly-text">{{ showText(form.assetBatchNo) }}</div>
        </el-form-item>
        <el-form-item label="模板名称">
          <div class="readonly-text">{{ showText(form.templateName) }}</div>
        </el-form-item>

        <el-form-item label="现模板下载">
          <el-button
            type="primary"
            link
            class="download-link"
            @click="handleDownloadCurrentTemplate"
          >
            {{ showText(form.currentTemplateName) }}
          </el-button>
        </el-form-item>

        <el-form-item label="新模板上传" prop="fileUrl">
          <div class="upload-content">
            <el-input v-show="false" v-model="form.fileUrl" />
            <el-upload
              ref="uploadRef"
              :file-list="fileList"
              drag
              :limit="1"
              :show-file-list="true"
              accept=".docx"
              :headers="upload.headers"
              :action="upload.url"
              :before-upload="beforeUpload"
              :on-change="handleFileEditChange"
              :before-remove="handleRemove"
              :on-success="handleFileSuccess"
            >
              <el-icon class="el-icon--upload"><upload-filled /></el-icon>
              <div class="el-upload__text">
                点击或将文件拖拽到这里上传
              </div>
              <template #tip>
                <div class="el-upload__tip">支持扩展名：.docx</div>
              </template>
            </el-upload>
          </div>
        </el-form-item>

        <el-form-item label="是否同步" prop="enabled">
          <el-checkbox v-model="form.enabled">同步给机构</el-checkbox>
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button :disabled="saving || submitting" @click="visible = false">取消</el-button>
        <el-button type="primary" :loading="saving || submitting" :disabled="saving || submitting" @click="handleSave">提交</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="EditLitigationTemplateDrawer">
import { computed, reactive, ref, watch, nextTick } from "vue";
import { ElMessage } from "element-plus";
import { getToken } from "@/utils/auth";
import { editLawsuitTemplate } from "@/api/assets/casemanage/lawsuitTemplate";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  editData: { type: Object, default: () => ({}) },
});
const emit = defineEmits(["update:modelValue", "saved"]);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const formRef = ref(null);
const uploadRef = ref(null);
const saving = ref(false);
const submitting = ref(false);
const fileList = ref([]);
const upload = reactive({
  headers: { Authorization: "Bearer " + getToken() },
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});

const emptyForm = {
  id: undefined,
  productId: undefined,
  assetPackageName: "",
  assetBatchNo: "",
  templateName: "",
  currentTemplateName: "",
  currentTemplateUrl: "",
  enabled: false,
  fileName: "",
  fileUrl: "",
};
const form = reactive({ ...emptyForm });

function resetFormData() {
  uploadRef.value?.clearFiles?.();
  fileList.value = [];
  Object.assign(form, { ...emptyForm });
  saving.value = false;
  submitting.value = false;
  nextTick(() => formRef.value?.clearValidate?.());
}

function fillFormData(data = {}) {
  uploadRef.value?.clearFiles?.();
  fileList.value = [];
  const assetPackageName = data?.assetPackageName || data?.packageName || "";
  const assetBatchNo = data?.assetBatchNo || data?.batchNum || "";
  const enabled = typeof data?.enabled === "boolean" ? data.enabled : !!data?.synchronous;
  const currentTemplateName = data?.currentTemplateName || data?.templateFileName || data?.templateName || "";
  const currentTemplateUrl = data?.currentTemplateUrl || data?.templateFileUrl || data?.templateUrl || "";
  const fileName = data?.fileName || data?.newTemplateFileName || "";
  const fileUrl = data?.fileUrl || data?.newTemplateFileUrl || "";

  Object.assign(form, {
    ...emptyForm,
    ...data,
    assetPackageName,
    assetBatchNo,
    enabled,
    currentTemplateName,
    currentTemplateUrl,
    fileName,
    fileUrl,
  });
  if (fileUrl) {
    fileList.value = [{ name: fileName || "已上传文件", url: fileUrl, status: "success" }];
  }
  saving.value = false;
  submitting.value = false;
  nextTick(() => formRef.value?.clearValidate?.());
}

function showText(value) {
  return value ? String(value) : "-";
}

const rules = {
  fileUrl: [{ required: true, message: "请上传新模板", trigger: ["change", "blur"] }],
};

watch(
  () => visible.value,
  (isOpen) => {
    if (!isOpen) return;
    fillFormData(props.editData || {});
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
      id: form.id ?? props.editData?.id,
      productId: form.productId ?? props.editData?.productId ?? props.editData?.lawsuitConfigId,
      templateName: form.templateName || "",
      templatePath: form.fileUrl || "",
      synchronous: !!form.enabled,
    };
    editLawsuitTemplate(payload)
      .then(() => {
        emit("saved", { data: { ...form, synchronous: payload.synchronous, templatePath: payload.templatePath } });
        ElMessage.success("保存成功");
        visible.value = false;
      })
      .finally(() => {
        saving.value = false;
        submitting.value = false;
      });
  });
}

function handleDownloadCurrentTemplate() {
  const url = form.currentTemplateUrl;
  if (!url) {
    ElMessage.warning("未获取到现模板下载地址");
    return;
  }
  window.open(url, "_blank");
}

function beforeUpload(file) {
  const isDocx = String(file?.name || "").toLowerCase().endsWith(".docx");
  if (!isDocx) {
    ElMessage.warning("仅支持上传 .docx 文件");
    return false;
  }
  return true;
}

function handleFileEditChange(file, uploadFiles) {
  fileList.value = uploadFiles || [];
  if (uploadFiles?.length > 1) {
    ElMessage.warning("只能上传一个文件");
    uploadFiles.pop();
    fileList.value = uploadFiles;
    return false;
  }
}

function handleRemove(file, uploadFiles) {
  fileList.value = uploadFiles || [];
  form.fileUrl = "";
  form.fileName = "";
  nextTick(() => formRef.value?.validateField?.("fileUrl"));
}

function handleFileSuccess(response, file) {
  const { code, data } = response || {};
  if (code !== 200) {
    ElMessage.warning(`文件《${file.name}》上传失败`);
    file.status = "error";
    return false;
  }
  ElMessage.success("文件上传成功");
  const uploadedUrl = data?.url || data?.fileUrl || "";
  file.status = "success";
  file.url = uploadedUrl;
  fileList.value = [file];
  form.fileUrl = uploadedUrl;
  form.fileName = file.name || "";
  nextTick(() => formRef.value?.validateField?.("fileUrl"));
}
</script>

<style scoped>
.drawer-body {
  max-height: calc(100vh - 160px);
  overflow-y: auto;
  padding: 0 12px;
}

.readonly-text {
  line-height: 32px;
  color: #303133;
  font-weight: 600;
}

.download-link {
  text-decoration: underline;
  font-weight: 600;
}

.upload-content :deep(.el-upload) {
  width: 520px;
}

.drawer-body :deep(.el-form-item__error) {
  padding-top: 2px;
  white-space: nowrap;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>