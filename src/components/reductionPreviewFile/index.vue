<template>
  <el-dialog
    title="预览"
    v-loading="loading"
    v-model="open"
    width="70vw"
    :before-close="cancel"
  >
    <div class="reductionPreviewFile">
      <el-button
        type="text"
        style="font-size: 32px"
        icon="ArrowLeftBold"
        :disabled="fileIndex == 0"
        @click="handlePre"
      />
      <div
        class="iframe iframe-content"
        v-if="isDownload(currentFile?.fileUrl)"
      >
        《{{ currentFile?.firstName }}》文件预览不了，请<el-button
          type="text"
          @click="handleDownload(currentFile)"
          >点击下载</el-button
        >文件
      </div>
      <div v-else-if="previewError" class="iframe iframe-content">
        预览加载失败，请<el-button type="text" @click="reloadPreview"
          >重试</el-button
        >或<el-button type="text" @click="handleDownload(currentFile)"
          >下载</el-button
        >
      </div>
      <iframe v-else class="iframe" :src="previewUrl" :key="previewKey" />
      <el-button type="text" style="font-size: 32px;" icon="ArrowRightBold" :disabled="fileIndex == fileList.length - 1"
        @click="handleNext" />
    </div>
  </el-dialog>
</template>

<script setup>
import { selectStagingRecord } from "@/api/assets/caseApprove/reduction";

const { proxy } = getCurrentInstance();
const fileList = ref([]);
const fileIndex = ref(0);
const loading = ref(false);
const open = ref(false);
const previewUrl = ref("");
const previewKey = ref(0);
const previewError = ref(false);
const currentFile = computed(() => fileList.value[fileIndex.value]);

function openDialog(data) {
  loading.value = true;
  selectStagingRecord({ id: data.id })
    .then((res) => {
      if (!res.data.length) {
        proxy.$modal.msgWarning("用户没有上传凭证！");
        return false;
      }
      fileList.value = res.data;
      fileIndex.value = 0;
      open.value = true;
      // 打开时加载第一个文件预览
      loadPreview(fileList.value[0]);
    })
    .finally(() => {
      loading.value = false;
    });
}

// 加载文件预览
function loadPreview(fileInfo) {
  if (!fileInfo?.fileUrl) return;

  // 如果是有扩展名的可直接预览的类型，走 iframe 直连
  if (isInlinePreview(fileInfo.fileUrl)) {
    previewUrl.value = fileInfo.fileUrl;
    previewError.value = false;
    previewKey.value++;
    return;
  }

  // 无扩展名或需认证的文件：通过 blob 加载
  previewUrl.value = "";
  previewError.value = false;

  const xhr = new XMLHttpRequest();
  xhr.open("GET", fileInfo.fileUrl, true);
  xhr.responseType = "blob";
  xhr.onload = () => {
    if (xhr.status === 200) {
      const blob = xhr.response;
      const contentType = blob.type; // 从响应头获取真实 MIME 类型
      console.log("文件类型:", contentType);

      // 根据类型判断：能预览就预览，不能就提示下载
      if (
        contentType === "application/pdf" ||
        contentType.startsWith("image/")
      ) {
        previewUrl.value = URL.createObjectURL(blob);
        previewError.value = false;
        previewKey.value++;
      } else {
        // 非预览类型，提示下载
        previewError.value = true;
        // 缓存 blob，供下载使用
        if (currentFile.value) {
          currentFile.value._blob = blob;
        }
      }
    } else {
      previewError.value = true;
    }
  };
  xhr.onerror = () => {
    previewError.value = true;
  };
  xhr.send();
}

function reloadPreview() {
  previewError.value = false;
  loadPreview(currentFile.value);
}

// 下一个
function handleNext() {
  // 清理旧预览
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = "";
  }
  if (fileIndex.value < fileList.value.length - 1) {
    fileIndex.value++;
    loadPreview(currentFile.value);
  }
}

// 上一个
function handlePre() {
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = "";
  }
  if (fileIndex.value > 0) {
    fileIndex.value--;
    loadPreview(currentFile.value);
  }
}

function handleDownload(fileInfo) {
  exportFile(fileInfo.fileUrl, fileInfo.firstName, fileInfo._blob);
}

function exportFile(data, fileName, blob) {
  if (!data) return;

  loading.value = true;
  proxy.$modal.notify("正在下载中...");

  const callback = (blobData) => {
    const link = document.createElement("a");
    const objectUrl = window.URL.createObjectURL(blobData);
    link.style.display = "none";
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    window.URL.revokeObjectURL(objectUrl);
    proxy.$modal.msgSuccess("操作成功！");
    loading.value = false;
  };

  // 如果已有 blob（预览时缓存的），直接用
  if (blob) {
    callback(blob);
    return;
  }

  // 否则重新请求
  const xhr = new XMLHttpRequest();
  xhr.open("GET", data, true);
  xhr.responseType = "blob";
  xhr.onload = () => {
    if (xhr.status === 200) {
      callback(xhr.response);
    }
  };
  xhr.send();
}

function cancel() {
  open.value = false;
  fileList.value = [];
  fileIndex.value = 0;
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = "";
  }
}

// 是否强制下载（不预览）
function isDownload(fileUrl) {
  if (!fileUrl) return false;
  const fileTypeArr = ["xls", "xlsx", "docx", "doc"];
  const index = fileUrl.lastIndexOf(".");
  if (index === -1) return false;
  const fileType = fileUrl.slice(index + 1);
  return fileTypeArr.includes(fileType);
}

// 是否可直接用 iframe 预览（无需 blob）
function isInlinePreview(fileUrl) {
  if (!fileUrl) return false;
  const extArr = ["pdf", "jpg", "jpeg", "png", "gif", "webp", "svg"];
  const index = fileUrl.lastIndexOf(".");
  if (index === -1) return false;
  const fileType = fileUrl.slice(index + 1);
  return extArr.includes(fileType);
}

defineExpose({ openDialog });
</script>

<style lang="scss" scoped>
.iframe {
  height: 65vh;
  width: 100%;
  border: none;
}

.reductionPreviewFile {
  display: grid;
  max-height: 65vh;
  overflow: auto;
  align-items: center;
  grid-template-columns: 1fr 10fr 1fr;
}

.iframe-content {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
