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
        v-if="isDownload(currentFile)"
      >
        《{{ currentFileName }}》文件预览不了，请<el-button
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
      <iframe
        v-else
        class="iframe"
        :src="previewUrl"
        :key="previewKey"
      />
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
const objectPreviewUrl = ref("");
const previewKey = ref(0);
const previewError = ref(false);
const currentFile = computed(() => fileList.value[fileIndex.value]);
const currentFileName = computed(() => getFileName(currentFile.value));

// 浏览器可直接预览的文件类型。
const previewExtList = ["pdf", "jpg", "jpeg", "png", "gif", "webp", "svg", "bmp"];
// Office 等文件浏览器无法稳定内嵌预览，统一提示下载。
const downloadExtList = ["xls", "xlsx", "docx", "doc", "ppt", "pptx"];
let previewSeq = 0;
let previewRequest = null;

// 后端文件流可能返回 application/octet-stream，需要根据文件名后缀补齐真实 MIME。
const mimeMap = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  bmp: "image/bmp",
};

function openDialog(data) {
  // 每次打开弹窗都重置状态，避免上一个案件的预览地址或错误状态残留。
  loading.value = true;
  fileList.value = [];
  fileIndex.value = 0;
  clearPreviewUrl();
  previewError.value = false;
  selectStagingRecord({ id: data.id })
    .then((res) => {
      const list = Array.isArray(res.data) ? res.data.map(normalizeFileInfo) : [];
      if (!list.length) {
        proxy.$modal.msgWarning("用户没有上传凭证！");
        return false;
      }
      fileList.value = list;
      open.value = true;
      // 打开时默认加载第一份凭证。
      loadPreview(fileList.value[0]);
    })
    .catch(() => {
      proxy.$modal.msgError("查询用户凭证失败");
    })
    .finally(() => {
      if (!previewRequest) {
        loading.value = false;
      }
    });
}

// 加载文件预览
function loadPreview(fileInfo) {
  // 切换凭证或重试时终止旧请求，防止慢请求覆盖当前文件的预览结果。
  abortPreviewRequest();
  clearPreviewUrl();
  const file = normalizeFileInfo(fileInfo);
  const fileUrl = file.fileUrl;
  const ext = getFileExt(file);
  const inferredMime = getMimeTypeByExt(ext);

  if (!fileUrl) {
    previewError.value = true;
    return;
  }

  if (isDownload(file)) {
    // 非图片/PDF 类型不创建 iframe，模板会展示下载提示。
    previewUrl.value = "";
    previewError.value = false;
    return;
  }

  // 通过 blob 加载，避免后端 Content-Disposition=attachment 或 URL 无后缀导致 iframe 不能预览。
  previewUrl.value = "";
  previewError.value = false;
  loading.value = true;
  const seq = ++previewSeq;

  const xhr = new XMLHttpRequest();
  previewRequest = xhr;
  xhr.open("GET", fileUrl, true);
  xhr.responseType = "blob";
  xhr.onload = () => {
    if (seq !== previewSeq) return;
    loading.value = false;
    previewRequest = null;
    if (xhr.status === 200) {
      const blob = xhr.response;
      const responseMime = normalizeMime(blob.type || xhr.getResponseHeader("content-type"));
      const previewMime = isPreviewMime(responseMime) ? responseMime : inferredMime;
      const canPreview = isPreviewMime(responseMime) || isPreviewFile(file);
      setCurrentFileBlob(blob);

      // 根据类型判断：能预览就预览，不能就提示下载
      if (canPreview && previewMime) {
        // 服务端返回 octet-stream 时，用文件后缀推断出的 MIME 重新包装 blob，保证浏览器按图片/PDF 渲染。
        const previewBlob = blob.type === previewMime ? blob : new Blob([blob], { type: previewMime });
        const url = URL.createObjectURL(previewBlob);
        objectPreviewUrl.value = url;
        previewUrl.value = url;
        previewError.value = false;
        previewKey.value++;
      } else {
        // 非预览类型，提示下载
        previewError.value = true;
      }
    } else {
      previewError.value = true;
    }
  };
  xhr.onerror = () => {
    if (seq !== previewSeq) return;
    loading.value = false;
    previewRequest = null;
    if (isPreviewFile(file)) {
      // XHR 可能受 CORS 限制；URL 本身有可预览后缀时，回退到 iframe 直连。
      previewUrl.value = fileUrl;
      previewError.value = false;
      previewKey.value++;
      return;
    }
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
  abortPreviewRequest();
  clearPreviewUrl();
  if (fileIndex.value < fileList.value.length - 1) {
    fileIndex.value++;
    loadPreview(currentFile.value);
  }
}

// 上一个
function handlePre() {
  abortPreviewRequest();
  clearPreviewUrl();
  if (fileIndex.value > 0) {
    fileIndex.value--;
    loadPreview(currentFile.value);
  }
}

function handleDownload(fileInfo) {
  // 下载文件名优先使用接口返回的原始文件名，避免短链下载后丢失后缀。
  const file = normalizeFileInfo(fileInfo);
  exportFile(file.fileUrl, getFileName(file), fileInfo?._blob);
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

  const fallbackOpen = () => {
    // blob 下载失败时回退到直接打开，并带上 attname 让后端尽量按原文件名下载。
    const fallbackUrl = appendQuery(data, "attname", fileName);
    window.open(fallbackUrl, "_blank");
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
    } else {
      fallbackOpen();
    }
  };
  xhr.onerror = fallbackOpen;
  xhr.send();
}

function cancel() {
  open.value = false;
  fileList.value = [];
  fileIndex.value = 0;
  abortPreviewRequest();
  clearPreviewUrl();
  previewError.value = false;
}

function normalizeFileInfo(fileInfo) {
  // 接口历史返回字段不完全统一，这里统一清洗成后续逻辑可直接使用的结构。
  return {
    ...(fileInfo || {}),
    fileUrl: normalizeText(fileInfo?.fileUrl),
    firstName: normalizeText(fileInfo?.firstName),
    modifyName: normalizeText(fileInfo?.modifyName),
    fileName: normalizeText(fileInfo?.fileName),
    name: normalizeText(fileInfo?.name),
  };
}

function normalizeText(value) {
  // 兼容后端偶发返回带引号、反引号或空白的 URL/文件名。
  if (value === null || value === undefined) return "";
  return String(value)
    .trim()
    .replace(/^`+|`+$/g, "")
    .replace(/^"+|"+$/g, "")
    .replace(/^'+|'+$/g, "");
}

function getFileName(fileInfo) {
  // firstName 是当前凭证接口常用字段，其它字段用于兼容历史或后续接口结构。
  const file = fileInfo || {};
  const name = file.firstName || file.modifyName || file.fileName || file.name;
  if (name) return name;
  return getFileNameFromUrl(file.fileUrl) || "文件";
}

function getFileNameFromUrl(fileUrl) {
  const url = normalizeText(fileUrl);
  if (!url) return "";
  try {
    const u = new URL(url, window.location.href);
    const segment = u.pathname.split("/").pop();
    return segment ? decodeURIComponent(segment) : "";
  } catch {
    const path = url.split(/[?#]/)[0];
    const segment = path.split("/").pop();
    return segment ? decodeURIComponent(segment) : "";
  }
}

function getFileExt(fileInfo) {
  // URL 可能是无后缀短链，所以必须优先从文件名字段识别类型。
  const file = fileInfo || {};
  const candidates = [
    file.firstName,
    file.modifyName,
    file.fileName,
    file.name,
    file.fileUrl,
  ];
  for (const item of candidates) {
    const ext = getExtFromText(item);
    if (ext) return ext;
  }
  return "";
}

function getExtFromText(value) {
  // 去掉 query/hash 后再取后缀，兼容 xxx.png?token=... 这种地址。
  const text = normalizeText(value).split(/[?#]/)[0];
  if (!text) return "";
  const match = text.match(/\.([0-9a-z]+)$/i);
  return match ? match[1].toLowerCase() : "";
}

// 是否强制下载（不预览）
function isDownload(fileInfo) {
  const ext = getFileExt(typeof fileInfo === "string" ? { fileUrl: fileInfo } : fileInfo);
  return downloadExtList.includes(ext);
}

function isPreviewFile(fileInfo) {
  const ext = getFileExt(fileInfo);
  return previewExtList.includes(ext);
}

function getMimeTypeByExt(ext) {
  return mimeMap[ext] || "";
}

function normalizeMime(mime) {
  return String(mime || "").split(";")[0].trim().toLowerCase();
}

function isPreviewMime(mime) {
  const value = normalizeMime(mime);
  return value === "application/pdf" || value.startsWith("image/");
}

function setCurrentFileBlob(blob) {
  // 预览时已经拿到的 blob 缓存下来，用户点击下载时无需再次请求。
  if (currentFile.value) {
    currentFile.value._blob = blob;
  }
}

function clearPreviewUrl() {
  // 只释放本组件创建的 blob URL，避免误释放后端直连 URL。
  if (objectPreviewUrl.value) {
    URL.revokeObjectURL(objectPreviewUrl.value);
    objectPreviewUrl.value = "";
  }
  previewUrl.value = "";
}

function abortPreviewRequest() {
  // previewSeq 用于忽略已过期的异步回调，防止快速切换文件时展示错乱。
  previewSeq++;
  if (previewRequest) {
    previewRequest.abort();
    previewRequest = null;
  }
}

function appendQuery(url, key, value) {
  if (!value) return url;
  const joiner = url.includes("?") ? "&" : "?";
  return `${url}${joiner}${key}=${encodeURIComponent(value)}`;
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
