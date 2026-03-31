<template>
  <div class="app-container">
    <el-form :model="queryParams" :inline="true">
      <el-form-item label="机构名称：">
        <el-input
          v-model="queryParams.teamName"
          placeholder="请输入机构名称"
          clearable
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item label="日期：">
        <el-date-picker
          v-model="queryParams.settlementMonth"
          type="month"
          placeholder="请选择年月"
          format="YYYY-MM"
          value-format="YYYY-MM"
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 状态筛选 Tab -->
    <div class="mb10">
      <el-radio-group v-model="queryParams.status" @change="handleStatusChange">
        <el-radio-button :value="1"
          >待发送({{ statusCount.toSendCount }})</el-radio-button
        >
        <el-radio-button :value="2"
          >待机构确认({{ statusCount.waitConfirmCount }})</el-radio-button
        >
        <el-radio-button :value="3"
          >待机构上传({{ statusCount.waitUploadCount }})</el-radio-button
        >
        <el-radio-button :value="4"
          >机构已上传({{ statusCount.uploadedCount }})</el-radio-button
        >
        <el-radio-button :value="5"
          >已结算({{ statusCount.settledCount }})</el-radio-button
        >
        <el-radio-button :value="6"
          >机构异议({{ statusCount.objectionCount }})</el-radio-button
        >
        <el-radio-button :value="7"
          >待机构重新上传({{ statusCount.waitReuploadCount }})</el-radio-button
        >
      </el-radio-group>
    </div>

    <!-- 操作按钮 -->
    <div class="action-buttons">
      <div class="left-buttons">
        <el-button
          v-hasPermi="['serviceFee:settlementData:send']"
          type="primary"
          :disabled="selectedRows.length === 0"
          @click="handleBatchSend"
        >
          批量发送结算数据
        </el-button>
      </div>
      <div class="right-buttons">
        <el-button
          v-hasPermi="['serviceFee:settlementData:download']"
          type="primary"
          :disabled="selectedRows.length === 0"
          @click="handleBatchDownload"
        >
          批量下载结算文件
        </el-button>
        <el-button
          v-hasPermi="['serviceFee:settlementData:emailLog']"
          type="primary"
          @click="handleEmailLog"
          >邮件发送记录</el-button
        >
      </div>
    </div>

    <!-- 表格 -->
    <el-table
      v-loading="loading"
      :data="tableData"
      stripe
      style="width: 100%"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column
        prop="teamName"
        label="机构名称"
        min-width="150"
        align="center"
      />
      <el-table-column
        prop="teamId"
        label="机构ID"
        width="100"
        align="center"
      />
      <el-table-column
        prop="settlementMonth"
        label="日期"
        width="120"
        align="center"
      />
      <el-table-column
        prop="settlementDate"
        label="结算日"
        width="120"
        align="center"
      />
      <el-table-column
        prop="totalRepaymentCount"
        label="回款笔数"
        width="100"
        align="center"
      />
      <el-table-column
        prop="totalRepaymentMoney"
        label="回款金额"
        width="120"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.totalRepaymentMoney || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        prop="totalServiceFee"
        label="服务费"
        width="120"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.totalServiceFee || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        prop="createTime"
        label="生成时间"
        width="180"
        align="center"
      />
      <el-table-column
        prop="awardItemCount"
        label="奖惩项"
        width="100"
        align="center"
      >
        <template #default="{ row }">
          <el-button
            type="primary"
            :disabled="!checkPermi(['serviceFee:settlementData:award'])"
            link
            @click="handleViewAward(row)"
          >
            {{ (row.awardItemCount || 0) + "项" }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="120" align="center">
        <template #default="{ row }">
          <template v-if="row.status === '机构异议'">
            <el-button
              type="primary"
              :disabled="!checkPermi(['serviceFee:settlementData:objection'])"
              link
              @click="handleViewObjection(row)"
            >
              机构异议
            </el-button>
          </template>
          <template v-else>
            {{ row.status }}
          </template>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="240" fixed="right">
        <template #default="{ row }">
          <template v-for="btn in getStatusButtons(row.status)" :key="btn.text">
            <el-button
              :type="btn.type || 'primary'"
              :link="true"
              @click="btn.handler(row)"
            >
              {{ btn.text }}
            </el-button>
          </template>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <pagination
      v-show="total > 0"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      :total="total"
      @pagination="getList"
    />

    <!-- 奖惩项抽屉 -->
    <AwardDrawer ref="awardDrawerRef" @success="handleAwardSuccess" />

    <!-- 邮件发送记录抽屉 -->
    <EmailLogDrawer ref="emailLogDrawerRef" />

    <!-- 确认结算抽屉 -->
    <ConfirmSettlementDrawer
      ref="confirmSettlementDrawerRef"
      @success="getList"
    />

    <!-- 驳回上传抽屉 -->
    <RejectUploadDrawer ref="rejectUploadDrawerRef" @success="getList" />

    <!-- 查看文件抽屉 -->
    <ViewFileDrawer ref="viewFileDrawerRef" />

    <!-- 去修正抽屉 -->
    <FixDrawer ref="fixDrawerRef" @success="getList" />

    <!-- 机构异议弹窗 -->
    <ObjectionDialog ref="objectionDialogRef" />
  </div>
</template>

<script setup name="SettlementData">
import { checkPermi } from "@/utils/permission";
import { ref, reactive, getCurrentInstance } from "vue";
import { useRouter } from "vue-router";
import { ElLoading } from "element-plus";
import {
  settlementOrdersList,
  countSettlementStatus,
  sendSettlement,
  downloadSettlementFiles,
} from "@/api/serviceFee/settlementData";
import Pagination from "@/components/Pagination";
import AwardDrawer from "./drawer/awardDrawer.vue";
import EmailLogDrawer from "./drawer/emailLogDrawer.vue";
import ConfirmSettlementDrawer from "./drawer/confirmSettlementDrawer.vue";
import RejectUploadDrawer from "./drawer/rejectUploadDrawer.vue";
import ViewFileDrawer from "./drawer/viewFileDrawer.vue";
import FixDrawer from "./drawer/fixDrawer.vue";
import ObjectionDialog from "./dialog/objectionDialog.vue";

const { proxy } = getCurrentInstance();
const router = useRouter();

// 奖惩抽屉引用
const awardDrawerRef = ref(null);
// 邮件发送记录抽屉引用
const emailLogDrawerRef = ref(null);
// 确认结算抽屉引用
const confirmSettlementDrawerRef = ref(null);
// 驳回上传抽屉引用
const rejectUploadDrawerRef = ref(null);
// 查看文件抽屉引用
const viewFileDrawerRef = ref(null);
// 去修正抽屉引用
const fixDrawerRef = ref(null);
// 机构异议弹窗引用
const objectionDialogRef = ref(null);

const loading = ref(false);
const tableData = ref([]);
const total = ref(0);
const selectedRows = ref([]); // 选中的行数据

// 各状态数量
const statusCount = ref({
  toSendCount: 0,
  waitConfirmCount: 0,
  waitUploadCount: 0,
  uploadedCount: 0,
  settledCount: 0,
  objectionCount: 0,
  waitReuploadCount: 0,
});

const queryParams = reactive({
  teamName: undefined,
  settlementMonth: undefined,
  status: 1,
  pageNum: 1,
  pageSize: 20,
});

// 获取列表数据
function getList() {
  loading.value = true;
  console.log(queryParams);
  settlementOrdersList(queryParams)
    .then((res) => {
      if (res.code === 200) {
        tableData.value = res.rows || [];
        total.value = res.total || 0;
      }
    })
    .finally(() => {
      loading.value = false;
    });
}

// 获取各状态数量
function getStatusCount() {
  const params = {
    teamName: queryParams.teamName,
    settlementMonth: queryParams.settlementMonth,
  };
  countSettlementStatus(params).then((res) => {
    if (res.code === 200 && res.data) {
      statusCount.value = res.data;
    }
  });
}

// 查询
function handleQuery() {
  queryParams.pageNum = 1;
  getList();
  getStatusCount();
}

// 重置
function handleReset() {
  queryParams.teamName = undefined;
  queryParams.settlementMonth = undefined;
  queryParams.status = 1;
  queryParams.pageNum = 1;
  getList();
  getStatusCount();
}

// 状态切换
function handleStatusChange() {
  queryParams.pageNum = 1;
  getList();
}

// 获取状态对应的操作按钮配置
function getStatusButtons(status) {
  const buttonConfigs = {
    待发送: [
      {
        text: "发送",
        handler: handleSend,
        permission: "serviceFee:settlementData:send",
      },
      {
        text: "查看文件",
        handler: handleViewFile,
        permission: "serviceFee:settlementData:checkFile",
      },
      {
        text: "去修正",
        handler: handleFix,
        permission: "serviceFee:settlementData:correct",
      },
    ],
    待机构确认: [
      {
        text: "查看文件",
        handler: handleViewFile,
        permission: "serviceFee:settlementData:checkFile",
      },
    ],
    待机构上传: [
      {
        text: "查看文件",
        handler: handleViewFile,
        permission: "serviceFee:settlementData:checkFile",
      },
    ],
    机构已上传: [
      {
        text: "驳回上传",
        handler: handleReject,
        permission: "serviceFee:settlementData:rejectUpload",
      },
      {
        text: "确认结算",
        handler: handleConfirmSettlement,
        permission: "serviceFee:settlementData:confirmSettlement",
      },
      {
        text: "查看文件",
        handler: handleViewFile,
        permission: "serviceFee:settlementData:checkFile",
      },
    ],
    已结算: [
      {
        text: "查看文件",
        handler: handleViewFile,
        permission: "serviceFee:settlementData:checkFile",
      },
    ],
    机构异议: [
      {
        text: "发送",
        handler: handleSend,
        permission: "serviceFee:settlementData:send",
      },
      {
        text: "查看文件",
        handler: handleViewFile,
        permission: "serviceFee:settlementData:checkFile",
      },
      {
        text: "去修正",
        handler: handleFix,
        permission: "serviceFee:settlementData:correct",
      },
    ],
    待机构重新上传: [
      {
        text: "查看文件",
        handler: handleViewFile,
        permission: "serviceFee:settlementData:checkFile",
      },
    ],
  };

  const buttons = buttonConfigs[status] || [];

  // 根据权限过滤按钮
  return buttons.filter((btn) => {
    if (!btn.permission) return true;
    return checkPermi([btn.permission]);
  });
}

// 表格选择变化
function handleSelectionChange(selection) {
  selectedRows.value = selection;
}

// 发送
function handleSend(row) {
  proxy.$modal
    .confirm("确认发送服务费确认函给处置机构吗", "发送确认")
    .then(() => {
      return sendSettlement({ ids: [row.id] });
    })
    .then(() => {
      proxy.$modal.msgSuccess("发送成功");
      getList();
      getStatusCount();
    })
    .catch(() => {});
}

// 批量发送
function handleBatchSend() {
  const ids = selectedRows.value.map((row) => row.id);
  proxy.$modal
    .confirm(`确认发送 服务费确认函 给处置机构吗`, "发送确认")
    .then(() => {
      return sendSettlement({ ids });
    })
    .then(() => {
      proxy.$modal.msgSuccess("发送成功");
      getList();
      getStatusCount();
    })
    .catch(() => {});
}

// 批量下载结算文件
function handleBatchDownload() {
  const ids = selectedRows.value.map((row) => row.id);
  const loadingInstance = ElLoading.service({
    text: "正在处理，请稍候...",
    background: "rgba(0, 0, 0, 0.7)",
  });

  downloadSettlementFiles({ ids })
    .then(() => {
      loadingInstance.close();
      proxy.$modal
        .confirm("请到操作日志-结算文件导出下载文件", "导出文件", {
          confirmButtonText: "去下载",
          cancelButtonText: "确认",
          type: "success",
        })
        .then(() => {
          router.push("/operate/exportLogSys");
        })
        .catch(() => {});
    })
    .catch(() => {
      loadingInstance.close();
    });
}

// 查看奖惩项
function handleViewAward(row) {
  awardDrawerRef.value?.show(row.id);
}

// 邮件发送记录
function handleEmailLog() {
  emailLogDrawerRef.value?.show();
}

// 查看文件
function handleViewFile(row) {
  viewFileDrawerRef.value?.show(row.id);
}

// 确认结算
function handleConfirmSettlement(row) {
  confirmSettlementDrawerRef.value?.show(row.id);
}

// 驳回上传
function handleReject(row) {
  rejectUploadDrawerRef.value?.show(row.id);
}

// 去修正
function handleFix(row) {
  fixDrawerRef.value?.show(row);
}

// 查看机构异议
function handleViewObjection(row) {
  objectionDialogRef.value?.show(row.id);
}

// 初始化加载数据
getList();
getStatusCount();

// 奖惩抽屉成功回调
function handleAwardSuccess() {
  getList();
  getStatusCount();
}
</script>

<style lang="scss" scoped>
.app-container {
  .action-buttons {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
    background: #fff;
    border-radius: 4px;
  }
}
</style>
