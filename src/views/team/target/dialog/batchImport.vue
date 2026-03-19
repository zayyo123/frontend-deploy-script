<template>
  <el-dialog title="批量导入" v-model="open" width="600px" :before-close="cancel" :close-on-click-modal="false">
    <div class="import-container">
      <!-- 下载模板 -->
      <div class="download-template">
        <el-link type="primary" @click="downloadTemplate" :underline="false">
          <el-icon class="mr5">
            <Download />
          </el-icon>
          下载批量导入模板
        </el-link>
      </div>

      <!-- 上传区域 -->
      <div class="upload-area">
        <div class="upload-label">上传文件</div>
        <el-upload ref="uploadRef" drag multiple :limit="10" accept=".xlsx" :headers="upload.headers"
          :action="upload.url" :before-upload="handleFileUploadBefore" :before-remove="handleBeforeRemove"
          :on-remove="handleFileRemoved" :on-success="handleFileSuccess" :on-error="handleFileError"
          :on-change="handleEditChange" :auto-upload="true" :file-list="fileList" class="upload-box">
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">
            将文件拖到此处，或<em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              <p>注意：1.单个文件大小不超过10M</p>
              <p style="text-indent: 3em;">2.上传文件仅支持.xlsx格式</p>
              <p style="text-indent: 3em;">3.单次支持上传文件数&lt;10个</p>
            </div>
          </template>
        </el-upload>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" :loading="confirmLoading" @click="handleConfirm" :disabled="fileList.length === 0">
          确定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { getToken } from "@/utils/auth";
import { importTargets } from "@/api/team/team";

const { proxy } = getCurrentInstance();
const emit = defineEmits(["success"]);

const open = ref(false);
const confirmLoading = ref(false);
const fileList = ref([]);
const uploadedFiles = ref([]);
const isUploading = ref(false);

const upload = reactive({
  headers: { Authorization: getToken() },
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});

// 打开弹窗
function openDialog() {
  open.value = true;
  fileList.value = [];
  uploadedFiles.value = [];
}

// 下载模板
function downloadTemplate() {
  proxy.download("/caseManage/team/target/downloadTemplate", {}, "批量导入模板.xlsx");
}

// 文件上传前验证
function handleFileUploadBefore(file) {
  const isValidType = file.name.endsWith(".xlsx");
  if (!isValidType) {
    proxy.$modal.msgWarning("上传文件只能是 .xlsx 格式!");
    return false;
  }

  const isLt10M = file.size / 1024 / 1024 < 10;
  if (!isLt10M) {
    proxy.$modal.msgWarning("上传文件大小不能超过 10MB!");
    return false;
  }

  return true;
}

// 文件移除
function handleBeforeRemove() {
  return true;
}

function handleFileRemoved(file, files) {
  // 同步移除已上传结果（避免点击叉号后 uploadedFiles 不减少）
  const idx = uploadedFiles.value.findIndex((f) => {
    if (f.uid != null && file?.uid != null) return f.uid === file.uid;
    return f.name === file.name;
  });
  if (idx !== -1) {
    uploadedFiles.value.splice(idx, 1);
  }

  // 同步当前选择列表
  if (Array.isArray(files)) {
    fileList.value = files;
  }

  // 删除后如果没有文件了，复位状态，避免确认按钮卡 loading
  if (fileList.value.length === 0) {
    confirmLoading.value = false;
    isUploading.value = false;
  }
}

// 文件列表变化
function handleEditChange(file, files) {
  fileList.value = files;
  if (file?.status === "ready" || file?.status === "uploading") {
    isUploading.value = true;
  }
}

// 文件上传成功
function handleFileSuccess(response, file, files) {
  const { code, data, msg } = response;
  if (code === 200) {
    uploadedFiles.value.push({
      uid: file?.uid,
      name: file.name,
      url: data.url,
      status: "success",
    });
  } else {
    uploadedFiles.value.push({
      uid: file?.uid,
      name: file.name,
      status: "error",
      msg: msg
    });
  }

  // 检查是否所有文件都上传完成
  if (uploadedFiles.value.length === fileList.value.length) {
    isUploading.value = false;
    // 如果是在确认导入流程中，且没有错误，则自动执行导入
    if (confirmLoading.value && !hasError.value) {
      performImport();
    } else if (confirmLoading.value && hasError.value) {
      confirmLoading.value = false;
      proxy.$modal.msgError("部分文件上传失败，请检查后重试！");
    } else if (!hasError.value) {
      proxy.$modal.msgSuccess("文件上传成功！");
    } else {
      proxy.$modal.msgError("部分文件上传失败！");
    }
  }
}

// 文件上传失败
function handleFileError(error, file, files) {
  uploadedFiles.value.push({
    uid: file?.uid,
    name: file.name,
    status: "error",
  });

  // 检查是否所有文件都上传完成
  if (uploadedFiles.value.length === fileList.value.length) {
    isUploading.value = false;
    confirmLoading.value = false;
    proxy.$modal.msgError("文件上传失败，请重试！");
  }
}

// 移除已上传文件
function removeFile(index) {
  uploadedFiles.value.splice(index, 1);
  fileList.value.splice(index, 1);
}

// 执行导入
function performImport() {
  const successFiles = uploadedFiles.value.filter(f => f.status === "success");
  if (successFiles.length === 0) {
    confirmLoading.value = false;
    proxy.$modal.msgWarning("没有成功上传的文件！");
    return;
  }
  const fileUrls = successFiles.map(f => {
    return {
      originalFilename: f.name,
      name: f.name,
      url: f.url,
    }
  });

  importTargets(fileUrls)
    .then((res) => {
      proxy.$modal.msgSuccess("批量导入操作已提交，请稍后在导入日志中查看导入结果！");
      cancel();
      emit("success");
    })
    .catch(() => {
      confirmLoading.value = false;
    });
}

// 确认按钮
function handleConfirm() {
  if (fileList.value.length === 0) {
    proxy.$modal.msgWarning("请选择要上传的文件！");
    return;
  }

  // 还在上传中：等待上传回调里自动触发导入
  if (uploadedFiles.value.length < fileList.value.length) {
    confirmLoading.value = true;
    isUploading.value = true;
    return;
  }

  // 上传已完成：无错误则直接导入
  if (!hasError.value) {
    confirmLoading.value = true;
    performImport();
    return;
  }

  proxy.$modal.msgError("部分文件上传失败，请检查后重试！");
}

// 取消
function cancel() {
  open.value = false;
  confirmLoading.value = false;
  isUploading.value = false;
  fileList.value = [];
  uploadedFiles.value = [];
  proxy.$refs["uploadRef"]?.clearFiles();
}

// 是否有错误文件
const hasError = computed(() => {
  return uploadedFiles.value.some(f => f.status === "error");
});

defineExpose({
  openDialog,
});
</script>

<style lang="scss" scoped>
.import-container {
  min-height: 400px;
}

.download-template {
  margin-bottom: 20px;

  .el-link {
    font-size: 14px;
  }
}

.upload-area {
  margin-bottom: 20px;

  .upload-label {
    font-size: 14px;
    color: #606266;
    margin-bottom: 10px;

    &::before {
      content: "* ";
      color: #f56c6c;
    }
  }

  :deep(.el-upload) {
    width: 100%;

    .el-upload-dragger {
      width: 100%;
      height: 180px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      border: 1px dashed #d9d9d9;

      .el-icon--upload {
        font-size: 67px;
        color: #c0c4cc;
        margin: 0;
      }

      .el-upload__text {
        color: #606266;
        font-size: 14px;
        text-align: center;
        margin-top: 10px;

        em {
          color: #409eff;
          font-style: normal;
        }
      }
    }
  }

  :deep(.el-upload__tip) {
    margin-top: 10px;
    color: #999;
    font-size: 12px;
    line-height: 1.8;

    p {
      margin: 0;
    }
  }
}

.file-list {
  margin-top: 20px;
  padding: 10px 0;

  .file-item {
    display: flex;
    align-items: center;
    padding: 12px;
    background: #f5f7fa;
    border-radius: 4px;
    margin-bottom: 10px;

    &:last-child {
      margin-bottom: 0;
    }

    .file-icon {
      font-size: 20px;
      color: #909399;
      margin-right: 8px;
    }

    .file-name {
      flex: 1;
      font-size: 14px;
      color: #606266;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .status-icon {
      font-size: 18px;
      margin-left: 10px;

      &.success {
        color: #67c23a;
      }

      &.error {
        color: #f56c6c;
      }
    }

    .delete-icon {
      font-size: 16px;
      color: #909399;
      margin-left: 10px;
      cursor: pointer;

      &:hover {
        color: #f56c6c;
      }
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
