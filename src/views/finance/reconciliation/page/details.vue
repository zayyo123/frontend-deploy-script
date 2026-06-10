<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="100px"
    >
      <el-form-item label="资产包名称" prop="assetManageId">
        <el-select
          v-model="queryParams.assetManageId"
          placeholder="请选择资产包"
          clearable
          filterable
          @clear="handleClearAssetManageId"
          style="width: 280px"
        >
          <el-option
            v-for="item in packageOpts"
            :key="item.assetManageId"
            :label="item.packageName"
            :value="item.assetManageId"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="银行流水号" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          placeholder="请输入银行流水号"
          clearable
          style="width: 280px"
        />
      </el-form-item>
      <el-form-item label="还款时间" prop="repaymentTime">
        <el-date-picker
          v-model="queryParams.repaymentTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 280px"
        />
      </el-form-item>
      <el-form-item label="还款金额" prop="repaymentMoney">
        <div style="display: flex; gap: 4px; width: 280px">
          <el-input-number
            v-model="queryParams.repaymentMoneyStart"
            :controls="false"
            :precision="2"
            placeholder="最小值"
            style="width: 50%"
          />
          <span style="line-height: 32px">-</span>
          <el-input-number
            v-model="queryParams.repaymentMoneyEnd"
            :controls="false"
            :precision="2"
            placeholder="最大值"
            style="width: 50%"
          />
        </div>
      </el-form-item>
    </el-form>
    <div class="text-center mb8">
      <el-button
        type="primary"
        icon="Search"
        @click="handleQuery"
        :loading="loading"
        >搜索</el-button
      >
      <el-button icon="Refresh" @click="resetQuery" :loading="loading"
        >重置</el-button
      >
    </div>
    <!-- 左侧是详情数据操作，右侧进入当前资产包月份下的调账记录。 -->
    <div class="mb8 action-bar">
      <div>
        <el-button
          type="primary"
          plain
          :loading="updateLoading"
          @click="handleUpdate"
          >更新</el-button
        >
        <el-button
          type="primary"
          plain
          :loading="exportLoading"
          @click="handleExport"
          >导出</el-button
        >
      </div>
      <el-button
        type="warning"
        @click="handleOffsetRecord"
        >调账记录</el-button
      >
    </div>

    <el-table v-loading="loading" :data="dataList" :max-height="tableMaxHeight">
      <el-table-column
        label="资产包名称"
        align="center"
        min-width="160"
        prop="packageName"
      />
      <el-table-column
        label="银行流水号"
        align="center"
        min-width="160"
        prop="orderNo"
      />
      <el-table-column
        label="还款人"
        align="center"
        min-width="120"
        prop="transferorName"
      />
      <el-table-column
        label="还款时间"
        align="center"
        min-width="160"
        prop="repaymentTime"
      />
      <el-table-column
        label="还款金额"
        align="center"
        min-width="120"
        prop="repaymentMoney"
      >
        <template #default="{ row }">{{
          numFilter(row.repaymentMoney)
        }}</template>
      </el-table-column>
      <el-table-column
        label="还款账号"
        align="center"
        min-width="180"
        prop="bankCardNumber"
      />
      <el-table-column
        label="入账清分账号"
        align="center"
        min-width="180"
        prop="creditClearAccNo"
      />
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
    <OffsetRecordDrawer ref="offsetRecordDrawerRef" />
  </div>
</template>

<script setup name="ReconciliationDetails">
import {
  packageOptions,
  assetPackageRepaymentDetailList,
  updateAssetPackageRepayment,
} from "@/api/finance/offsetEntry";
import { numFilter } from "@/utils/common";
import OffsetRecordDrawer from "../drawer/offsetRecordDrawer.vue";

const { proxy } = getCurrentInstance();
const route = useRoute();
const loading = ref(false);
const updateLoading = ref(false);
const exportLoading = ref(false);
const dataList = ref([]);
const total = ref(0);
const packageOpts = ref([]);
const tableMaxHeight = ref(600);
const offsetRecordDrawerRef = ref(null);
// 从列表页进入时携带资产包和月份，详情页默认锁定该上下文查询。
const routeAssetManageId = route.params.assetManageId;
const routeStatMonth = route.query.statMonth;

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  assetManageId: Number(routeAssetManageId) || undefined,
  statMonth: routeStatMonth || undefined,
  orderNo: undefined,
  repaymentTime: undefined,
  repaymentMoneyStart: undefined,
  repaymentMoneyEnd: undefined,
});

function handleClearAssetManageId() {
  queryParams.value.assetManageId = Number(routeAssetManageId) || undefined;
}

// 查询明细前把日期范围拆成接口需要的开始/结束日期字段。
function getList() {
  const params = { ...queryParams.value };
  if (params.repaymentTime?.length === 2) {
    params.repaymentTimeStart = params.repaymentTime[0];
    params.repaymentTimeEnd = params.repaymentTime[1];
  }
  delete params.repaymentTime;
  loading.value = true;
  assetPackageRepaymentDetailList(params)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => (loading.value = false));
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value.pageNum = 1;
  queryParams.value.assetManageId = Number(routeAssetManageId) || undefined;
  queryParams.value.statMonth = routeStatMonth || undefined;
  getList();
}

function handleUpdate() {
  updateLoading.value = true;
  updateAssetPackageRepayment({
    assetManageId: queryParams.value.assetManageId,
    statMonth: queryParams.value.statMonth,
  })
    .then(() => {
      proxy.$modal.msgSuccess("更新成功");
      getList();
    })
    .finally(() => (updateLoading.value = false));
}

// 导出与列表查询使用同一套条件转换，保证导出结果与当前筛选一致。
function handleExport() {
  const params = { ...queryParams.value };
  if (params.repaymentTime?.length === 2) {
    params.repaymentTimeStart = params.repaymentTime[0];
    params.repaymentTimeEnd = params.repaymentTime[1];
  }
  delete params.repaymentTime;
  exportLoading.value = true;
  proxy
    .download(
      "/caseManage/assetPackageRepayment/detail/export",
      params,
      `对账详情_${Date.now()}.xlsx`,
    )
    .finally(() => (exportLoading.value = false));
}

function handleOffsetRecord() {
  if (!queryParams.value.assetManageId) {
    proxy.$modal.msgWarning("请选择资产包");
    return;
  }
  const currentPackageName =
    dataList.value.find((item) => item.assetManageId === queryParams.value.assetManageId)
      ?.packageName ||
    packageOpts.value.find((item) => item.assetManageId === queryParams.value.assetManageId)
      ?.packageName;
  offsetRecordDrawerRef.value?.openDrawer?.(
    queryParams.value.assetManageId,
    queryParams.value.statMonth,
    currentPackageName,
  );
}

// 表格高度随窗口变化重新计算，减少页面底部滚动和分页遮挡。
function calcTableHeight() {
  tableMaxHeight.value = window.innerHeight - 320;
}

packageOptions().then((res) => (packageOpts.value = res.data || []));

onMounted(() => {
  calcTableHeight();
  window.addEventListener("resize", calcTableHeight);
});
onBeforeUnmount(() => window.removeEventListener("resize", calcTableHeight));

getList();
</script>

<style scoped lang="scss">
.action-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
