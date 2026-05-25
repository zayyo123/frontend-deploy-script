<template>
  <div class="upload-content">
    <el-upload
      ref="uploadRef"
      v-model:file-list="uploadFileList"
      drag
      :limit="maxFiles"
      :accept="accept"
      :headers="upload.headers"
      :action="upload.url"
      :show-file-list="false"
      :auto-upload="true"
      :before-upload="beforeUpload"
      :on-change="handleFileChange"
      :on-progress="handleUploadProgress"
      :on-success="handleFileSuccess"
      :on-error="handleFileError"
      :on-exceed="handleExceed"
      :disabled="disabled"
    >
      <el-icon class="el-icon--upload"><upload-filled /></el-icon>
      <div class="el-upload__text">{{ uploadText }}</div>
    </el-upload>

    <div v-for="(item, index) in uploadFileList" :key="item.uid || index" class="uploaded-item">
      <div class="uploaded-file-box">
        <el-icon class="file-icon"><Paperclip /></el-icon>
        <span class="uploaded-file-name">{{ item.name }}</span>
        <el-button type="info" link class="remove-btn" :disabled="disabled" @click="removeUploadedFile(item, index)">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
      <div v-if="uploading && item.uid === activeUploadUid && uploadProgress > 0 && uploadProgress < 100"
        class="uploaded-progress-box">
        <el-progress :percentage="uploadProgress" :show-text="false" :stroke-width="3" />
      </div>
    </div>

    <div class="upload-tip-box">
      <div class="el-upload__tip">
        <span>{{ resolvedAcceptTipText }}</span>
      </div>
      <div v-if="warningTipText" class="text-danger tip-warn">
        {{ warningTipText }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { getToken } from "@/utils/auth";

const props = defineProps({
  modelValue: {
    type: [Object, Array],
    default: () => ({}),
  },
  accept: {
    type: String,
    default: ".xls,.xlsx",
  },
  maxFiles: {
    type: Number,
    default: 1,
  },
  uploadText: {
    type: String,
    default: "点击或将文件拖拽到这里上传",
  },
  acceptTipText: {
    type: String,
    default: "支持扩展名：.xls/.xlsx",
  },
  warningTipText: {
    type: String,
    default: "",
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  /** 单文件最大字节数，0 表示不限制 */
  maxFileBytes: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(["update:modelValue", "upload-status-change", "upload-success"]);
const { proxy } = getCurrentInstance();

const uploadRef = ref(null);
const uploadFileList = ref([]);
const uploadedData = ref([]);
const uploading = ref(false);
const uploadProgress = ref(0);
const uploadError = ref("");
const activeUploadUid = ref("");

const upload = reactive({
  headers: { Authorization: "Bearer " + getToken() },
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});
const resolvedAcceptTipText = computed(() => props.acceptTipText || `支持扩展名：${props.accept}`);

function emitStatus() {
  emit("upload-status-change", {
    uploading: uploading.value,
    uploadProgress: uploadProgress.value,
    uploadError: uploadError.value,
  });
}

function normalizeExtList() {
  return (props.accept || "")
    .split(",")
    .map((s) => s.trim().replace(".", "").toLowerCase())
    .filter(Boolean);
}

function getExt(name = "") {
  const i = name.lastIndexOf(".");
  if (i < 0) return "";
  return name.slice(i + 1).toLowerCase();
}

function emitModelValue() {
  if (props.maxFiles <= 1) {
    const first = uploadedData.value[0];
    emit("update:modelValue", first ? { fileUrl: first.fileUrl, originalFilename: first.originalFilename } : { fileUrl: undefined, originalFilename: undefined });
  } else {
    emit(
      "update:modelValue",
      uploadedData.value.map((i) => ({ fileUrl: i.fileUrl, originalFilename: i.originalFilename }))
    );
  }
}

function beforeUpload(file) {
  const ext = getExt(file.name);
  const extList = normalizeExtList();
  if (extList.length && !extList.includes(ext)) {
    proxy.$modal.msgWarning(`请上传${props.accept}格式文件！`);
    return false;
  }

  if (props.maxFiles <= 1 && uploadedData.value.length >= 1) {
    proxy.$modal.msgWarning("已上传文件，请先删除当前文件再上传新文件");
    return false;
  }

  if (props.maxFiles > 1 && uploadedData.value.length >= props.maxFiles) {
    proxy.$modal.msgWarning(`最多上传${props.maxFiles}个文件！`);
    return false;
  }

  if (props.maxFileBytes > 0 && file.size > props.maxFileBytes) {
    const maxMb = Math.round(props.maxFileBytes / 1024 / 1024);
    proxy.$modal.msgWarning(`上传的单个文件不能超过${maxMb}M`);
    return false;
  }
  return true;
}

function handleExceed() {
  if (props.maxFiles <= 1) {
    proxy.$modal.msgWarning("已上传文件，请先删除当前文件再上传新文件！");
  } else {
    proxy.$modal.msgWarning(`最多上传${props.maxFiles}个文件！`);
  }
}

function handleFileChange(file, fileList) {
  uploadError.value = "";
  uploadFileList.value = [...fileList];
  activeUploadUid.value = file?.uid || "";
  uploading.value = true;
  uploadProgress.value = 0;
  emitStatus();
}

function handleUploadProgress(evt) {
  uploading.value = true;
  const percent = Number(evt?.percent || 0);
  uploadProgress.value = Math.max(0, Math.min(99, Math.round(percent)));
  emitStatus();
}

function handleFileSuccess(response, file) {
  if (file?.uid && activeUploadUid.value && file.uid !== activeUploadUid.value) return;

  uploading.value = false;
  uploadProgress.value = 100;
  const { code, data } = response || {};
  if (code !== 200 || !data?.url) {
    uploadError.value = "upload_failed";
    uploadFileList.value = uploadFileList.value.filter((f) => f.uid !== file.uid);
    uploadedData.value = uploadedData.value.filter((f) => f.uid !== file.uid);
    proxy.$modal.msgWarning(`文件：${file?.name || ""}，上传失败！`);
    emitStatus();
    emitModelValue();
    return;
  }

  const record = { uid: file.uid, fileUrl: data.url, originalFilename: file.name };
  if (props.maxFiles <= 1) {
    uploadedData.value = [record];
    uploadFileList.value = [file];
  } else {
    const idx = uploadedData.value.findIndex((i) => i.uid === file.uid);
    if (idx >= 0) uploadedData.value[idx] = record;
    else uploadedData.value.push(record);
    if (uploadedData.value.length > props.maxFiles) {
      uploadedData.value = uploadedData.value.slice(-props.maxFiles);
    }
  }

  uploadError.value = "";
  emitModelValue();
  emitStatus();
  proxy.$modal.msgSuccess("文件上传成功");
  emit("upload-success", record);
}

function handleFileError(_err, file) {
  if (file?.uid && activeUploadUid.value && file.uid !== activeUploadUid.value) return;
  uploading.value = false;
  uploadProgress.value = 0;
  uploadError.value = "upload_failed";
  uploadFileList.value = uploadFileList.value.filter((f) => f.uid !== file.uid);
  uploadedData.value = uploadedData.value.filter((f) => f.uid !== file.uid);
  emitModelValue();
  emitStatus();
  proxy.$modal.msgWarning(`文件：${file?.name || ""}，上传失败！`);
}

function removeUploadedFile(item, index) {
  uploadFileList.value.splice(index, 1);
  uploadedData.value = uploadedData.value.filter((f) => f.uid !== item.uid);
  if (!uploadFileList.value.length) {
    uploading.value = false;
    uploadProgress.value = 0;
    uploadError.value = "";
    activeUploadUid.value = "";
  }
  emitModelValue();
  emitStatus();
}

watch(
  () => props.modelValue,
  (val) => {
    if (props.maxFiles <= 1) {
      if (!val || !val.fileUrl) {
        uploadFileList.value = [];
        uploadedData.value = [];
        uploading.value = false;
        uploadProgress.value = 0;
        uploadError.value = "";
        activeUploadUid.value = "";
        emitStatus();
      }
    }
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
.upload-content {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.uploaded-item {
  margin-top: 10px;
}

.uploaded-file-box {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #909399;
}

.file-icon {
  color: #909399;
  font-size: 16px;
}

.uploaded-file-name {
  color: #909399;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.remove-btn {
  color: #c0c4cc;
  padding: 0;
}

.remove-btn:hover {
  color: #909399;
}

.uploaded-progress-box {
  margin-top: 4px;
}

:deep(.uploaded-progress-box .el-progress-bar__outer) {
  background-color: #ebeef5;
}

:deep(.uploaded-progress-box .el-progress-bar__inner) {
  background-color: #409eff;
}

.upload-tip-box {
  margin-top: 6px;
}

.tip-warn {
  margin-top: 8px;
  font-size: 12px;
}
</style>

