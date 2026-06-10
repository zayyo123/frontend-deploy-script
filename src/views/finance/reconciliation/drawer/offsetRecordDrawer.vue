<template>
  <el-drawer
    v-model="drawerVisible"
    :title="drawerTitle"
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
        label="交易流水号"
        prop="orderNo"
        min-width="180"
        align="center"
        show-overflow-tooltip
      />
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
        prop="actualOffsetMonth"
        min-width="140"
        align="center"
      />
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

<script setup name="ReconciliationOffsetRecordDrawer">
import { ref } from "vue";
import { offsetList } from "@/api/investorMgmt/investmentData.js";
import { numFilter } from "@/utils/common";

const { proxy } = getCurrentInstance();
const drawerVisible = ref(false);
const loading = ref(false);
const exportLoading = ref(false);
const total = ref(0);
const sourceList = ref([]);
const currentAssetManageId = ref(undefined);
const currentStatMonth = ref(undefined);
const currentPackageName = ref("");

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

const drawerTitle = computed(() => {
  const name = currentPackageName.value || "-";
  const month = currentStatMonth.value || "-";
  return `调账记录（资产包：${name}，月份：${month}）`;
});

// 根据资产包和月份组装调账记录查询参数；月份会转换成当月起止时间。
function getRequestParams(assetManageId, statMonth) {
  const req = JSON.parse(JSON.stringify(queryParams.value));
  req.assetManageId = assetManageId;
  if (statMonth) {
    const [year, month] = statMonth.split("-").map(Number);
    const lastDay = new Date(year, month, 0).getDate();
    req.offsetTime1 = `${statMonth}-01 00:00:00`;
    req.offsetTime2 = `${statMonth}-${String(lastDay).padStart(2, "0")} 23:59:59`;
  }
  return req;
}

// 调账记录抽屉复用投资数据调账接口，分页时沿用当前打开抽屉的上下文。
function getList(
  assetManageId = currentAssetManageId.value,
  statMonth = currentStatMonth.value,
) {
  loading.value = true;
  const req = getRequestParams(assetManageId, statMonth);
  offsetList(req)
    .then((res) => {
      const list = res?.rows ?? res?.data ?? [];
      sourceList.value = Array.isArray(list) ? list : [list];
      total.value = res?.total ?? 0;
    })
    .finally(() => {
      loading.value = false;
    });
}

// 导出当前资产包和月份下的调账记录。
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

// 父页面打开抽屉时传入资产包、月份和标题信息，先重置分页再查询第一页。
function openDrawer(assetManageId, statMonth, packageName) {
  currentAssetManageId.value = assetManageId;
  currentStatMonth.value = statMonth;
  currentPackageName.value = packageName || "";
  queryParams.value.pageNum = 1;
  queryParams.value.pageSize = 10;
  drawerVisible.value = true;
  getList();
}

defineExpose({ openDrawer });
</script>

<style scoped lang="scss">
.toolbar {
  margin-bottom: 12px;
}
</style>
