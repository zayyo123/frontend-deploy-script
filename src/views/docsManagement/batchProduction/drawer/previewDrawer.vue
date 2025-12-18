<template>
  <el-drawer 
    v-model="drawerVisible" 
    title="文书数" 
    :size="1000"
    :before-close="handleClose"
    destroy-on-close
  >
    <div class="preview-drawer-content">
      <!-- 导航按钮 -->
      <div class="batch-navigation">
        <el-button 
          link
          :disabled="!canGoPrev" 
          @click="handlePrevItem">
          上一份
        </el-button>
        <span class="batch-count">第{{ currentPageNumber }}/{{ totalCount }}份 提交含{{ currentCaseCount }}个案件</span>
        <el-button 
          link
          :disabled="!canGoNext" 
          @click="handleNextItem">
          下一份
        </el-button>
      </div>

     
      <div class="pdf-preview-wrapper">
        <div class="pdf-preview-container">
          <div class="template-preview">
            <div class="template-preview-content">
              <viewPdf 
                v-if="currentPdfUrl && currentPdfUrl.length > 0" 
                :key="currentPdfUrl" 
                :pdfSrc="currentPdfUrl" 
                :total="currentPdfTotal" 
              />
              <div v-else class="no-pdf-tip">
                <el-empty description="暂无PDF预览" />
              </div>
            </div>
            <!-- 印章显示层 -->
            <div 
              v-for="(seal, index) in placedSeals" 
              :key="index"
              class="placed-seal-item"
              :style="`position: absolute; left: ${seal.left}px; top: ${seal.top}px; z-index: ${index + 3};`"
            >
              <img class="seal-img" :src="seal.signPic" alt="" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script setup name="PreviewDrawer">
import viewPdf from "@/components/viewPdf/index.vue";
import { selectWithDocumentAssets } from "@/api/docsManagement/batchProduction";

const { proxy } = getCurrentInstance();

const drawerVisible = ref(false);
const currentPageNumber = ref(1);
const totalCount = ref(0);
const currentCaseCount = ref(0);
const currentPdfUrl = ref('');
const currentPdfTotal = ref(1);

// 任务ID
const taskId = ref(null);

// 印章数据
const placedSeals = ref([]);

// 计算是否可以上一份/下一份
const canGoPrev = computed(() => currentPageNumber.value > 1);
const canGoNext = computed(() => currentPageNumber.value < totalCount.value);

// 打开抽屉
function openDrawer(row) {
  if (!row) return;
  
  drawerVisible.value = true;
  
  // 如果传入的是任务行数据
  if (row.id) {
    // 存储任务ID和总文书数
    taskId.value = row.id;
    totalCount.value = row.documentTotal || 0;
    currentCaseCount.value = row.documentTotal || 0;
    
    // 重置到第一页
    currentPageNumber.value = 1;
    
    // 加载第一份文档
    loadDocument();
  }
}

// 加载文档
function loadDocument() {
  if (!taskId.value) return;
  
  selectWithDocumentAssets({
    batchId: taskId.value,
    pageSize: 1,
    pageNum: currentPageNumber.value
  }).then(res => {
    const resultRows = Array.isArray(res)
      ? res
      : (Array.isArray(res?.rows) ? res.rows : []);

    if (!resultRows.length) {
      currentPdfUrl.value = '';
      currentPdfTotal.value = 1;
      return;
    }

    const currentDoc = resultRows[0] || {};
    
    // 如果 signPreviewUrl 有值，直接使用 signPreviewUrl，显示 pdf 即可不用回显章
    if (currentDoc.signPreviewUrl) {
      currentPdfUrl.value = currentDoc.signPreviewUrl;
      placedSeals.value = [];
    } else {
      currentPdfUrl.value = currentDoc.previewUrl || '';
      // 解析并回显印章位置
      if (currentDoc.positionData) {
        try {
          const positionDataArray = JSON.parse(currentDoc.positionData);
          if (Array.isArray(positionDataArray) && positionDataArray.length > 0) {
            placedSeals.value = positionDataArray.map((item, idx) => ({
              ...item,
              index: idx,
              left: item.left || 0,
              top: item.top || 0,
              signPic: item.signPic || '',
              pageNum: item.pageNum || 1,
              bottom: item.bottom || 0
            }));
          } else {
            placedSeals.value = [];
          }
        } catch (e) {
          console.error('解析 positionData 失败:', e);
          placedSeals.value = [];
        }
      } else {
        placedSeals.value = [];
      }
    }
    
    currentPdfTotal.value = Number(currentDoc.previewPages) || 1;

    // 如果接口返回 total，则以服务端数据同步总份数
    if (typeof res?.total === 'number') {
      totalCount.value = res.total;
    }
  }).catch(err => {
    proxy.$modal.msgError("加载文档失败");
    console.error('加载文档失败:', err);
  });
}

// 上一份
function handlePrevItem() {
  if (canGoPrev.value) {
    currentPageNumber.value--;
    loadDocument();
  }
}

// 下一份
function handleNextItem() {
  if (canGoNext.value) {
    currentPageNumber.value++;
    loadDocument();
  }
}

// 关闭抽屉
function handleClose() {
  drawerVisible.value = false;
  // 重置数据
  currentPageNumber.value = 1;
  totalCount.value = 0;
  currentCaseCount.value = 0;
  currentPdfUrl.value = '';
  currentPdfTotal.value = 1;
  taskId.value = null;
  placedSeals.value = [];
}

// 键盘事件支持（可选）
function handleKeyPress(event) {
  if (!drawerVisible.value) return;
  
  if (event.key === 'ArrowLeft') {
    handlePrevItem();
  } else if (event.key === 'ArrowRight') {
    handleNextItem();
  }
}

onMounted(() => {
  // 添加键盘事件监听
  window.addEventListener('keydown', handleKeyPress);
});

onBeforeUnmount(() => {
  // 移除键盘事件监听
  window.removeEventListener('keydown', handleKeyPress);
});

defineExpose({
  openDrawer
});
</script>

<style lang="scss" scoped>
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

.placed-seal-item {
  cursor: pointer;
  
  .seal-img {
    width: 100px;
    height: 100px;
    object-fit: contain;
  }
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

