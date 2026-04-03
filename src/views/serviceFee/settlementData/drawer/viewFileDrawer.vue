<template>
  <el-drawer
    v-model="visible"
    title="查看文件"
    direction="rtl"
    size="70%"
    append-to-body
  >
    <div class="view-file-content">
      <!-- 最新文件列表 -->
      <div class="latest-files-section">
        <div class="section-title">最新文件</div>
        <div v-loading="latestLoading" class="file-list">
          <div
            v-for="file in latestFileList"
            :key="file.id"
            class="file-item"
            @click="handlePreview(file.fileUrl, file.fileName)"
          >
            <div class="file-preview">
              <el-image
                v-if="isImage(file.fileName)"
                :src="file.fileUrl"
                fit="cover"
                class="file-image"
              >
                <template #error>
                  <div class="image-error">
                    <el-icon><document /></el-icon>
                  </div>
                </template>
              </el-image>
              <div v-else class="file-icon">
                <el-icon :size="40"><document /></el-icon>
              </div>
            </div>
            <div class="file-name">{{ file.fileName }}</div>
          </div>
          <el-empty
            v-if="!latestLoading && latestFileList.length === 0"
            description="暂无文件"
            :image-size="80"
          />
        </div>
      </div>

      <!-- 文件记录表格 -->
      <div class="file-table-section">
        <div class="section-title">文件记录</div>
        <el-table
          v-loading="tableLoading"
          :data="tableData"
          stripe
          style="width: 100%"
        >
          <el-table-column prop="statusDesc" label="所处状态" width="120" align="center" />
          <el-table-column
            prop="createTime"
            label="生成时间"
            width="180"
            align="center"
          />
          <el-table-column
            prop="operatorName"
            label="操作人"
            width="120"
            align="center"
          />
          <el-table-column label="文件名称" min-width="200">
            <template #default="{ row }">
              <div v-if="row.fileNames && row.fileNames.length > 0">
                <div
                  v-for="(fileName, index) in row.fileNames"
                  :key="index"
                  class="file-link"
                  @click="handlePreview(row.fileUrls[index], fileName)"
                >
                  {{ fileName }}
                </div>
              </div>
              <span v-else class="file-link" @click="handlePreview(row.fileUrl, row.fileName)">
                {{ row.fileName || '-' }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" align="center" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                link
                @click="handleDownloadAll(row)"
              >
                下载
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <pagination
          v-show="total > 0"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          :total="total"
          @pagination="getTableList"
        />
      </div>
    </div>
  </el-drawer>
</template>

<script setup>
import { ref, reactive, getCurrentInstance } from "vue";
import { Document } from "@element-plus/icons-vue";
import { getLatestFiles, getFileList, downloadFiles } from "@/api/serviceFee/settlementData";
import Pagination from "@/components/Pagination";

const { proxy } = getCurrentInstance();

const visible = ref(false);
const latestLoading = ref(false);
const tableLoading = ref(false);
const latestFileList = ref([]);
const tableData = ref([]);
const total = ref(0);
const orderId = ref(null);

const queryParams = reactive({
  id: null,
  pageNum: 1,
  pageSize: 10,
});

// 判断是否为图片
function isImage(fileName) {
  const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp"];
  return imageExtensions.some((ext) =>
    fileName.toLowerCase().endsWith(ext)
  );
}

// 显示抽屉
function show(id) {
  orderId.value = id;
  queryParams.id = id;
  queryParams.pageNum = 1;
  visible.value = true;
  getLatestFileList();
  getTableList();
}

// 获取最新文件列表
function getLatestFileList() {
  latestLoading.value = true;
  getLatestFiles({
    orderId: orderId.value,
  })
    .then((res) => {
      if (res.code === 200) {
        latestFileList.value = res.data || [];
      }
    })
    .finally(() => {
      latestLoading.value = false;
    });
}

// 获取表格数据
function getTableList() {
  tableLoading.value = true;
  getFileList(queryParams)
    .then((res) => {
      if (res.code === 200) {
        console.log(res)
        tableData.value = res.data.records || [];
        total.value = res.data.total || 0;
      }
    })
    .finally(() => {
      tableLoading.value = false;
    });
}

// 预览文件
function handlePreview(fileUrl, fileName = "") {
  console.log("预览文件:", fileUrl, fileName);
  if (!fileUrl) return;

  // 获取文件扩展名
  const getFileExtension = (url) => {
    const match = url.match(/\.([0-9a-z]+)(?:[?#]|$)/i);
    return match ? match[1].toLowerCase() : "";
  };

  const ext = getFileExtension(fileName);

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
    previewFileWithBlob(fileUrl, mimeType, fileName, "image");
  } else if (ext === "pdf") {
    // PDF：使用新窗口预览
    previewFileWithBlob(fileUrl, mimeType, fileName, "pdf");
  } else if (officeTypes.includes(ext)) {
    // Office文档：尝试预览或直接下载
    proxy.$modal
      .confirm("Office文档将尝试在新窗口预览，如无法预览则下载", "提示", {
        confirmButtonText: "继续",
        cancelButtonText: "取消",
        type: "info",
      })
      .then(() => {
        previewFileWithBlob(fileUrl, mimeType, fileName, "office");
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
        window.open(fileUrl, "_blank");
      })
      .catch(() => {});
  }
}

// 使用fetch获取文件并创建blob URL预览
function previewFileWithBlob(fileUrl, mimeType, fileName, fileType) {
  // 检查浏览器是否支持预览该类型文件
  const canPreview = (fileType, mimeType) => {
    if (fileType === "image") {
      return true; // 所有现代浏览器都支持图片预览
    }
    if (fileType === "pdf") {
      // 检查是否支持PDF预览（Chrome/Edge/Firefox支持，Safari可能不支持）
      const canvas = document.createElement("canvas");
      return !!canvas.getContext; // 现代浏览器基本都支持PDF
    }
    if (fileType === "office") {
      // Office文档浏览器不支持直接预览，直接返回false
      return false;
    }
    return false;
  };

  // 如果无法预览，直接下载
  if (!canPreview(fileType, mimeType)) {
    downloadFile(fileUrl, fileName);
    return;
  }

  proxy.$modal.loading("正在加载文件，请稍候...");

  fetch(fileUrl)
    .then((response) => {
      if (!response.ok) {
        throw new Error("文件加载失败");
      }
      return response.blob();
    })
    .then((blob) => {
      // 创建 File 对象（包含文件名，解决下载时没有后缀名的问题）
      const file = new File([blob], fileName, { type: mimeType });
      // 创建blob URL
      const blobUrl = URL.createObjectURL(file);

      // 在新窗口打开预览
      const previewWindow = window.open("", "_blank");

      // 根据文件类型生成不同的预览页面
      let previewHtml = "";

      if (fileType === "image") {
        // 图片预览
        previewHtml = generateImagePreviewHtml(blobUrl, fileName);
      } else if (fileType === "pdf") {
        // PDF预览（添加下载链接作为备选）
        previewHtml = generatePdfPreviewHtml(blobUrl, fileName, fileUrl);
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
          downloadFile(fileUrl, fileName);
        })
        .catch(() => {});
    })
    .finally(() => {
      proxy.$modal.closeLoading();
    });
}

// 下载文件
function downloadFile(fileUrl, fileName) {
  proxy.$modal.loading("正在下载文件，请稍候...");
  fetch(fileUrl)
    .then((response) => {
      if (!response.ok) {
        throw new Error("文件下载失败");
      }
      return response.blob();
    })
    .then((blob) => {
      // 创建下载链接
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      proxy.$modal.msgSuccess("文件下载成功");
    })
    .catch((error) => {
      console.error("下载失败:", error);
      proxy.$modal.msgError("文件下载失败");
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
function generatePdfPreviewHtml(blobUrl, fileName, downloadUrl) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>PDF预览 - ${fileName}</title>
      <meta charset="utf-8">
      <style>
        body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
        iframe { width: 100%; height: 100%; border: none; }
        .download-hint { position: fixed; top: 10px; right: 10px; z-index: 1000; }
        .download-hint a { padding: 8px 16px; background: #409eff; color: #fff; text-decoration: none; border-radius: 4px; font-size: 14px; }
        .download-hint a:hover { background: #66b1ff; }
      </style>
    </head>
    <body>
      <div class="download-hint">
        <a href="${downloadUrl}" download="${fileName}">下载文件</a>
      </div>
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

// 下载所有文件
function handleDownloadAll(row) {
  const fileUrls = row.fileUrls || [];
  const ids = row.id || []; // 假设row有ids字段

  // 判断是否为数组
  const urlsArray = Array.isArray(fileUrls) ? fileUrls : [fileUrls];

  if (urlsArray.length === 0) {
    proxy.$modal.msgWarning("暂无文件可下载");
    return;
  }

  if (urlsArray.length === 1) {
    // 只有一个文件，直接下载
    window.open(urlsArray[0]);
  } else {
    // 多个文件，调用downloadFiles接口
    if (ids.length === 0) {
      proxy.$modal.msgWarning("文件ID缺失，无法下载");
      return;
    }

    proxy.$modal.loading("正在下载文件，请稍候...");

    downloadFiles({ ids: ids })
      .then((blob) => {
        // 创建下载链接
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `文件_${Date.now()}.zip`; // 假设返回的是zip压缩包
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      })
      .catch((error) => {
        console.error("下载失败:", error);
        proxy.$modal.msgError("文件下载失败");
      })
      .finally(() => {
        proxy.$modal.closeLoading();
      });
  }
}

defineExpose({
  show,
});
</script>

<style lang="scss" scoped>
.section-title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e4e7ed;
}

.latest-files-section {
  margin-bottom: 30px;
}

.file-list {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  min-height: 120px;
}

.file-item {
  width: 120px;
  cursor: pointer;
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-4px);
  }
}

.file-preview {
  width: 120px;
  height: 120px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
}

.file-image {
  width: 100%;
  height: 100%;
}

.image-error,
.file-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #909399;
}

.file-name {
  margin-top: 8px;
  font-size: 12px;
  color: #606266;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-table-section {
  margin-top: 20px;
}

.file-link {
  color: #409eff;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}
</style>
