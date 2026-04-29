<template>
  <div class="app-container">
    <el-form :model="queryParams" inline ref="queryRef" label-width="auto">
      <el-form-item label="资产包" prop="packageName">
        <el-select
          v-model="packageNameList"
          style="width: 240px"
          clearable
          filterable
          multiple
          collapse-tags
          collapse-tags-tooltip
          max-collapse-tags="1"
          @change="changePackageName"
          placeholder="请选择资产包"
        >
          <el-option
            v-for="item in classifyList"
            :key="item.batchNum"
            :label="item.packageName"
            :value="item.batchNum"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">
        查询
      </el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
    <div class="mb20 button-row">
      <div>
        <span class="red-text">最近更新时间:{{ updateTime }}</span>
        <el-button
          type="primary"
          :loading="Updateloading"
          plain
          @click="handleUpdate()"
        >
          更新数据
        </el-button>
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
        prop="historyTotalRepayment"
        align="center"
        min-width="160"
        v-if="columns[1].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.historyTotalRepayment) }}
        </template>
      </el-table-column>
      <el-table-column
        label="上月总回款金额（元）"
        prop="lastMonthRepayment"
        align="center"
        min-width="160"
        v-if="columns[2].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.lastMonthRepayment) }}
        </template>
      </el-table-column>
      <el-table-column
        label="本月总回款金额（元）"
        prop="currentMonthRepayment"
        align="center"
        min-width="160"
        v-if="columns[3].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.currentMonthRepayment) }}
        </template>
      </el-table-column>
      <el-table-column
        label="分配资方（类别）"
        prop="funderName"
        align="center"
        min-width="240"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="预计回款分配（元）"
        prop="estimatedAmount"
        align="center"
        min-width="180"
        v-if="columns[5].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.estimatedAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="本月调账金额（元）"
        prop="adjustAmount"
        align="center"
        min-width="160"
        v-if="columns[6].visible"
      >
        <template #default="{ row }">
          <span>{{ numFilter(row.adjustAmount) }}</span>
        </template>
      </el-table-column>

      <el-table-column
        label="操作"
        prop=""
        align="center"
        width="180px"
        fixed="right"
      >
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
import { gitManageList } from "@/api/investorMgmt/investorMgmtIndex";
import { formatParamsArray } from "@/utils/ruoyi";
import {
  investmentDataList,
  investmentDataUpdate,
} from "@/api/investorMgmt/investmentData.js";

const { proxy } = getCurrentInstance();
const router = useRouter();
const loading = ref(false);
const Updateloading = ref(false);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  packageName: [],
});

const classifyList = ref([]);
const packageNameList = ref([]);
const sourceList = ref([]);
const total = ref(0);
const updateTime = ref("-");
const categoryTypeEnum = {
  1: "费用",
  2: "收益",
  3: "本金",
};
const columns = ref([
  { key: 0, label: "资产包名称", visible: true },
  { key: 1, label: "历史总回款金额（元）", visible: true },
  { key: 2, label: "上月总回款金额（元）", visible: true },
  { key: 3, label: "本月总回款金额（元）", visible: true },
  { key: 4, label: "分配资方（类别）", visible: true },
  { key: 5, label: "预计回款分配（元）", visible: true },
  { key: 6, label: "本月调账金额（元）", visible: true },
]);

function getCategoryTypeLabel(categoryType) {
  return categoryTypeEnum[Number(categoryType)] || categoryType || "";
}

const dataList = computed(() => {
  return sourceList.value.flatMap((item) => {
    const details = item.details?.length
      ? item.details
      : [{ funderName: "-", categoryType: "-", estimatedAmount: 0 }];

    return details.map((detail, index) => {
      const categoryTypeLabel = getCategoryTypeLabel(detail.categoryType);

      return {
        ...item,
        funderName: `${detail.funderName ?? "-"}(${categoryTypeLabel})`,
        estimatedAmount: detail.estimatedAmount ?? 0,
        allocationIndex: index,
        allocationLength: details.length,
        rowKey: `${item.id ?? item.assetManageId ?? item.packageName}-${index}`,
      };
    });
  });
});

function tableSpanMethod({ row, columnIndex }) {
  const mergeColumnIndexes = [0, 1, 2, 3, 6, 7];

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

  investmentDataList(reqForm)
    .then((res) => {
      sourceList.value = res.rows || [];
      total.value = res.total || 0;
      updateTime.value =
        res.updateTime || res.dataTime || res.latestUpdateTime || "-";
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

function getInvestorConfigList() {
  gitManageList().then((res) => {
    classifyList.value = res.rows;
  });
}
getInvestorConfigList();

function changePackageName() {
  queryParams.value.packageName = packageNameList.value
    .map(
      (batchNum) =>
        classifyList.value.find((item) => item.batchNum === batchNum)?.packageName,
    )
    .filter(Boolean);
}

function handleUpdate() {
  Updateloading.value = true;
  investmentDataUpdate()
    .then(() => {
      proxy.$modal?.msgWarning?.("成功更新");
      getList();
    })
    .finally(() => {
      Updateloading.value = false;
    });
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.$refs.queryRef.resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    packageName: [],
  };
  packageNameList.value = [];
  getList();
}

function toDetail(row) {
  router.push({
    path: "/investorMgmt/investmentData/investmentDetail",
    query: { assetManageId: row.assetManageId },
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
