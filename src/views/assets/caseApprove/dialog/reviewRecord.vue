<template>
  <el-dialog title="复核记录" v-model="open" width="800px" append-to-body :before-close="cancel">
    <el-table 
      :data="tableData" 
      v-loading="loading"
      style="width: 100%" 
      header-row-class-name="table-header"
    >
      <el-table-column 
        prop="reviewTime" 
        label="复核时间" 
        width="180" 
        align="center" 
      />
      <el-table-column 
        prop="reviewerName" 
        label="复核人" 
        width="120" 
        align="center" 
      />
      <el-table-column 
        prop="reviewContent" 
        label="复核内容" 
        align="center"
      >
        <template #default="{ row }">
          <el-tooltip
            :content="getFullReviewContent(row.reviewContent)"
            placement="top"
            :show-after="200"
            :enterable="false"
          >
            <div class="review-content-wrapper">
              <div class="review-content">
                <div 
                  v-for="(content, index) in parseReviewContent(row.reviewContent)" 
                  :key="index"
                  class="content-line"
                >
                  {{ content }}
                </div>
              </div>
            </div>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页器 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="queryParams.pageNum"
        v-model:page-size="queryParams.pageSize"
        :page-sizes="[10, 20, 30, 50]"
        :total="total"
        background
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="cancel">返回</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
// 导入API接口
import { selectReviewInfo } from "@/api/assets/caseApprove/payment";

const { proxy } = getCurrentInstance();

const props = defineProps({
  getList: { type: Function, default: () => {} }
});

const open = ref(false);
const loading = ref(false);
const total = ref(0);
const currentRow = ref(null);

const data = reactive({
  tableData: [],
  queryParams: {
    pageNum: 1,
    pageSize: 10
  }
});

const { tableData, queryParams } = toRefs(data);

// 获取复核记录列表
function getRecordList() {
  if (!currentRow.value) return;
  
  loading.value = true;
  
  // 构造参数，包含repaymentId和分页参数
  const params = {
    repaymentId: currentRow.value.id, // 使用 id 作为参数
    pageNum: queryParams.value.pageNum, // 当前页码
    pageSize: queryParams.value.pageSize // 每页条数
  };
  
  // 调用 selectReviewInfo 接口
  selectReviewInfo(params).then(res => {
    if (res.code === 200) {
      // 处理返回的数据
      if (res.rows && Array.isArray(res.rows)) {
        // 设置总数据量，用于分页组件
        total.value = res.total || res.rows.length;
        
        // 格式化日期显示
        const formattedData = res.rows.map(item => {
          const newItem = {...item};
          if (newItem.reviewTime) {
            // 转换为更友好的日期格式
            const date = new Date(newItem.reviewTime);
            newItem.reviewTime = date.toLocaleString('zh-CN', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            }).replace(/\//g, '-');
          }
          return newItem;
        });
        
        // 直接使用API返回的当前页数据
        tableData.value = formattedData;
      } else {
        // 如果没有数据
        tableData.value = [];
        total.value = 0;
      }
    } else {
      // 如果请求失败
      tableData.value = [];
      total.value = 0;
      // 显示错误信息
      if (res.msg) {
        proxy.$modal.msgError(res.msg);
      }
    }
  }).catch(error => {
    // 优先使用 error.msg 进行提示
    proxy.$modal.msgError(error.msg || error.message || '获取复核记录失败');
    // 如果接口调用失败，设置空数据
    tableData.value = [];
    total.value = 0;
  }).finally(() => {
    loading.value = false;
  });
}


  // 解析复核内容，支持多行显示
function parseReviewContent(content) {
  if (!content) return [];
  
  // 使用 | 分隔符拆分内容
  const contentArray = content.split('|').filter(item => item.trim());
  
  // 如果内容太长，只显示前三条
  if (contentArray.length > 3) {
    return contentArray.slice(0, 3).concat(['...']);
  }
  
  return contentArray;
}

// 获取完整的复核内容用于tooltip显示
function getFullReviewContent(content) {
  if (!content) return '';
  
  // 使用换行符连接所有内容
  return content.split('|').filter(item => item.trim()).join('\n');
}

  // 判断内容是否太长（超过2条或单条内容超过30个字符）
function isContentTooLong(content) {
  if (!content) return false;
  
  const contentArray = content.split('|').filter(item => item.trim());
  
  // 如果有超过2条内容，或者任意一条内容超过30个字符
  return contentArray.length > 2 || contentArray.some(item => item.length > 30);
}

// 分页大小改变
function handleSizeChange(size) {
  queryParams.value.pageSize = size;
  queryParams.value.pageNum = 1;
  
  // 重新调用API获取数据
  getRecordList();
}

// 当前页改变
function handleCurrentChange(page) {
  queryParams.value.pageNum = page;
  
  // 重新调用API获取数据
  getRecordList();
}


// 打开对话框
function openDialog(row) {
  currentRow.value = row;
  open.value = true;
  
  // 重置分页参数
  queryParams.value.pageNum = 1;
  queryParams.value.pageSize = 10;
  
  // 清空表格数据
  tableData.value = [];
  
  // 获取数据
  if (row && row.id) {
    getRecordList();
  } else {
    proxy.$modal.msgError('无法获取复核记录：缺少有效的repaymentId');
  }
}

// 关闭对话框
function cancel() {
  open.value = false;
  loading.value = false;
  currentRow.value = null;
  tableData.value = [];
  total.value = 0;
}

defineExpose({ openDialog });
</script>

<style scoped>
/* 表格头部样式 */
:deep(.table-header) {
  background-color: #f5f7fa;
}

:deep(.table-header th) {
  background-color: #f5f7fa;
  color: #606266;
  font-weight: 500;
  text-align: center;
}

/* 复核内容容器样式 */
.review-content-wrapper {
  cursor: pointer;
  width: 100%;
}

/* 复核内容样式 */
.review-content {
  line-height: 1.6;
  max-height: 60px;
  overflow: hidden;
}

.content-line {
  margin-bottom: 4px;
  white-space: normal;
  word-break: break-all;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

.content-line:last-child {
  margin-bottom: 0;
}

/* 分页器容器 */
.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  margin-bottom: 10px;
}

/* 底部按钮 */
.dialog-footer {
  text-align: center;
}

/* 表格样式调整 */
:deep(.el-table) {
  font-size: 14px;
}

:deep(.el-table td) {
  padding: 12px 0;
}

:deep(.el-table th) {
  padding: 12px 0;
}

/* 分页器样式 */
:deep(.el-pagination) {
  font-size: 14px;
}

:deep(.el-pagination .el-pagination__total) {
  margin-right: 10px;
}

:deep(.el-pagination .el-pagination__sizes) {
  margin-right: 10px;
}

:deep(.el-pagination .el-pagination__jump) {
  margin-left: 10px;
}

/* Tooltip样式 */
:deep(.el-tooltip__popper) {
  max-width: 400px;
  white-space: pre-line;
}
</style>
