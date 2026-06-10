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
      <el-form-item label="月份" prop="statMonth">
        <el-date-picker
          v-model="queryParams.statMonth"
          type="month"
          value-format="YYYY-MM"
          placeholder="请选择月份"
          style="width: 280px"
        />
      </el-form-item>
      <el-form-item label="状态" prop="statusList">
        <el-select
          v-model="queryParams.statusList"
          placeholder="请选择状态"
          clearable
          filterable
          multiple
          collapse-tags
          collapse-tags-tooltip
          style="width: 280px"
        >
          <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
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
    <div class="mb8">
      <el-button
        v-hasPermi="['finance:reconciliation:index:update']"
        type="primary"
        plain
        :loading="updateLoading"
        @click="handleUpdate"
        >更新</el-button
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
        label="月份"
        align="center"
        min-width="120"
        prop="statMonth"
      />
      <el-table-column
        label="回款总额（元）"
        align="center"
        min-width="140"
        prop="repaymentAmount"
      >
        <template #default="{ row }">{{
          numFilter(row.repaymentAmount)
        }}</template>
      </el-table-column>
      <!-- 展示当前资产包月份维度的调账汇总金额，便于在列表直接识别差异。 -->
      <el-table-column
        label="调账金额（元）"
        align="center"
        min-width="140"
        prop="adjustmentAmount"
      >
        <template #default="{ row }">{{
          numFilter(row.adjustmentAmount)
        }}</template>
      </el-table-column>
      <el-table-column label="状态" align="center" min-width="140" prop="status">
        <template #default="{ row }">
          {{ statusLabelMap[row.status] ?? row.status ?? "" }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" min-width="250">
        <template #default="{ row }">
          <el-button
          v-hasPermi="['finance:reconciliation:index:detail']"
          type="primary"
          link
          @click="handleDetail(row)"
          >详情</el-button
          >
          <el-button
            v-if="showReconcileComplete(row)"
            type="primary"
            link
            @click="handleReconcileDone(row)"
            >对账完成</el-button
          >
          <el-button
            v-if="showEditReconcileMsg(row)"
            type="primary"
            link
            @click="handleEditReconcileMsg(row)"
            >修改对账消息</el-button
          >
          <el-button
            v-if="showEditSettleMsg(row)"
            type="primary"
            link
            @click="handleEditSettleMsg(row)"
            >修改结算消息</el-button
          >
          <el-button
            v-if="showSettleComplete(row)"
            type="primary"
            link
            @click="handleSettleDone(row)"
            >结算完成</el-button
          >
          <el-button
            v-if="showSettlementVoucherPreview(row)"
            type="primary"
            link
            @click="
              previewDrawerRef?.openDrawer?.(row, {
                previewType: 'settlementVouchers',
              })
            "
            >查看结算凭证</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
    <ReconcileCompleteDrawer
      ref="reconcileCompleteDrawerRef"
      @success="getList"
    />
    <SettlementDrawer ref="settlementDrawerRef" @success="getList" />
    <PreviewDrawer ref="previewDrawerRef" />
  </div>
</template>

<script setup name="Reconciliation">
import {
  packageOptions,
  assetPackageRepaymentStatusOptions,
  assetPackageRepaymentList,
  updateAssetPackageRepayment,
} from "@/api/finance/offsetEntry";
import { numFilter } from "@/utils/common";
import ReconcileCompleteDrawer from "./drawer/reconcileCompleteDrawer.vue";
import SettlementDrawer from "./drawer/settlementDrawer.vue";
import PreviewDrawer from "./drawer/previewDrawer.vue";

const { proxy } = getCurrentInstance();
const loading = ref(false);
const updateLoading = ref(false);
const dataList = ref([]);
const total = ref(0);
const packageOpts = ref([]);
const tableMaxHeight = ref(600);
const reconcileCompleteDrawerRef = ref(null);
const settlementDrawerRef = ref(null);
const previewDrawerRef = ref(null);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  assetManageId: undefined,
  statMonth: undefined,
  statusList: [],
});

const statusOptions = ref([]);
// 将状态字典转成 map，表格渲染时可用状态 code 快速取中文说明。
const statusLabelMap = computed(() => {
  const map = {};
  (statusOptions.value || []).forEach((it) => {
    if (it && it.value != null) map[it.value] = it.label ?? it.value;
  });
  return map;
});

const STATUS_PENDING_AMC_RECONCILE = 1;
const STATUS_PENDING_AMC_SETTLEMENT = 2;
const STATUS_AMC_SETTLED = 3;

// 以下按钮显隐与后端状态流转保持一致，避免非当前阶段出现不允许的操作。
function showReconcileComplete(row) {
  return row?.status === STATUS_PENDING_AMC_RECONCILE;
}

function showEditReconcileMsg(row) {
  return row?.status === STATUS_PENDING_AMC_SETTLEMENT;
}

function showSettleComplete(row) {
  return row?.status === STATUS_PENDING_AMC_SETTLEMENT;
}

function showEditSettleMsg(row) {
  return row?.status === STATUS_AMC_SETTLED;
}

function showSettlementVoucherPreview(row) {
  return row?.status === STATUS_AMC_SETTLED;
}

// 列表接口要求多选状态以逗号字符串传递，未选择时不传该参数。
function buildListQueryParams() {
  const q = { ...queryParams.value };
  if (Array.isArray(q.statusList) && q.statusList.length) {
    q.statusList = q.statusList.join(",");
  } else {
    delete q.statusList;
  }
  return q;
}

function getList() {
  loading.value = true;
  assetPackageRepaymentList(buildListQueryParams())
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
  getList();
}

// 按当前筛选资产包和月份触发回款对账汇总更新。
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

const router = useRouter();

// 进入详情页时保留月份条件，详情页默认按该月份查询流水明细。
function handleDetail(row) {
  router.push({
    path: `/finance/reconciliation-details/details/${row.assetManageId}`,
    query: {
      statMonth: row.statMonth || queryParams.value.statMonth,
    },
  });
}

function handleReconcileDone(row) {
  reconcileCompleteDrawerRef.value?.open?.(row);
}

function handleEditReconcileMsg(row) {
  reconcileCompleteDrawerRef.value?.open?.(row, "editReconcileMessage");
}

function handleEditSettleMsg(row) {
  settlementDrawerRef.value?.opendrawer?.(row, "editSettlementMessage");
}

function handleSettleDone(row) {
  settlementDrawerRef.value?.opendrawer?.(row);
}

function calcTableHeight() {
  tableMaxHeight.value = window.innerHeight - 320;
}

// 状态字典加载失败时使用兜底枚举，保证按钮显隐逻辑仍可工作。
function loadStatusOptions() {
  assetPackageRepaymentStatusOptions()
    .then((res) => {
      const list = res?.data ?? res?.rows ?? res ?? [];
      statusOptions.value = Array.isArray(list)
        ? list.map((it) => ({
            label: it?.description ,
            value: it?.code ,
          }))
        : [];
    })
    .catch(() => {
      statusOptions.value = [
        { label: "待AMC对账", value: 1 },
        { label: "待AMC结算", value: 2 },
        { label: "AMC已结算", value: 3 },
      ];
    });
}

packageOptions().then((res) => (packageOpts.value = res.data || []));

onMounted(() => {
  calcTableHeight();
  loadStatusOptions();
  window.addEventListener("resize", calcTableHeight);
});
onBeforeUnmount(() => window.removeEventListener("resize", calcTableHeight));

getList();
</script>
