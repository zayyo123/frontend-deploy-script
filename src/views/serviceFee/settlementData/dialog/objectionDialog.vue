<template>
  <el-dialog
    v-model="visible"
    title="机构异议"
    width="600px"
    :close-on-click-modal="false"
    append-to-body
  >
    <div class="objection-content" v-loading="loading">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="异议说明">
          {{ remark || '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="说明文件">
          <span
            v-if="fileName"
            class="file-link"
            @click="handlePreviewFile"
          >
            {{ fileName }}
          </span>
          <span v-else>--</span>
        </el-descriptions-item>
      </el-descriptions>
    </div>

    <template #footer>
      <el-button @click="handleClose">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, getCurrentInstance } from "vue";
import { SettlementFiles } from "@/api/serviceFee/settlementData";

const { proxy } = getCurrentInstance();

const visible = ref(false);
const loading = ref(false);
const remark = ref("");
const fileName = ref("");
const fileUrl = ref("");

// 显示弹窗
function show(orderId) {
  visible.value = true;
  loading.value = true;

  // 调用接口获取异议文件信息
  SettlementFiles({ orderId })
    .then((res) => {
      if (res.code === 200 && res.data) {
        // 假设接口返回的数据结构中包含异议相关信息
        const data = res.data;
        remark.value = data.remark || data.objectionRemark || "";
        fileName.value = data.fileName || data.objectionFileName || "";
        fileUrl.value = data.fileUrl || data.objectionFileUrl || "";
      }
    })
    .catch(() => {
      proxy.$modal.msgError("获取异议信息失败");
    })
    .finally(() => {
      loading.value = false;
    });
}

// 预览文件
function handlePreviewFile() {
  if (!fileUrl.value) {
    proxy.$modal.msgWarning("文件地址不存在");
    return;
  }

  // 获取文件扩展名
  const getFileExtension = (url) => {
    const match = url.match(/\.([0-9a-z]+)(?:[?#]|$)/i);
    return match ? match[1].toLowerCase() : "";
  };

  const ext = getFileExtension(fileName.value);

  // 判断文件类型并获取MIME类型
  const getMimeType = (ext) => {
    const mimeTypes = {
      // 图片类型
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      gif: "image/gif",
      bmp: "image/bmp",
      webp: "image/webp",
      svg: "image/svg+xml",
      // PDF
      pdf: "application/pdf",
      // Office文档
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      xls: "application/vnd.ms-excel",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ppt: "application/vnd.ms-powerpoint",
      pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      // 文本文件
      txt: "text/plain",
      // 其他
      default: "application/octet-stream",
    };
    return mimeTypes[ext] || mimeTypes.default;
  };

  const mimeType = getMimeType(ext);
  const imageTypes = ["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg"];
  const officeTypes = ["doc", "docx", "xls", "xlsx", "ppt", "pptx"];

  if (imageTypes.includes(ext)) {
    // 图片类型：使用新窗口预览
    previewFileWithBlob(fileUrl.value, mimeType, fileName.value, "image");
  } else if (ext === "pdf") {
    // PDF：使用新窗口预览
    previewFileWithBlob(fileUrl.value, mimeType, fileName.value, "pdf");
  } else if (officeTypes.includes(ext)) {
    // Office文档：尝试预览或直接下载
    proxy.$modal
      .confirm("Office文档将尝试在新窗口预览，如无法预览则下载", "提示", {
        confirmButtonText: "继续",
        cancelButtonText: "取消",
        type: "info",
      })
      .then(() => {
        previewFileWithBlob(fileUrl.value, mimeType, fileName.value, "office");
      })
      .catch(() => {});
  } else {
    // 其他类型：提示下载
    proxy.$modal
      .confirm("该文件类型不支持在线预览，是否下载？", "提示", {
        confirmButtonText: "下载",
        cancelButtonText: "取消",
        type: "info",
      })
      .then(() => {
        window.open(fileUrl.value, "_blank");
      })
      .catch(() => {});
  }
}

// 使用fetch获取文件并创建blob URL预览
function previewFileWithBlob(fileUrl, mimeType, fileName, fileType) {
  proxy.$modal.loading("正在加载文件，请稍候...");

  fetch(fileUrl)
    .then((response) => {
      if (!response.ok) {
        throw new Error("文件加载失败");
      }
      return response.blob();
    })
    .then((blob) => {
      // 创建blob URL
      const blobUrl = URL.createObjectURL(blob);

      // 在新窗口打开预览
      const previewWindow = window.open("", "_blank");

      // 根据文件类型生成不同的预览页面
      let previewHtml = "";

      if (fileType === "image") {
        // 图片预览
        previewHtml = generateImagePreviewHtml(blobUrl, fileName);
      } else if (fileType === "pdf") {
        // PDF预览
        previewHtml = generatePdfPreviewHtml(blobUrl, fileName);
      } else if (fileType === "office") {
        // Office文档预览
        previewHtml = generateOfficePreviewHtml(blobUrl, fileName, mimeType);
      }

      previewWindow.document.write(previewHtml);
      previewWindow.document.close();

      // 清理blob URL（延迟一段时间后清理）
      setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 60000); // 60秒后清理
    })
    .catch((error) => {
      console.error("预览失败:", error);
      proxy.$modal
        .confirm("文件预览失败，是否直接下载？", "提示", {
          confirmButtonText: "下载",
          cancelButtonText: "取消",
          type: "error",
        })
        .then(() => {
          window.open(fileUrl, "_blank");
        })
        .catch(() => {});
    })
    .finally(() => {
      proxy.$modal.closeLoading();
    });
}

// 生成图片预览HTML
function generateImagePreviewHtml(blobUrl, fileName) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>图片预览 - ${fileName}</title>
      <meta charset="utf-8">
      <style>
        body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: auto; background: #f5f5f5; display: flex; justify-content: center; align-items: center; }
        img { max-width: 100%; max-height: 100vh; object-fit: contain; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
      </style>
    </head>
    <body>
      <img src="${blobUrl}" alt="${fileName}" />
    </body>
    </html>
  `;
}

// 生成PDF预览HTML
function generatePdfPreviewHtml(blobUrl, fileName) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>PDF预览 - ${fileName}</title>
      <meta charset="utf-8">
      <style>
        body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
        iframe { width: 100%; height: 100%; border: none; }
      </style>
    </head>
    <body>
      <iframe src="${blobUrl}" type="application/pdf"></iframe>
    </body>
    </html>
  `;
}

// 生成Office文档预览HTML
function generateOfficePreviewHtml(blobUrl, fileName, mimeType) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>文档预览 - ${fileName}</title>
      <meta charset="utf-8">
      <style>
        body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
        iframe { width: 100%; height: 100%; border: none; }
        .info { padding: 20px; text-align: center; color: #666; }
        .info h2 { margin-top: 0; }
        .info a { color: #409eff; text-decoration: none; }
        .info a:hover { text-decoration: underline; }
      </style>
    </head>
    <body>
      <iframe src="${blobUrl}" type="${mimeType}"></iframe>
    </body>
    </html>
  `;
}

// 关闭弹窗
function handleClose() {
  visible.value = false;
}

defineExpose({
  show,
});
</script>

<style lang="scss" scoped>
.objection-content {
  padding: 10px 0;
}

.file-link {
  color: #409eff;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}
</style>
