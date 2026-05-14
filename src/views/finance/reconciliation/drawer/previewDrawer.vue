<template>
  <el-drawer
    v-model="drawerVisible"
    :size="1000"
    :before-close="handleClose"
    destroy-on-close
  >
    <template #header>
      <div class="preview-drawer-header">
        <span class="preview-drawer-header__title">{{ drawerTitle }}</span>
        <div class="preview-drawer-header__actions">
          <el-button
            type="primary"
            plain
            :icon="Download"
            :disabled="!canDownload"
            @click="handleDownloadCurrent"
          >
            下载
          </el-button>
        </div>
      </div>
    </template>
    <div class="preview-drawer-content">
      <div v-if="showBatchNav" class="batch-navigation">
        <el-button link :disabled="!canGoPrev" @click="handlePrevItem">
          {{ navPrevLabel }}
        </el-button>
        <span class="batch-count">{{ navCenterText }}</span>
        <el-button link :disabled="!canGoNext" @click="handleNextItem">
          {{ navNextLabel }}
        </el-button>
      </div>

      <div class="pdf-preview-wrapper">
        <div class="pdf-preview-container">
          <div class="template-preview">
            <div class="template-preview-content">
              <!-- 文书批量：仅 PDF -->
              <viewPdf
                v-if="previewKind === 'batchDocument' && currentPdfUrl"
                :key="currentPdfUrl"
                :pdf-src="currentPdfUrl"
                :total="currentPdfTotal"
              />
              <!-- 结算凭证：PDF -->
              <viewPdf
                v-else-if="
                  previewKind === 'settlementVouchers' &&
                  currentVoucherItem &&
                  isPdfVoucher(currentVoucherItem)
                "
                :key="'pdf-' + currentVoucherItem.url"
                :pdf-src="currentVoucherItem.url"
                :total="settlementPdfPageTotal"
              />
              <!-- 结算凭证：JPG / PNG -->
              <div
                v-else-if="
                  previewKind === 'settlementVouchers' &&
                  currentVoucherItem &&
                  isImageVoucher(currentVoucherItem)
                "
                class="image-preview-wrap"
              >
                <img
                  class="preview-image"
                  :src="currentVoucherItem.url"
                  alt=""
                />
              </div>
              <!-- 结算凭证：不支持的扩展名 -->
              <div
                v-else-if="previewKind === 'settlementVouchers' && currentVoucherItem"
                class="no-pdf-tip"
              >
                <el-empty description="仅支持 PDF、JPG、PNG 预览" />
              </div>
              <div v-else class="no-pdf-tip">
                <el-empty description="暂无预览" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script setup name="PreviewDrawer">
import { Download } from "@element-plus/icons-vue";
import viewPdf from "@/components/viewPdf/index.vue";
import { selectWithDocumentAssets } from "@/api/docsManagement/batchProduction";
import { downloadFile } from "@/utils/common";

const { proxy } = getCurrentInstance();

/** batchDocument: 原文书任务预览；settlementVouchers: 列表行结算凭证 */
const previewKind = ref("batchDocument");

const drawerVisible = ref(false);
const currentPageNumber = ref(1);
const totalCount = ref(0);
const currentCaseCount = ref(0);
const currentPdfUrl = ref("");
const currentPdfTotal = ref(1);
/** 文书批量：接口返回的文件名，用于下载保存名 */
const currentBatchFileName = ref("");

const taskId = ref(null);

/** 结算凭证项：url 可能不含扩展名（短链），name 为 attachmentName 用于判断类型 */
const voucherItems = ref([]);
const settlementPdfPageTotal = ref(1);

const canGoPrev = computed(() => currentPageNumber.value > 1);
const canGoNext = computed(() => currentPageNumber.value < totalCount.value);

const showBatchNav = computed(() => totalCount.value > 1);

const drawerTitle = computed(() =>
  previewKind.value === "settlementVouchers" ? "结算凭证预览" : "文书数"
);

const navPrevLabel = computed(() =>
  previewKind.value === "settlementVouchers" ? "上一张" : "上一份"
);

const navNextLabel = computed(() =>
  previewKind.value === "settlementVouchers" ? "下一张" : "下一份"
);

const navCenterText = computed(() => {
  if (previewKind.value === "settlementVouchers") {
    return `第${currentPageNumber.value}/${totalCount.value}张凭证`;
  }
  return `第${currentPageNumber.value}/${totalCount.value}份 提交含${currentCaseCount.value}个案件`;
});

const currentVoucherItem = computed(() => {
  if (previewKind.value !== "settlementVouchers") return null;
  const list = voucherItems.value;
  const i = currentPageNumber.value - 1;
  return list[i] || null;
});

const canDownload = computed(() => {
  if (previewKind.value === "batchDocument") {
    return Boolean(String(currentPdfUrl.value || "").trim());
  }
  if (previewKind.value === "settlementVouchers") {
    return Boolean(String(currentVoucherItem.value?.url || "").trim());
  }
  return false;
});

function isPdfVoucher(item) {
  if (!item?.url) return false;
  const url = item.url;
  const name = item.name || "";
  if (/\.pdf(\?|#|$)/i.test(url)) return true;
  if (/\.pdf$/i.test(name)) return true;
  return false;
}

function isImageVoucher(item) {
  if (!item?.url) return false;
  const url = item.url;
  const name = item.name || "";
  if (/\.(jpe?g|png)(\?|#|$)/i.test(url)) return true;
  if (/\.(jpe?g|png)$/i.test(name)) return true;
  return false;
}

function sanitizeDownloadFileName(name) {
  return String(name || "")
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "_");
}

/**
 * @param item 结算凭证项时传入，用于无文件名时补全扩展名
 */
function buildPreviewDownloadFileName(url, preferredName, fallbackStem, item) {
  let name = sanitizeDownloadFileName(preferredName || "");
  if (!name) {
    try {
      const u = new URL(url, window.location.href);
      const seg = u.pathname.split("/").pop();
      if (seg && seg.includes(".")) {
        name = sanitizeDownloadFileName(decodeURIComponent(seg.split("?")[0]));
      }
    } catch {
      /* ignore */
    }
  }
  if (!name) {
    let ext = ".pdf";
    if (item && isImageVoucher(item)) {
      const hint = `${item.url || ""}${item.name || ""}`.toLowerCase();
      ext = /\.png(\?|#|$)/.test(hint) ? ".png" : ".jpg";
    }
    name = `${fallbackStem}${ext}`;
  }
  return name;
}

function handleDownloadCurrent() {
  if (!canDownload.value) return;

  let url = "";
  let preferredName = "";
  let fallbackStem = "download";
  let typeItem = null;

  if (previewKind.value === "batchDocument") {
    url = currentPdfUrl.value;
    preferredName = currentBatchFileName.value;
    fallbackStem = `文书第${currentPageNumber.value}份`;
  } else {
    const item = currentVoucherItem.value;
    url = item?.url || "";
    preferredName = item?.name || "";
    fallbackStem = `结算凭证_${currentPageNumber.value}`;
    typeItem = item;
  }

  const filename = buildPreviewDownloadFileName(
    url,
    preferredName,
    fallbackStem,
    typeItem
  );
  downloadFile(url, filename);
}

function parseSettlementVoucherItems(row) {
  if (!row || typeof row !== "object") return [];

  if (Array.isArray(row.attachments) && row.attachments.length) {
    return row.attachments
      .map((a) => {
        if (!a || a.attachmentUrl == null) return null;
        const url = String(a.attachmentUrl).trim();
        if (!url) return null;
        const name =
          a.attachmentName != null ? String(a.attachmentName).trim() : "";
        return { url, name };
      })
      .filter(Boolean);
  }

  const arr =
    row.settlementVoucherUrls ??
    row.voucherUrls ??
    row.settlementVoucherUrlList;
  if (Array.isArray(arr) && arr.length) {
    return arr
      .map((u) => {
        const url = String(u).trim();
        return url ? { url, name: "" } : null;
      })
      .filter(Boolean);
  }
  const str =
    row.settlementVoucherUrl ??
    row.settlementVoucherUrlsStr ??
    row.voucherUrlsStr;
  if (str != null && String(str).trim() !== "") {
    return String(str)
      .split(/[,;]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((url) => ({ url, name: "" }));
  }
  return [];
}

/**
 * @param row 列表或任务行
 * @param options.previewType 传 settlementVouchers 时按行内凭证 URL 预览（PDF/JPG/PNG）
 */
function openDrawer(row, options = {}) {
  if (!row) return;

  if (options.previewType === "settlementVouchers") {
    const items = parseSettlementVoucherItems(row);
    if (!items.length) {
      proxy.$modal?.msgWarning?.("暂无结算凭证");
      return;
    }
    previewKind.value = "settlementVouchers";
    voucherItems.value = items;
    taskId.value = null;
    currentPdfUrl.value = "";
    currentBatchFileName.value = "";
    currentCaseCount.value = 0;
    currentPageNumber.value = 1;
    totalCount.value = items.length;
    settlementPdfPageTotal.value = 1;
    drawerVisible.value = true;
    return;
  }

  previewKind.value = "batchDocument";
  voucherItems.value = [];
  currentBatchFileName.value = "";
  drawerVisible.value = true;

  if (row.id) {
    taskId.value = row.id;
    totalCount.value = row.documentTotal || 0;
    currentCaseCount.value = row.documentTotal || 0;
    currentPageNumber.value = 1;
    loadDocument();
  }
}

function loadDocument() {
  if (!taskId.value) return;

  selectWithDocumentAssets({
    batchId: taskId.value,
    pageSize: 1,
    pageNum: currentPageNumber.value,
  })
    .then((res) => {
      const resultRows = Array.isArray(res)
        ? res
        : Array.isArray(res?.rows)
          ? res.rows
          : [];

      if (!resultRows.length) {
        currentPdfUrl.value = "";
        currentBatchFileName.value = "";
        currentPdfTotal.value = 1;
        return;
      }

      const currentDoc = resultRows[0] || {};

      currentBatchFileName.value = sanitizeDownloadFileName(
        currentDoc.fileName ||
          currentDoc.documentName ||
          currentDoc.attachmentName ||
          currentDoc.docName ||
          currentDoc.name ||
          ""
      );

      if (currentDoc.signPreviewUrl) {
        currentPdfUrl.value = currentDoc.signPreviewUrl;
      } else {
        currentPdfUrl.value = currentDoc.previewUrl || "";
      }

      currentPdfTotal.value = Number(currentDoc.previewPages) || 1;

      if (typeof res?.total === "number") {
        totalCount.value = res.total;
      }
    })
    .catch((err) => {
      proxy.$modal.msgError("加载文档失败");
      console.error("加载文档失败:", err);
    });
}

function handlePrevItem() {
  if (!canGoPrev.value) return;
  currentPageNumber.value--;
  if (previewKind.value === "batchDocument") {
    loadDocument();
  }
}

function handleNextItem() {
  if (!canGoNext.value) return;
  currentPageNumber.value++;
  if (previewKind.value === "batchDocument") {
    loadDocument();
  }
}

function handleClose() {
  drawerVisible.value = false;
  previewKind.value = "batchDocument";
  currentPageNumber.value = 1;
  totalCount.value = 0;
  currentCaseCount.value = 0;
  currentPdfUrl.value = "";
  currentPdfTotal.value = 1;
  currentBatchFileName.value = "";
  taskId.value = null;
  voucherItems.value = [];
  settlementPdfPageTotal.value = 1;
}

function handleKeyPress(event) {
  if (!drawerVisible.value || totalCount.value <= 1) return;

  if (event.key === "ArrowLeft") {
    handlePrevItem();
  } else if (event.key === "ArrowRight") {
    handleNextItem();
  }
}

onMounted(() => {
  window.addEventListener("keydown", handleKeyPress);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKeyPress);
});

defineExpose({
  openDrawer,
});
</script>

<style lang="scss" scoped>
.preview-drawer-header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  min-width: 0;
  padding-right: 40px;
}

.preview-drawer-header__title {
  width: 100%;
  min-width: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.preview-drawer-header__actions {
  display: flex;
  justify-content: flex-start;
}

.preview-drawer-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 0 20px 20px;
}

.batch-navigation {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  gap: 40px;
  padding: 15px 0;
  border-bottom: 1px solid #e4e7ed;

  :deep(.el-button) {
    border: none !important;
    background-color: transparent !important;
    box-shadow: none !important;
    outline: none !important;
    font-size: 14px;

    &:hover,
    &:focus,
    &:active {
      border: none !important;
      background-color: transparent !important;
      box-shadow: none !important;
      outline: none !important;
    }

    &.is-disabled,
    &[disabled] {
      border: none !important;
      background-color: transparent !important;
      box-shadow: none !important;
      outline: none !important;
      opacity: 0.4;
    }
  }

  .batch-count {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
    margin: 0 20px;
  }
}

.pdf-preview-wrapper {
  flex: 1;
  overflow: auto;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.pdf-preview-container {
  width: 794px;
  min-height: 1123px;
  background-color: #fff;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.template-preview {
  position: relative;
  width: 100%;
}

.template-preview-content {
  position: relative;
  z-index: 1;
}

.image-preview-wrap {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 400px;
  padding: 16px;
}

.preview-image {
  max-width: 100%;
  height: auto;
  object-fit: contain;
}

.no-pdf-tip {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

:deep(.el-drawer__header) {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e4e7ed;
}

:deep(.el-drawer__body) {
  padding: 0;
  display: flex;
  flex-direction: column;
}
</style>
