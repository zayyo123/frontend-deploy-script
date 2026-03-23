<template>
  <div class="app-container">
    <!-- 标题 -->
    <div class="page-header">
      <h2 class="page-title">
        月度案件申请（{{ monthInfo.month || '--' }}月份）
        <span class="open-date-info">每月{{ monthInfo.startDay || '--' }}号至{{ monthInfo.endDay || '--' }}号开放申请</span>
      </h2>
    </div>

    <!-- 案件表格 -->
    <div class="case-table-section">
      <h3 class="section-title">案件信息</h3>
      <el-table :data="caseList" border >
        <!-- <el-table-column label="产品" prop="productName" min-width="140" align="center" /> -->
        <el-table-column label="转让方" prop="ownerName" min-width="140" align="center" />
        <el-table-column label="资产包名称" prop="packageName" min-width="140" align="center" />
        <el-table-column label="案件量" prop="requiredCaseCount" width="120" align="center" />
        <el-table-column label="地区" prop="region" min-width="150" align="center" />
        <el-table-column label="剩余本金（件均）" prop="remainingPrincipalAvg" width="150" align="center">
        </el-table-column>
        <el-table-column label="委托金额（件均）" prop="entrustAmountAvg" width="150" align="center">
        </el-table-column>
        <el-table-column label="备注" prop="remark" min-width="200" align="center" show-overflow-tooltip />
      </el-table>
    </div>

    <!-- 催员名 -->
    <div class="upload-section">
      <h3 class="section-title">催员名单</h3>
      <div class="upload-content">
        <div v-if="uploadedFiles.length > 0" class="uploaded-file">
          <div class="file-row">
            <span class="file-label">上传的催员名单表格：</span>
            <div class="file-buttons">
              <el-button v-for="(file, index) in uploadedFiles" :key="file.id" 
                         type="primary" link 
                         @click="handleDownloadFile(file)" 
                         class="download-link">
                <el-icon class="file-icon" :size="16">
                  <Document />
                </el-icon>
                催员名单_{{ index + 1 }}.xlsx
              </el-button>
            </div>
          </div>
        </div>
        <div v-else class="no-file">
          <span class="file-label">上传催员名单表格</span>
          <p class="upload-text">暂无上传文件</p>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="action-buttons">
      <el-button @click="handleCancel">返回</el-button>
    </div>
  </div>
</template>

<script setup name="MonthlyDetail">
import { ref, onMounted, getCurrentInstance } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { getMonthlyCaseAllocationById ,getOpenDateRange,downloadCollectors} from "@/api/assets/casemanage/monthly.js";
import { numFilter, downloadFile } from "@/utils/common";

const router = useRouter();
const route = useRoute();
const { proxy } = getCurrentInstance();

// 响应式数据
const monthInfo = ref({
  month: "",
  startDay: "",
  endDay: ""
});
const caseList = ref([]);
const uploadedFiles = ref([]);

// 初始化页面数据
onMounted(() => {
  // 加载开放日期范围
  loadOpenDateRange();
  
  // 从路由参数获取ID和月份信息
  if (route.params.id) {
    loadDetailData(route.params.id);
  }
  
  // 从query参数获取月份信息用于显示
  if (route.query.month) {
    // 处理月份格式，如2024-09 或 202409
    const monthStr = route.query.month.toString();
    if (monthStr.includes('-')) {
      monthInfo.value.month = monthStr.split('-')[1];
    } else if (monthStr.length >= 6) {
      monthInfo.value.month = monthStr.substring(4, 6);
    } else {
      // 直接是月份数字
      monthInfo.value.month = monthStr;
    }
  }
});

// 加载开放日期范围
function loadOpenDateRange() {
  getOpenDateRange().then((res) => {
    if (res && res.data) {
      monthInfo.value.startDay = res.data.startDay;
      monthInfo.value.endDay = res.data.endDay;
    }
  }).catch((error) => {
    console.error('获取开放日期范围失败:', error);
    // 设置默认值
    monthInfo.value.startDay = '--';
    monthInfo.value.endDay = '--';
  });
}

// 加载详情数据
async function loadDetailData(id) {
  try {
    
    // 调用真实API获取详情数据
    const response = await getMonthlyCaseAllocationById({ id: id });
    
    if (response.code === 200 && response.data) {
      // 更新案件列表数据
      caseList.value = response.data.monthlyCaseAllocations || [];
      uploadedFiles.value = response.data.monthlyAllocationFile || [];
      
      // 从API数据中提取月份信息
      if (response.data.allocationMonth) {
        // allocationMonth格式如"2025-09"，提取月份部分
        const monthPart = response.data.allocationMonth.split('-')[1];
        if (monthPart) {
          monthInfo.value.month = parseInt(monthPart, 10); // 去掉前导0
        }
      }
      
   
    } else {
      console.error('获取详情数据失败:', response.msg);
      // 如果获取失败，设置默认值
      caseList.value = [];
      uploadedFiles.value = [];
    }
  } catch (error) {
    console.error('加载详情数据出错:', error);
    // 出错时设置默认值
    caseList.value = [];
    uploadedFiles.value = [];
  }
}

// 下载文件
function handleDownloadFile(file) {
  downloadCollectors({ id: file.batchId }).then((res) => {
      //数据流下载
      const blob = new Blob([res], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `催员名单_${monthInfo.value.month || 'unknown'}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }).catch((error) => {
      console.error('下载文件出错:', error);
      // proxy.$modal.msgWarning('文件下载失败');
    });
  // if (file.fileUrl) {
  //   const fileName = `催员名单_${monthInfo.value.month || 'unknown'}.xlsx`;
  //   downloadFile(file.fileUrl, fileName);
  //   proxy.$modal.msgSuccess('开始下载文件');
  // } else {
  //   proxy.$modal.msgWarning('文件下载地址不存在');
  // }
}



// 取消操作
function handleCancel() {
  const obj = { path: "/assets/monthlyCase" };
  proxy.$tab.closeOpenPage(obj);
}
</script>

<style lang="scss" scoped>
.app-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #e4e7ed;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 15px;
}

.open-date-info {
  font-size: 16px;
  font-weight: normal;
  color: #409EFF;
  background: #ecf5ff;
  padding: 4px 12px;
  border-radius: 4px;
  border: 1px solid #b3d8ff;
}

.case-table-section {
  margin-bottom: 30px;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 15px 0;
  padding-left: 10px;
  border-left: 4px solid #409EFF;
}

.upload-section {
  margin-bottom: 30px;
}

.upload-content {
  padding: 20px 0;
}

.uploaded-file {
  .file-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .file-label {
    color: #606266;
    font-size: 14px;
    flex-shrink: 0;
    white-space: nowrap;
  }

  .file-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  .download-link {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    padding: 4px 8px;
    
    .file-icon {
      flex-shrink: 0;
    }
    
    &:hover {
      color: #337ecc;
    }
  }
}

.no-file {
  .file-label {
    color: #606266;
    font-size: 14px;
    display: block;
    margin-bottom: 10px;
  }

  .upload-text {
    color: #909399;
    font-size: 14px;
    margin: 0;
  }
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}

:deep(.el-table) {
  .el-table__header-wrapper {
    .el-table__header {
      th {
        background-color: #f5f7fa;
        color: #606266;
        font-weight: bold;
      }
    }
  }
}
</style>

