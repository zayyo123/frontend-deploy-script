<template>
  <div class="app-container">
    <el-form :model="queryParams" inline ref="queryRef" label-width="auto">
      <el-form-item label="" prop="statMonth">
        <el-date-picker
          v-model="queryParams.statMonth"
          type="month"
          clearable
          placeholder="年月"
          format="YYYY-MM"
          value-format="YYYY-MM"
          style="width: 280px"
        />
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
        >查询</el-button
      >
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
    <div class="mb20 button-row">
      <div>
        <span class="red-text">最近更新时间:</span>
        <el-button
          type="primary"
          :loading="loading"
          plain
          @click="handleUpdate({assetManageId:1})"
          >更新数据</el-button
        >
      </div>
    </div>
    <el-table
      v-loading="loading"
      :data="dataList"
      row-key="rowKey"
      border
      :span-method="tableSpanMethod"
      ref="multipleTableRef"
      max-height="60vh"
    >
      <el-table-column
        label="月份"
        prop="statMonth"
        width="150"
        align="center"
        v-if="columns[0].visible"
      />
      <el-table-column
        label="本月回款金额（元）"
        prop="currentMonthRepayment"
        align="center"
        width="180"
        v-if="columns[1].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.currentMonthRepayment) }}
        </template>
      </el-table-column>
      <el-table-column
        label="状态"
        prop="status"
        align="center"
        width="140"
        v-if="columns[2].visible"
      >
        <template #default="{ row }">
          {{ row.status == 0 ? "待发送" : "已发送" }}
        </template>
      </el-table-column>
      <el-table-column
        label="累计优先本金回收（万）"
        prop="cumulativePriorityPrincipalRecovery"
        align="center"
        width="220"
        v-if="columns[3].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.accumulatedSeniorPrincipalRecovery) }}
        </template>
      </el-table-column>
      <el-table-column
        label="累计夹层本金回收"
        prop="cumulativeMezzaninePrincipalRecovery"
        align="center"
        width="180"
        v-if="columns[4].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.cumulativeMezzaninePrincipalRecovery) }}
        </template>
      </el-table-column>

      <el-table-column
        label="累计劣后本金回收"
        prop="cumulativeSubordinatedPrincipalRecovery"
        align="center"
        width="180"
        v-if="columns[5].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.cumulativeSubordinatedPrincipalRecovery) }}
        </template>
      </el-table-column>
      <el-table-column
        label="分配资方（类别）"
        prop="funderName"
        width="380"
        align="center"
        v-if="columns[6].visible"
      />
      <el-table-column
        label="预计回款分配（元）"
        prop="estimatedAmount"
        width="180"
        align="center"
        v-if="columns[7].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.estimatedAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="调账金额（元）"
        prop="adjustAmount"
        align="center"
        width="180"
        v-if="columns[8].visible"
      >
        <template #default="{ row }">
          <span>{{ numFilter(row.adjustAmount) }}</span>
        </template>
      </el-table-column>

      <el-table-column
        label="操作"
        prop=""
        align="center"
        width="180"
        fixed="right"
      >
        <template #default="{ row }">
          <el-button type="text" @click="send(row)">发送</el-button>
          <el-button type="text" @click="handleEdit(row)">修改</el-button>
          <el-button type="text" @click="openAmount(row)">调账记录</el-button>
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
    <EditDrawer ref="editDrawerRef" @success="getList" />
    <AmountDrawer ref="amountDrawerRef"/>
  </div>
</template>

<script setup name="InvestmentCost">
import { computed, ref } from "vue";
import { investmentDataDetail ,sendInvestmentData,investmentDataUpdate} from "@/api/investorMgmt/investmentData.js";
import { getManageAndBatchApi } from "@/api/options";
import { formatParamsArray } from "@/utils/ruoyi";
import EditDrawer from "./dialog/edit.vue";
import AmountDrawer from "./dialog/amount.vue";

const { proxy } = getCurrentInstance();
const loading = ref(false);
const editDrawerRef = ref();
const amountDrawerRef = ref();

const mockData = [
  {
    id: 1,
    statMonth: "2026-01",
    status: 0,
    currentMonthRepayment: 300000,
    accumulatedSeniorPrincipalRecovery: 1200,
    cumulativeMezzaninePrincipalRecovery: 800000,
    cumulativeSubordinatedPrincipalRecovery: 320000,
    adjustAmount: -30000,
    allocations: [
      {
        funderName: "AMC资产管理有限公司（管理费）",
        estimatedAmount: 200,
      },
      {
        funderName: "诚誉资产管理公司（管理服务费）",
        estimatedAmount: 300000,
      },
      {
        funderName: "AMC资产管理有限公司（科技服务费）",
        estimatedAmount: 20000,
      },
      {
        funderName: "诚誉资产管理公司（优先资金-出资收益）",
        estimatedAmount: 30000,
      },
      {
        funderName: "AMC资产管理有限公司（夹层资金-出资收益）",
        estimatedAmount: 20000,
      },
      {
        funderName: "诚誉资产管理公司（优先投资本金净回收）",
        estimatedAmount: 0,
      },
      {
        funderName: "AMC资产管理有限公司（夹层投资本金净回收）",
        estimatedAmount: 0,
      },
    ],
  },
  {
    id: 2,
    statMonth: "2026-02",
    status: 1,
    currentMonthRepayment: 7939382,
    accumulatedSeniorPrincipalRecovery: 1580,
    cumulativeMezzaninePrincipalRecovery: 980000,
    cumulativeSubordinatedPrincipalRecovery: 450000,
    adjustAmount: 0,
    allocations: [
      {
        funderName: "AMC资产管理有限公司（管理费）",
        estimatedAmount: 20000,
      },
      {
        funderName: "诚誉资产管理公司（管理服务费）",
        estimatedAmount: 300000,
      },
      {
        funderName: "AMC资产管理有限公司（科技服务费）",
        estimatedAmount: 20000,
      },
      {
        funderName: "诚誉资产管理公司（优先资金-出资收益）",
        estimatedAmount: 30000,
      },
      {
        funderName: "AMC资产管理有限公司（夹层资金-出资收益）",
        estimatedAmount: 20000,
      },
      {
        funderName: "诚誉资产管理公司（优先投资本金净回收）",
        estimatedAmount: 0,
      },
      {
        funderName: "AMC资产管理有限公司（夹层投资本金净回收）",
        estimatedAmount: 0,
      },
    ],
  },
  {
    id: 3,
    statMonth: "2026-03",
    status: "已发送",
    currentMonthRepayment: 1685000,
    accumulatedSeniorPrincipalRecovery: 1760,
    cumulativeMezzaninePrincipalRecovery: 1120000,
    cumulativeSubordinatedPrincipalRecovery: 520000,
    adjustAmount: -12000,
    allocations: [
      {
        funderName: "AMC资产管理有限公司（管理费）",
        estimatedAmount: 16000,
      },
      {
        funderName: "诚誉资产管理公司（管理服务费）",
        estimatedAmount: 220000,
      },
      {
        funderName: "AMC资产管理有限公司（科技服务费）",
        estimatedAmount: 15000,
      },
      {
        funderName: "诚誉资产管理公司（优先资金-出资收益）",
        estimatedAmount: 26000,
      },
      {
        funderName: "AMC资产管理有限公司（夹层资金-出资收益）",
        estimatedAmount: 18000,
      },
      {
        funderName: "诚誉资产管理公司（优先投资本金净回收）",
        estimatedAmount: 8000,
      },
      {
        funderName: "AMC资产管理有限公司（夹层投资本金净回收）",
        estimatedAmount: 5000,
      },
    ],
  },
];

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  statMonth: "",
});

const backOptions = ref([]);
const sourceList = ref([]);
const total = ref(0);
const columns = ref([
  { key: 0, label: "月份", visible: true },
  { key: 1, label: "本月回款金额（元）", visible: true },
  { key: 2, label: "状态", visible: true },
  { key: 3, label: "累计优先本金回收（万）", visible: true },
  { key: 4, label: "累计夹层本金回收", visible: true },
  { key: 5, label: "累计劣后本金回收", visible: true },
  { key: 6, label: "分配资方（类别）", visible: true },
  { key: 7, label: "预计回款分配（元）", visible: true },
  { key: 8, label: "调账金额（元）", visible: true },
]);

const dataList = computed(() => {
  return sourceList.value.flatMap((item) => {
    const allocations = item.allocations?.length
      ? item.allocations
      : [{ funderName: "-", estimatedAmount: 0 }];

    return allocations.map((allocation, index) => ({
      ...item,
      funderName: allocation.funderName,
      estimatedAmount: allocation.estimatedAmount,
      allocationIndex: index,
      allocationLength: allocations.length,
      rowKey: `${item.id}-${index}`,
    }));
  });
});

function tableSpanMethod({ row, columnIndex }) {
  const mergeColumnIndexes = [0, 1, 2, 3, 4, 5, 8, 9];

  if (!mergeColumnIndexes.includes(columnIndex)) {
    return [1, 1];
  }

  if (row.allocationIndex === 0) {
    return [row.allocationLength, 1];
  }

  return [0, 0];
}

function getList() {
  loading.value = true;
  const reqForm = formatParamsArray(queryParams.value, []);

  if (queryParams.value.statMonth && typeof queryParams.value.statMonth === "string") {
    reqForm.startMonth = queryParams.value.statMonth;
    reqForm.endMonth = queryParams.value.statMonth;
  }
  delete reqForm.statMonth;

  // investmentDataDetail(reqForm)
  //   .then((res) => {
  //     sourceList.value = res.rows;
  //     total.value = res.total;
  //   })
  //   .finally(() => (loading.value = false));

  const filteredList = queryParams.value.statMonth
    ? mockData.filter((item) => item.statMonth === queryParams.value.statMonth)
    : mockData;

  sourceList.value = filteredList;
  total.value = filteredList.length;
  loading.value = false;
}
getList();

function handleUpdate(row) {
  investmentDataUpdate({assetManageId:row.assetManageId}).then((res)=>{
 proxy.$modal?.msgWarning?.("成功更新");
  })
}

function handleEdit(row) {
  editDrawerRef.value?.openDrawer({ row });
}

function send(row){
  sendInvestmentData(row.id).then((res)=>{
    console.log('发送成功')
    getList()
  })
}

function openAmount(row){
  amountDrawerRef.value?.openDrawer({ row });
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    statMonth: "",
  };
  getList();
}

function getPackList() {
  getManageAndBatchApi().then((res) => {
    backOptions.value = res.data;
  });
}
getPackList();
</script>
<style lang="scss" scoped>
.el-cascader {
  :deep(.el-cascader__tags) {
    left: -3px;
  }
}

.red-text {
  color: red;
  margin-right: 13px;
}

.button-row {
  display: flex;
  justify-content: flex-end;
}
</style>
