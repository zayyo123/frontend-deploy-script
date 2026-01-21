<template>
  <el-drawer 
    v-model="drawerVisible" 
    title="文书数" 
    :size="1200"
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
        <span class="batch-count">第{{ currentPageNum }}/{{ totalCount }}份 提交含{{ totalCount }}个案件</span>
        <el-button 
          link
          :disabled="!canGoNext" 
          @click="handleNextItem">
          下一份
        </el-button>
      </div>

      <!-- PDF预览和签章编辑区域 -->
      <div class="pdf-preview-wrapper">
        <!-- PDF预览容器 -->
        <div class="template-preview">
          <div ref="previewContentRef" class="template-preview-content">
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
          <!-- 签章拖拽层 -->
          <div 
            v-if="isEditMode"
            ref="previewRef" 
            class="template-preview-sign-area" 
            @dragover="handleDragover"
            @drop="handleDrop"
          />
          <!-- 已放置的签章 -->
          <!-- 非编辑模式：显示 placedSeals -->
          <template v-if="!isEditMode">
            <div 
              v-for="(seal, index) in placedSeals" 
              :key="index"
              class="placed-seal-item"
              :style="`position: absolute; left: ${seal.left}px; top: ${seal.top}px; z-index: ${index + 3};`"
            >
              <img class="seal-img" :src="seal.signPic" alt="" />
            </div>
          </template>
          <!-- 编辑模式：显示 location === 'left' 的章 -->
          <template v-else>
            <div 
              v-for="(seal, index) in editingSeals.filter(s => s.location === 'left')" 
              :key="seal.uniqueId"
              class="placed-seal-item"
              draggable="true"
              @dragstart="handleDragstart(seal.index, $event)"
              @mousedown="getMouse"
              :style="`position: absolute; left: ${seal.left}px; top: ${seal.top}px; z-index: ${index + 3};`"
            >
              <img class="seal-img" :src="seal.signPic" alt="" />
            </div>
          </template>
        </div>
        
        <!-- 签章编辑面板 - 当examineState为已通过或未通过时隐藏 -->
        <div v-if="shouldShowSealEditPanel" class="seal-edit-panel">
          <div class="panel-header">
            <div class="panel-title">纠正预签章位置</div>
          </div>
          
          <!-- 编辑按钮 -->
          <div v-if="!isEditMode" class="edit-button-wrapper">
            <el-button type="primary" size="small" @click="handleStartEdit">
              编辑
            </el-button>
          </div>
          
          <!-- 签章列表区域（编辑模式显示） -->
          <div v-if="isEditMode" class="seal-list">
            <!-- 右侧可拖动的章（location === 'right'） -->
            <div v-for="(seal, index) in editingSeals.filter(s => s.location === 'right')" :key="seal.uniqueId" class="seal-item-wrapper">
              <div class="seal-item" draggable="true" @dragstart="handleDragstart(seal.index, $event)" @mousedown="getMouse">
                <img class="seal-img" :src="seal.signPic" alt="" />
              </div>
            </div>
            <!-- 已放置在PDF上的章（location === 'left'），显示保存按钮 -->
            <div v-for="(seal, index) in editingSeals.filter(s => s.location === 'left')" :key="seal.uniqueId" class="seal-item-wrapper">
              <div class="seal-actions">
                <el-button 
                  :type="seal.saved ? 'success' : 'primary'" 
                  size="small" 
                  :disabled="seal.saved"
                  @click="handleSaveSeal(seal.index)">
                  {{ seal.saved ? '已保存' : '保存' }}
                </el-button>
                <el-button type="default" size="small" @click="handleCancelSeal(seal.index)">
                  取消
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script setup name="PreviewDrawer">
import viewPdf from "@/components/viewPdf/index.vue";
import { getTaskDetails, saveSealPosition, getDocumentSeals } from "@/api/docsManagement/batchProduction";
import { selectWithDocumentAssets, updateWithCoordinate } from "@/api/assets/caseApprove/documentSeal";

const { proxy } = getCurrentInstance();

const drawerVisible = ref(false);
const currentIndex = ref(0);
const totalCount = ref(0);
const currentCaseCount = ref(0);
const currentPdfUrl = ref('');
const currentPdfTotal = ref(1);
const currentPageNum = ref(1); // 当前页码,用于分页请求

// 任务数据列表
const taskList = ref([]);
const currentTask = ref(null);
const currentExamineState = ref(''); // 当前审批状态
const currentBatchId = ref(null); // 当前批次ID,用于分页请求

// 签章编辑相关状态
const isEditMode = ref(false); // 是否处于编辑模式
const originalSeals = ref([]); // 原始签章位置数据
const editingSeals = ref([]); // 右侧待拖动的签章列表
const placedSeals = ref([]); // 已放置在PDF上的签章
const currentDocumentSeals = ref(null); // 当前文档的签章数据

// 拖拽相关变量
let mouseX = 0;
let mouseY = 0;
let signImg = null;
let currentDragIndex = 0;
let zIndex = 3;
const pageLength = 1123; // PDF页面高度

// 计算是否可以上一份/下一份
const canGoPrev = computed(() => currentPageNum.value > 1);
const canGoNext = computed(() => currentPageNum.value < totalCount.value);

// 计算是否应该显示签章编辑面板
const shouldShowSealEditPanel = computed(() => {
  // 当examineState为"已通过"或"未通过"时，不显示签章编辑面板
  return !['已通过', '未通过'].includes(currentExamineState.value);
});

// 打开抽屉
function openDrawer(row) {
  if (!row?.id) return;
  
  drawerVisible.value = true;
  // 保存当前审批状态
  currentExamineState.value = row.examineState || '';
  
  // 从 row 中获取文书总数
  totalCount.value = row.documentTotal || 0;
  currentCaseCount.value = row.documentTotal || 0;
  
  // 保存 batchId
  currentBatchId.value = row.id;
  
  // 重置到第一页
  currentPageNum.value = 1;
  currentIndex.value = 0;
  
  // 加载第一页数据
  loadDocumentByPage(row.id, 1);
}

// 根据页码加载文书数据(分页模式)
function loadDocumentByPage(batchId, pageNum) {
  // 调用接口,添加分页参数
  selectWithDocumentAssets({ 
    batchId: batchId,
    pageSize: 1,
    pageNum: pageNum
  }).then(res => {
    let resultRows = res.data || [];
    
    if (resultRows.length > 0) {
      // 接口返回数组只有一个对象,取第一个
      const document = resultRows[0];
      
      // 更新当前文档数据
      currentPdfUrl.value = document?.previewUrl || '';
      currentPdfTotal.value = Number(document?.previewPages) || 1;
      
      // 解析并显示签章位置
      if (document?.positionData) {
        try {
          const positionDataArray = JSON.parse(document.positionData);
          if (Array.isArray(positionDataArray) && positionDataArray.length > 0) {
            placedSeals.value = positionDataArray.map((item, idx) => {
              return {
                ...item,
                index: idx,
                location: 'left',
                left: item.left || 0,
                top: item.top || 0,
                signPic: item.signPic || '',
                pageNum: item.pageNum || 1,
                bottom: item.bottom || 0
              };
            });
            currentDocumentSeals.value = positionDataArray;
          } else {
            currentDocumentSeals.value = [];
            placedSeals.value = [];
          }
        } catch (e) {
          console.error('解析 positionData 失败:', e);
          currentDocumentSeals.value = [];
          placedSeals.value = [];
        }
      } else {
        currentDocumentSeals.value = [];
        placedSeals.value = [];
      }
      
      // 保存当前文档信息到 taskList,用于后续保存签章位置
      taskList.value = [document];
      currentIndex.value = 0;
      
    } else {
      currentPdfUrl.value = '';
      currentPdfTotal.value = 1;
      placedSeals.value = [];
      currentDocumentSeals.value = [];
      proxy.$modal.msgWarning('暂无文档数据');
    }
  }).catch(err => {
    proxy.$modal.msgError("加载文档失败");
    console.error('加载文档失败:', err);
  });
}


// 根据索引加载PDF
function loadPdfByIndex(index) {
  if (index < 0 || index >= taskList.value.length) {
    return;
  }
  
  // 切换文档时，退出编辑模式并清空编辑相关状态
  if (isEditMode.value) {
    isEditMode.value = false;
    editingSeals.value = [];
    originalSeals.value = [];
  }
  
  const document = taskList.value[index];

  // 使用接口返回的 previewUrl 和 previewPages
  currentPdfUrl.value = document?.previewUrl || '';
  currentPdfTotal.value = Number(document?.previewPages) || 1;
  

  
  // 解析 positionData（JSON字符串）并回显签章位置
  if (document?.positionData) {
    try {
      const positionDataArray = JSON.parse(document.positionData);
      if (Array.isArray(positionDataArray) && positionDataArray.length > 0) {
        // 将 positionData 转换为 placedSeals 格式（非编辑模式）
        placedSeals.value = positionDataArray.map((item, idx) => {
          return {
            ...item,
            index: idx,
            location: 'left',
            left: item.left || 0,
            top: item.top || 0,
            signPic: item.signPic || '',
            pageNum: item.pageNum || 1,
            bottom: item.bottom || 0  // 直接使用已保存的 bottom 值
          };
        });
        currentDocumentSeals.value = positionDataArray;
      } else {
        currentDocumentSeals.value = [];
        placedSeals.value = [];
      }
    } catch (e) {
      console.error('解析 positionData 失败:', e);
      currentDocumentSeals.value = [];
      placedSeals.value = [];
    }
  } else {
    currentDocumentSeals.value = [];
    placedSeals.value = [];
  }
  
  // 如果处于编辑模式，需要同步到 editingSeals
  if (isEditMode.value && currentDocumentSeals.value && currentDocumentSeals.value.length > 0) {
    editingSeals.value = currentDocumentSeals.value.map((item, idx) => ({
      ...item,
      index: idx,
      location: 'right',
      saved: false
    }));
  }
}

// 上一份
function handlePrevItem() {
  if (currentPageNum.value > 1) {
    // 退出编辑模式
    if (isEditMode.value) {
      isEditMode.value = false;
      editingSeals.value = [];
      originalSeals.value = [];
    }
    
    currentPageNum.value--;
    currentIndex.value = currentPageNum.value - 1;
    
    // 使用保存的 batchId
    if (currentBatchId.value) {
      loadDocumentByPage(currentBatchId.value, currentPageNum.value);
    }
  }
}

// 下一份
function handleNextItem() {
  if (currentPageNum.value < totalCount.value) {
    // 退出编辑模式
    if (isEditMode.value) {
      isEditMode.value = false;
      editingSeals.value = [];
      originalSeals.value = [];
    }
    
    currentPageNum.value++;
    currentIndex.value = currentPageNum.value - 1;
    
    // 使用保存的 batchId
    if (currentBatchId.value) {
      loadDocumentByPage(currentBatchId.value, currentPageNum.value);
    }
  }
}

// 关闭抽屉
function handleClose() {
  drawerVisible.value = false;
  // 重置数据
  currentIndex.value = 0;
  totalCount.value = 0;
  currentCaseCount.value = 0;
  currentPdfUrl.value = '';
  currentPdfTotal.value = 1;
  currentPageNum.value = 1; // 重置页码
  currentBatchId.value = null; // 重置批次ID
  taskList.value = [];
  currentTask.value = null;
  
  // 重置签章编辑状态
  isEditMode.value = false;
  originalSeals.value = [];
  editingSeals.value = [];
  placedSeals.value = [];
  currentDocumentSeals.value = null;
  currentExamineState.value = '';
}

// 生成唯一ID
function generateUniqueId() {
  return `seal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// 开始编辑签章
function handleStartEdit() {
  if (!currentDocumentSeals.value || currentDocumentSeals.value.length === 0) {
    proxy.$modal.msgWarning('当前文档没有签章数据');
    return;
  }
  
  isEditMode.value = true;
  
  // 保存原始位置
  originalSeals.value = JSON.parse(JSON.stringify(currentDocumentSeals.value));
  
  // 将所有章默认留在 PDF 上（location 设为 'left'），并添加唯一ID和编辑标志
  editingSeals.value = currentDocumentSeals.value.map((seal, index) => ({
    ...seal,
    index,
    uniqueId: seal.uniqueId || generateUniqueId(), // 确保每个章都有唯一ID
    location: 'right', // 必须设为 left 才能在不拖动的情况下点击保存
    isEditedCoordinates: false, // 初始化编辑标志为 false
    saved: false
  }));
  
  placedSeals.value = [];
}

// 获取鼠标在图片的位置
function getMouse(e) {
  mouseX = e.offsetX;
  mouseY = e.offsetY;
}

// 开始拖动签章
function handleDragstart(index, e) {
  signImg = e.target.parentNode;
  currentDragIndex = index;
  
  
  if (signImg.style['z-index'] !== '') {
    signImg.style['zIndex'] = 1000;
    ++zIndex;
    if (proxy.$refs['previewRef']) {
      proxy.$refs['previewRef'].style['zIndex'] = 999;
    }
  }
}

// 拖动元素在目标元素区域中拖动
function handleDragover(e) {
  e.preventDefault();
}

// 鼠标放下的事件
function handleDrop(e) {
  e.preventDefault();
  
  // 印章尺寸
  const sealWidth = 157;
  const sealHeight = 158;
  // PDF页面尺寸
  const pageWidth = 794;
  const pageHeight = 1123;
  
  // 计算拖拽位置
  // 使用 getBoundingClientRect 获取容器相对于视口的坐标，确保计算基准始终是容器左上角
  const rect = proxy.$refs['previewRef'].getBoundingClientRect();
  let top = e.clientY - rect.top - mouseY;
  let left = e.clientX - rect.left - mouseX;
  
  // 边界检测和修正
  // 左边界检测
  if (left < 0) {
    left = 0;
  }
  // 右边界检测
  if (left + sealWidth > pageWidth) {
    left = pageWidth - sealWidth;
  }
  // 上边界检测
  if (top < 0) {
    top = 0;
  }
  // 下边界检测 - 需要考虑多页情况
  const currentPage = Math.ceil((top + sealHeight) / pageHeight);
  const pageBottom = currentPage * pageHeight;
  if (top + sealHeight > pageBottom) {
    top = pageBottom - sealHeight;
  }
  
  // 找到当前拖动的章 - 使用更精确的查找方式
  const sealIndex = editingSeals.value.findIndex(s => s.index === currentDragIndex);
  if (sealIndex === -1) {
    console.error('未找到拖动的章，currentDragIndex:', currentDragIndex);
    return;
  }
  
  // 更新DOM元素的样式
  const newZIndex = zIndex < 3 ? 3 : zIndex;
  const style = `position: absolute;top: ${top}px;left: ${left}px;z-index:${newZIndex};`;
  if (signImg) {
    signImg.style = style;
  }
  
  // 使用修正后的top值计算页码
  let pageNum = Math.ceil((top + 1) / pageHeight);
  if (pageNum < 1) pageNum = 1;
  
  // 计算 bottom: 章在当前页内距离页面顶部的距离
  let bottom = 0;
  if (pageNum > 1) {
    bottom = top % pageHeight;  // 第2页及以后: 页内偏移(距离当前页顶部)
  } else {
    bottom = top;  // 第1页: 就是top值(距离第1页顶部)
  }
  
  
  
  // 更新章的位置信息，并将 location 改为 'left'（移动到PDF上）
  // 使用Vue.set或直接替换对象来确保响应式更新
  const updatedSeal = {
    ...editingSeals.value[sealIndex],
    top,
    left,
    pageNum,
    bottom,
    location: 'left',
    isEditedCoordinates: true, // 拖动后设为 true
    saved: false // 位置改变后需要重新保存
  };
  
  // 直接替换数组中的对象，确保Vue能正确检测到变化
  editingSeals.value.splice(sealIndex, 1, updatedSeal);
  
  // 重置拖拽层的z-index
  if (proxy.$refs['previewRef']) {
    proxy.$refs['previewRef'].style['zIndex'] = 2;
  }
  
  // 重置signImg的z-index，避免层级问题
  if (signImg) {
    signImg.style['zIndex'] = newZIndex;
  }
}

// 保存单个签章位置
function handleSaveSeal(sealIndex) {
  // 找到当前保存的章
  const seal = editingSeals.value.find(s => s.index === sealIndex);
  if (!seal) {
    proxy.$modal.msgWarning('章信息不存在');
    return;
  }
  
  // 检查章是否已放置在PDF上
  if (seal.location !== 'left') {
    proxy.$modal.msgWarning('请先将签章拖动到PDF上');
    return;
  }
  
  if ((!seal.left && seal.left !== 0) || (!seal.top && seal.top !== 0)) {
    proxy.$modal.msgWarning('请先将签章拖动到PDF上');
    return;
  }
  
  // 获取当前文档的 positionData（所有章的数组）
  const currentDocument = taskList.value[currentIndex.value];
  if (!currentDocument || !currentDocument.id) {
    proxy.$modal.msgError('文档信息不存在');
    return;
  }
  
  // 解析现有的 positionData
  let positionDataArray = [];
  if (currentDocument.positionData) {
    try {
      positionDataArray = JSON.parse(currentDocument.positionData);
    } catch (e) {
      console.error('解析 positionData 失败:', e);
      positionDataArray = [];
    }
  }
  
  // 如果 positionData 为空，使用 currentDocumentSeals
  if (positionDataArray.length === 0 && currentDocumentSeals.value) {
    positionDataArray = JSON.parse(JSON.stringify(currentDocumentSeals.value));
  }
  
  // 找到当前保存的章在数组中的位置
  // 通常 positionData 数组的索引对应章的 index，直接使用 sealIndex
  // 但如果数组中有 index 属性，优先匹配 index
  let targetIndex = sealIndex;
  const sealArrayIndex = positionDataArray.findIndex((item, idx) => {
    if (item.index !== undefined) {
      return item.index === sealIndex;
    }
    return idx === sealIndex;
  });
  
  if (sealArrayIndex !== -1) {
    targetIndex = sealArrayIndex;
  }
  
  // 确保数组有足够的长度
  while (positionDataArray.length <= targetIndex) {
    positionDataArray.push({});
  }
  
  // 更新该章的位置信息，保留其他字段不变
  const updatedSeal = {
    ...positionDataArray[targetIndex],
    left: seal.left,
    top: seal.top,
    pageNum: seal.pageNum,
    bottom: seal.bottom,
    signPic: seal.signPic || positionDataArray[targetIndex].signPic,
    // 保留其他原有字段
  };
  
  positionDataArray[targetIndex] = updatedSeal;
  
  // 重要：同步所有章的 isEditedCoordinates 状态到 positionDataArray 中
  // 逻辑：(是当前正在保存的章 OR 之前已经保存过的章) AND 确实拖动过
  editingSeals.value.forEach(s => {
    let tIdx = positionDataArray.findIndex((item, idx) => {
      if (item.index !== undefined) return item.index === s.index;
      return idx === s.index;
    });
    if (tIdx !== -1) {
      const isCurrentSaving = s.index === sealIndex;
      const wasSaved = s.saved === true;
      const wasDragged = s.isEditedCoordinates === true;
      
      positionDataArray[tIdx].isEditedCoordinates = (isCurrentSaving || wasSaved) && wasDragged;
    }
  });
  
  // 调用接口保存
  const req = {
    id: currentDocument.id,
    positionData: JSON.stringify(positionDataArray)
  };
  
  updateWithCoordinate(req).then(res => {
    seal.saved = true;
    proxy.$modal.msgSuccess('签章位置已保存');
    
    // 更新 currentDocumentSeals 中对应章的数据
    if (currentDocumentSeals.value && currentDocumentSeals.value[targetIndex]) {
      currentDocumentSeals.value[targetIndex] = { ...updatedSeal };
    }
    
    // 更新 taskList 中对应文档的 positionData
    taskList.value[currentIndex.value].positionData = JSON.stringify(positionDataArray);
  }).catch(err => {
    proxy.$modal.msgError('保存失败');
    console.error('保存失败:', err);
  });
}

// 取消单个签章（将PDF上的章移回右侧）
function handleCancelSeal(sealIndex) {
  const sealIndexInArray = editingSeals.value.findIndex(s => s.index === sealIndex);
  if (sealIndexInArray === -1) {
    proxy.$modal.msgWarning('章信息不存在');
    return;
  }
  
  const seal = editingSeals.value[sealIndexInArray];
  
  // 如果章在PDF上（location === 'left'），将其移回右侧
  if (seal.location === 'left') {
    editingSeals.value[sealIndexInArray] = {
      ...seal,
      location: 'right',
      saved: false,
      // 清除位置信息
      left: undefined,
      top: undefined,
      pageNum: undefined,
      bottom: undefined
    };
  } 
}

// 取消编辑
function handleCancelEdit() {
  proxy.$modal.confirm('确认取消编辑？签章将恢复到原始位置').then(() => {
    isEditMode.value = false;
    
    // 恢复原始位置
    currentDocumentSeals.value = JSON.parse(JSON.stringify(originalSeals.value));
    
    // 重新解析 positionData，更新 placedSeals（章回到PDF上的原始位置）
    placedSeals.value = originalSeals.value.map((seal, index) => ({
      ...seal,
      index,
      location: 'left',
      left: seal.left || 0,
      top: seal.top || 0,
      signPic: seal.signPic || '',
      pageNum: seal.pageNum || 1,
      bottom: seal.bottom || 0
    }));
    
    // 清空编辑相关状态
    editingSeals.value = [];
    originalSeals.value = [];
    
    proxy.$modal.msgInfo('已取消编辑');
  }).catch(() => {
    // 用户取消了确认对话框
  });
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
  justify-content: flex-start;
  align-items: flex-start;
  gap: 20px;
}

.template-preview {
  position: relative;
  width: 794px;
  min-height: 1123px;
  
  .template-preview-content {
    width: 794px;
    min-height: 1123px;
  }
  
  .template-preview-sign-area {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 2;
    pointer-events: auto;
  }
  
  .placed-seal-item {
    width: 157px;
    height: 158px;
    cursor: move;
    
    .seal-img {
      width: 100%;
      height: 100%;
      display: block;
    }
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

.seal-edit-panel {
  width: 250px;
  flex-shrink: 0;
  
  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    padding-bottom: 10px;
    border-bottom: 1px solid #e4e7ed;
    
    .panel-title {
      font-size: 16px;
      font-weight: bold;
      color: #303133;
    }
  }
  
  .edit-button-wrapper {
    margin-bottom: 15px;
  }
  
  .seal-list {
    .seal-item-wrapper {
      margin-bottom: 15px;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 10px;
      border: 1px solid #e4e7ed;
      border-radius: 4px;
      background-color: #f5f7fa;
      
      .seal-item {
        width: 157px;
        height: 158px;
        cursor: move;
        margin-bottom: 10px;
        background-color: #fff;
        border: 1px dashed #dcdfe6;
        display: flex;
        align-items: center;
        justify-content: center;
        
        &:hover {
          border-color: #409eff;
        }
        
        .seal-img {
          max-width: 100%;
          max-height: 100%;
          display: block;
        }
      }
      
      .seal-actions {
        display: flex;
        gap: 10px;
        width: 100%;
        justify-content: center;
        
        .el-button {
          flex: 1;
          max-width: 80px;
        }
      }
    }
  }
}
</style>

