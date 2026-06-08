<template>
  <el-drawer
    v-model="drawerVisible"
    title="调账记录"
    size="1200px"
    destroy-on-close
  >
    <div class="toolbar">
      <el-button
        type="warning"
        plain
        icon="Download"
        :loading="exportLoading"
        @click="handleExport"
      >
        导出
      </el-button>
    </div>
    <el-table v-loading="loading" :data="sourceList" border max-height="60vh">
      <el-table-column
        label="冲账编号"
        prop="offsetNo"
        min-width="180"
        align="center"
      />
      <el-table-column
        label="冲账时间"
        prop="operationTime"
        min-width="180"
        align="center"
      />
      <el-table-column
        label="关联账单ID"
        prop="relatedBillId"
        min-width="140"
        align="center"
      />
      <el-table-column
        label="关联交易流水号"
        min-width="180"
        align="center"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          {{ getFirstValue(row, relatedTransactionNoKeys) || "-" }}
        </template>
      </el-table-column>
      <el-table-column
        label="关联资产包名称"
        prop="packageName"
        min-width="180"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        label="案件ID"
        prop="caseId"
        min-width="120"
        align="center"
      />
      <el-table-column
        label="债务人姓名"
        prop="debtorName"
        min-width="120"
        align="center"
      />
      <el-table-column
        label="冲账类型"
        prop="offsetTypeName"
        min-width="120"
        align="center"
      />
      <el-table-column
        label="冲账前金额"
        prop="beforeAmount"
        min-width="120"
        align="center"
      >
        <template #default="{ row }">
          {{ numFilter(row.beforeAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="冲账金额"
        prop="offsetAmount"
        min-width="120"
        align="center"
      >
        <template #default="{ row }">
          {{ numFilter(row.offsetAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="冲账后金额"
        prop="afterAmount"
        min-width="120"
        align="center"
      >
        <template #default="{ row }">
          {{ numFilter(row.afterAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="实际冲账月份"
        min-width="140"
        align="center"
      >
        <template #default="{ row }">
          {{ formatMonthValue(getFirstValue(row, actualOffsetMonthKeys)) || "-" }}
        </template>
      </el-table-column>
      <el-table-column
        label="冲账原因"
        prop="reason"
        min-width="220"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        label="操作人"
        prop="operatorName"
        min-width="100"
        align="center"
      />
      <el-table-column
        label="操作时间"
        prop="operationTime"
        min-width="180"
        align="center"
      />
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </el-drawer>
</template>

<script setup name="InvestmentDataAmountDrawer">
import {  ref } from "vue";
import { offsetList } from "@/api/investorMgmt/investmentData.js";
const { proxy } = getCurrentInstance();
// 抽屉展示状态及列表加载状态。
const drawerVisible = ref(false);
const loading = ref(false);
// 导出按钮加载态，避免重复点击触发多次导出。
const exportLoading = ref(false);
const total = ref(0);
const sourceList = ref([]);
// 记录当前弹窗上下文，供分页和导出复用同一查询条件。
const currentAssetManageId = ref("");
const currentStatMonth = ref("");
const relatedTransactionNoKeys = [
  "relatedTransactionNo",
  "relatedOrderNo",
  "transactionNo",
  "transactionFlowNo",
  "orderNo",
  "serialNumber",
];
const actualOffsetMonthKeys = [
  "actualOffsetMonth",
  "actualWriteOffMonth",
  "offsetMonth",
  "operationMonth",
  "offsetTime",
  "operationTime",
];

// 分页参数（由分页组件双向绑定）。
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

function getFirstValue(row, keys) {
  const matchedKey = keys.find(
    (key) => row?.[key] !== null && row?.[key] !== undefined && row?.[key] !== "",
  );

  return matchedKey ? row[matchedKey] : "";
}

function formatMonthValue(value) {
  if (!value) {
    return "";
  }

  const text = String(value).trim();
  return /^\d{4}[-/]\d{2}/.test(text) ? text.slice(0, 7) : text;
}

// 组装查询参数：
// 1) 带上资产包 ID；
// 2) 若选择了月份，则转成当月起止时间，查询该月调账记录。
function getRequestParams(assetManageId, statMonth) {
  const req = JSON.parse(JSON.stringify(queryParams.value))
  req.assetManageId=assetManageId
  if (statMonth) {
    const [year, month] = statMonth.split('-').map(Number)
    const lastDay = new Date(year, month, 0).getDate()
    req.offsetTime1 = `${statMonth}-01 00:00:00`
    req.offsetTime2 = `${statMonth}-${String(lastDay).padStart(2, '0')} 23:59:59`
  }
  return req;
}

// 获取调账记录列表，默认使用当前弹窗上下文参数。
function getList(assetManageId = currentAssetManageId.value, statMonth = currentStatMonth.value) {
  loading.value = true;
  const req = getRequestParams(assetManageId, statMonth);
  offsetList(req).then((res) => {
    const list = res?.rows ?? res?.data ?? [];
    sourceList.value = Array.isArray(list) ? list : [list];
    total.value = res.total
  }).finally(()=>{
    loading.value = false;

  })
}

// 导出当前条件下的调账记录。
function handleExport() {
  if (!currentAssetManageId.value) {
    return;
  }
  exportLoading.value = true;
  const req = getRequestParams(currentAssetManageId.value, currentStatMonth.value);
  proxy
    ?.downloadforjson(
      "/caseManage/financial/bill/offset/export",
      req,
      `调账记录_${currentStatMonth.value || +new Date()}.xlsx`,
    )
    .finally(() => {
      exportLoading.value = false;
    });
}

// 打开弹窗入口：
// 重置分页并保存上下文参数，然后拉取第一页数据。
async function openDrawer(assetManageId, statMonth) {
  loading.value = true;
  currentAssetManageId.value = assetManageId;
  currentStatMonth.value = statMonth;
  queryParams.value.pageNum = 1;
  queryParams.value.pageSize = 10;
  drawerVisible.value = true;
  getList();

}

// 暴露给父组件调用的方法。
defineExpose({ openDrawer });
</script>
<style scoped lang="scss">
.toolbar {
  margin-bottom: 12px;
}
</style>
