<template>
  <div class="app-container">
    <el-form :model="queryParams" inline ref="queryRef" label-width="auto">
      <el-form-item label="" prop="packageName">
        <el-select
          v-model="queryParams.packageName"
          multiple
          collapse-tags
          collapse-tags-tooltip
          clearable
          placeholder="资产包名称"
          filterable
          style="width: 280px"
        >
          <el-option
            v-for="item in backOptions"
            :key="item.batchNum"
            :label="item.packageName"
            :value="item.packageName"
          />
        </el-select>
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
          @click="handleUpdate()"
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
        label="资产包名称"
        prop="packageName"
        align="center"
        min-width="220"
        v-if="columns[0].visible"
      />
      <el-table-column
        label="历史总回款金额（元）"
        prop="historicalRepaymentAmount"
        align="center"
        min-width="160"
        v-if="columns[1].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.historicalRepaymentAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="上月总回款金额（元）"
        prop="lastMonthRepaymentAmount"
        align="center"
        min-width="160"
        v-if="columns[2].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.lastMonthRepaymentAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="本月总回款金额（元）"
        prop="currentMonthRepaymentAmount"
        align="center"
        min-width="160"
        v-if="columns[3].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.currentMonthRepaymentAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="分配资方（类别）"
        prop="fundCategory"
        align="center"
        min-width="240"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="预计回款分配（元）"
        prop="expectedRepaymentAmount"
        align="center"
        min-width="180"
        v-if="columns[5].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.expectedRepaymentAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="本月调账金额（元）"
        prop="currentMonthAdjustmentAmount"
        align="center"
        min-width="160"
        v-if="columns[6].visible"
      >
        <template #default="{ row }">
          <span>{{ numFilter(row.currentMonthAdjustmentAmount) }}</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" prop="" align="center" width="180px" fixed="right">
        <template #default="{ row }">
          <el-button type="text" @click="toDetail(row)">详情</el-button>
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
  </div>
</template>

<script setup name="InvestmentCost">
import { computed, ref } from "vue";
import { getManageAndBatchApi } from "@/api/options";
import { formatParamsArray } from "@/utils/ruoyi";
// import { getInvestmentCostListApi } from "@/api/investorMgmt/investmentCost.js";

const { proxy } = getCurrentInstance();
const router = useRouter();
const loading = ref(false);

const mockData = [
  {
    id: 1,
    packageName: "华夏银行-信用卡20250102资产包",
    historicalRepaymentAmount: 500000000,
    lastMonthRepaymentAmount: 3000000,
    currentMonthRepaymentAmount: 300000,
    currentMonthAdjustmentAmount: -30000,
    allocations: [
      {
        fundCategory: "AMC资产管理有限公司（管理费）",
        expectedRepaymentAmount: 20000,
      },
      {
        fundCategory: "诚誉资产管理公司（管理服务费）",
        expectedRepaymentAmount: 300000,
      },
      {
        fundCategory: "AMC资产管理有限公司（科技服务费）",
        expectedRepaymentAmount: 20000,
      },
      {
        fundCategory: "诚誉资产管理公司（优先资金-出资收益）",
        expectedRepaymentAmount: 30000,
      },
      {
        fundCategory: "AMC资产管理有限公司（夹层资金-出资收益）",
        expectedRepaymentAmount: 20000,
      },
      {
        fundCategory: "诚誉资产管理公司（优先投资本金净回收）",
        expectedRepaymentAmount: 0,
      },
      {
        fundCategory: "AMC资产管理有限公司（夹层投资本金净回收）",
        expectedRepaymentAmount: 0,
      },
    ],
  },
  {
    id: 2,
    packageName: "中国银行-信用卡20250102资产包",
    historicalRepaymentAmount: 500000000,
    lastMonthRepaymentAmount: 23098300,
    currentMonthRepaymentAmount: 7939382,
    currentMonthAdjustmentAmount: 0,
    allocations: [
      {
        fundCategory: "AMC资产管理有限公司（管理费）",
        expectedRepaymentAmount: 20000,
      },
      {
        fundCategory: "诚誉资产管理公司（管理服务费）",
        expectedRepaymentAmount: 300000,
      },
      {
        fundCategory: "AMC资产管理有限公司（科技服务费）",
        expectedRepaymentAmount: 20000,
      },
      {
        fundCategory: "诚誉资产管理公司（优先资金-出资收益）",
        expectedRepaymentAmount: 30000,
      },
      {
        fundCategory: "AMC资产管理有限公司（夹层资金-出资收益）",
        expectedRepaymentAmount: 20000,
      },
      {
        fundCategory: "诚誉资产管理公司（优先投资本金净回收）",
        expectedRepaymentAmount: 0,
      },
      {
        fundCategory: "AMC资产管理有限公司（夹层投资本金净回收）",
        expectedRepaymentAmount: 0,
      },
    ],
  },
  {
    id: 3,
    packageName: "建设银行-个贷20250102资产包",
    historicalRepaymentAmount: 286500000,
    lastMonthRepaymentAmount: 5120000,
    currentMonthRepaymentAmount: 1685000,
    currentMonthAdjustmentAmount: -12000,
    allocations: [
      {
        fundCategory: "AMC资产管理有限公司（管理费）",
        expectedRepaymentAmount: 16000,
      },
      {
        fundCategory: "诚誉资产管理公司（管理服务费）",
        expectedRepaymentAmount: 220000,
      },
      {
        fundCategory: "AMC资产管理有限公司（科技服务费）",
        expectedRepaymentAmount: 15000,
      },
      {
        fundCategory: "诚誉资产管理公司（优先资金-出资收益）",
        expectedRepaymentAmount: 26000,
      },
      {
        fundCategory: "AMC资产管理有限公司（夹层资金-出资收益）",
        expectedRepaymentAmount: 18000,
      },
      {
        fundCategory: "诚誉资产管理公司（优先投资本金净回收）",
        expectedRepaymentAmount: 8000,
      },
      {
        fundCategory: "AMC资产管理有限公司（夹层投资本金净回收）",
        expectedRepaymentAmount: 5000,
      },
    ],
  },
];

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  packageName: [],
});

const backOptions = ref([]);
const sourceList = ref([]);
const total = ref(0);
const columns = ref([
  { key: 0, label: "资产包名称", visible: true },
  { key: 1, label: "历史总回款金额（元）", visible: true },
  { key: 2, label: "上月总回款金额（元）", visible: true },
  { key: 3, label: "本月总回款金额（元）", visible: true },
  { key: 4, label: "分配资方（类别）", visible: true },
  { key: 5, label: "预计回款分配（元）", visible: true },
  { key: 6, label: "本月调账金额（元）", visible: true },
]);

// 将“一个资产包下多条分配明细”拍平成表格可直接渲染的多行数据。
// 这样“分配资方/预计回款分配”按明细逐行展示，其余公共字段再通过 span-method 做行合并。
const dataList = computed(() => {
  return sourceList.value.flatMap((item) => {
    // allocations 为空时补一条占位数据，避免当前资产包在表格中没有可渲染行。
    const allocations = item.allocations?.length
      ? item.allocations
      : [{ fundCategory: "-", expectedRepaymentAmount: 0 }];

    return allocations.map((allocation, index) => ({
      ...item,
      fundCategory: allocation.fundCategory,
      expectedRepaymentAmount: allocation.expectedRepaymentAmount,
      // 标记当前是该资产包下的第几条分配明细，用于后续判断是否为合并起始行。
      allocationIndex: index,
      // 记录当前资产包共有多少条分配明细，作为需要向下合并的行数。
      allocationLength: allocations.length,
      rowKey: `${item.id}-${index}`,
    }));
  });
});

// 对非分配明细列做行合并：
// 同一个资产包下，只有第一条明细所在行显示公共字段，其余行隐藏。
function tableSpanMethod({ row, columnIndex }) {
  const mergeColumnIndexes = [0, 1, 2, 3, 6, 7];

  // 分配资方、预计回款分配两列保持逐行展示，不做合并。
  if (!mergeColumnIndexes.includes(columnIndex)) {
    return [1, 1];
  }

  // 每组明细的首行负责承载整组公共字段，并向下合并 allocationLength 行。
  if (row.allocationIndex === 0) {
    return [row.allocationLength, 1];
  }

  // 非首行隐藏已被首行合并覆盖的单元格。
  return [0, 0];
}

function getList() {
  loading.value = true;
  const reqForm = formatParamsArray(queryParams.value, []);

  // getInvestmentCostListApi(reqForm)
  //   .then((res) => {
  //     sourceList.value = res.rows;
  //     total.value = res.total;
  //   })
  //   .finally(() => (loading.value = false));

  const selectedPackages = reqForm.packageName || [];
  const filteredList = selectedPackages.length
    ? mockData.filter((item) => selectedPackages.includes(item.packageName))
    : mockData;

  sourceList.value = filteredList;
  total.value = filteredList.length;
  loading.value = false;
}
getList();

function handleUpdate() {
  proxy.$modal?.msgWarning?.("当前为假数据展示，暂不支持更新数据");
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
    packageName: [],
  };
  getList();
}

function getPackList() {
  getManageAndBatchApi().then((res) => {
    backOptions.value = res.data;
  });
}
getPackList();

function toDetail(row) {
  router.push({
    path: "/investorMgmt/investmentData/investmentDetail",
    query: { productId: row.id },
  });
}
</script>
<style lang="scss" scoped>
.red-text {
  color: red;
  margin-right: 13px;
}

.button-row {
  display: flex;
  justify-content: flex-end;
}
</style>
