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

// 通过 v-model 与父组件联动抽屉开关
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
  // 复用系统 token 走统一文件上传接口
  headers: { Authorization: "Bearer " + getToken() },
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});

const emptyForm = {
  // 模板主键ID（编辑时必有）
  id: undefined,
  // 诉讼配置表关联ID（后端要求必传）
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

// 重置抽屉内的表单与上传状态
function resetFormData() {
  // 关闭/销毁前清空上传组件内部状态，避免残留上次文件
  uploadRef.value?.clearFiles?.();
  fileList.value = [];
  Object.assign(form, { ...emptyForm });
  saving.value = false;
  submitting.value = false;
  nextTick(() => formRef.value?.clearValidate?.());
}

// 将父组件传入的行数据映射并回填到编辑表单
function fillFormData(data = {}) {
  uploadRef.value?.clearFiles?.();
  fileList.value = [];
  // 兼容列表页不同命名，统一映射成抽屉内部字段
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

// 统一处理只读文本展示，空值显示为 "-"
function showText(value) {
  // 只读展示字段统一处理空值
  return value ? String(value) : "-";
}

const rules = {
  // 新模板为必传，避免只改“是否同步”时漏传文件路径
  fileUrl: [{ required: true, message: "请上传新模板", trigger: ["change", "blur"] }],
};

// 监听抽屉打开事件，打开时执行一次数据回填
watch(
  () => visible.value,
  (isOpen) => {
    if (!isOpen) return;
    // 每次打开抽屉都用最新行数据回填，避免复用上次编辑态
    fillFormData(props.editData || {});
  }
);

// 校验并提交编辑数据到后端
function handleSave() {
  if (saving.value || submitting.value) return;
  submitting.value = true;
  formRef.value?.validate?.((valid) => {
    if (!valid) {
      submitting.value = false;
      return;
    }
    saving.value = true;
    // 编辑接口要求必传 productId，直接使用当前表单值
    const normalizedProductId = form.productId ;
    const payload = {
      id: form.id ?? props.editData?.id,
      productId: normalizedProductId,
      templateName: form.templateName || "",
      templatePath: form.fileUrl || "",
      synchronous: !!form.enabled,
    };
    editLawsuitTemplate(payload)
      .then(() => {
        // 回传给父组件，便于列表页局部更新当前行
        emit("saved", {
          data: {
            ...form,
            productId: normalizedProductId,
            synchronous: payload.synchronous,
            templatePath: payload.templatePath,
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

// 下载当前已生效的模板文件
function handleDownloadCurrentTemplate() {
  const url = form.currentTemplateUrl;
  if (!url) {
    ElMessage.warning("未获取到现模板下载地址");
    return;
  }
  // 当前模板一般为 OSS/MinIO 链接，直接新开页下载
  window.open(url, "_blank");
}

// 上传前校验文件类型
function beforeUpload(file) {
  // 业务限制：仅允许上传 docx 模板
  const isDocx = String(file?.name || "").toLowerCase().endsWith(".docx");
  if (!isDocx) {
    ElMessage.warning("仅支持上传 .docx 文件");
    return false;
  }
  return true;
}

// 上传列表变更时维护文件状态，并限制最多一个文件
function handleFileEditChange(file, uploadFiles) {
  fileList.value = uploadFiles || [];
  if (uploadFiles?.length > 1) {
    // 双重限制：组件 limit=1 + 这里手动兜底，避免异常交互出现多文件
    ElMessage.warning("只能上传一个文件");
    uploadFiles.pop();
    fileList.value = uploadFiles;
    return false;
  }
}

// 移除上传文件后同步清空表单字段
function handleRemove(file, uploadFiles) {
  fileList.value = uploadFiles || [];
  form.fileUrl = "";
  form.fileName = "";
  // 删除文件后立即触发校验，提示“请上传新模板”
  nextTick(() => formRef.value?.validateField?.("fileUrl"));
}

// 上传成功回调：解析返回地址并写回表单
function handleFileSuccess(response, file) {
  const { code, data } = response || {};
  if (code !== 200) {
    ElMessage.warning(`文件《${file.name}》上传失败`);
    file.status = "error";
    return false;
  }
  ElMessage.success("文件上传成功");
  // 兼容不同上传接口的返回结构（url / fileUrl）
  const uploadedUrl = data?.url || data?.fileUrl || "";
  file.status = "success";
  file.url = uploadedUrl;
  fileList.value = [file];
  form.fileUrl = uploadedUrl;
  form.fileName = file.name || "";
  // 上传成功后补触发一次校验，清除 fileUrl 的错误态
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
