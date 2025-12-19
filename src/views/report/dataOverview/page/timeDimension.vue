<template>
  <div class="asset-dimension">
    <div class="dimension-title">
      <div class="dot"></div>
      <span class="title-icon">时间维度</span>
    </div>
    <div class="explain ml20">注：数据实时进行更新</div>
    <el-form :model="queryParams" class="form-content" ref="queryRef" :inline="true" label-width="100px">
      <el-form-item class="mar0" label="年月" prop="monthTime">
        <el-date-picker v-model="queryParams.monthTime" value-format="YYYY-MM" type="month" clearable
          placeholder="请选择年月" style="width: 260px" />
      </el-form-item>
      <el-form-item class="mar0" label="资产批次号" prop="assetBatch">
        <el-tree-select v-model="queryParams.assetBatch" :data="assetBatchList" placeholder="请输入或选择资产批次号" node-key="id"
          clearable filterable multiple :reserve-keyword="false" style="width: 260px" collapse-tags
          collapse-tags-tooltip :max-collapse-tags="3" :render-after-expand="false" />
      </el-form-item>
      <el-form-item>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @sort-change="handleSortChange">
      <el-table-column label="资产批次号" align="center" key="assetBatch" prop="assetBatch">
        <template #default="{ row }">
          {{ row.assetBatch ? row.assetBatch : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="转让方" align="center" key="transferor" prop="transferor">
        <template #default="{ row }">
          {{ row.transferor ? row.transferor : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="日期" prop="generationTimeString" key="generationTimeString" align="center" :width="220">
        <template #default="{ row }">
          {{ row.generationTimeString ? row.generationTimeString : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="初始债权总金额" prop="initialDebtTotal" key="initialDebtTotal" align="center" >
        <template #default="{ row }">
          {{ proxy.numFilter(row.initialDebtTotal || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="初始债权本金" prop="initialPrincipalTotal" key="initialPrincipalTotal" align="center" >
        <template #default="{ row }">
          {{ proxy.numFilter(row.initialPrincipalTotal || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="当月回收金额" prop="recoveryAmount" key="recoveryAmount" align="center">
        <template #default="{ row }">
          {{ proxy.numFilter(row.recoveryAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="当月本金回收率" prop="principalRecoveryRate" key="principalRecoveryRate" align="center">
        <template #default="{ row }">
          {{ row.principalRecoveryRate ? `${row.principalRecoveryRate}%` : "0%" }}
        </template>
      </el-table-column>
      <el-table-column label="当月账款回收率" prop="accountRecoveryRate" key="accountRecoveryRate" align="center">
        <template #default="{ row }">
          {{ row.accountRecoveryRate ? `${row.accountRecoveryRate}%` : "0%" }}
        </template>
      </el-table-column>
      <el-table-column label="当月已结清户数" prop="settledHouseholds" key="settledHouseholds" align="center" >
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.settledHouseholds || 0) }}
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" :autoScroll="false" @pagination="getList" />
  </div>
</template>

<script setup>
import { getTreeMenu } from "@/api/assets/zccasemanage.js";
import { selectCensusTime } from "@/api/report/dataOverview.js";
const assetBatchList = ref([]);
const rangFields = ["monthTime"]; //范围字段
const { proxy } = getCurrentInstance();
//表格参数
const total = ref(0);
const loading = ref(false);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  assetBatch: undefined,
  monthTime: undefined,
});
//表单参数
const dataList = ref([]);

//查询参数
function getList() {
  loading.value = true;
  let req = JSON.parse(JSON.stringify(queryParams.value));
  if (
    req.assetBatch &&
    Array.isArray(req.assetBatch) &&
    req.assetBatch.length > 0
  ) {
    req.assetBatchList = req.assetBatch
      .map((item) => item.split(":")[1])
      .join(",");
  }
  delete req.assetBatch;
  selectCensusTime(proxy.addFieldsRange(req, rangFields))
    .then((res) => {
      loading.value = false;
      total.value = res.total;
      dataList.value = res.rows;
    })
    .catch(() => {
      loading.value = false;
    });
}
provide("getList", Function, true);
getList();
function getassetBatch() {
  getTreeMenu().then((res) => {
    assetBatchList.value = res.data;
    assetBatchList.value.forEach((item, index) => {
      if (item.children.length == 0) {
        item.disabled = true;
      } else {
        item.children.forEach((v, h) => {
          if (v.children.length == 0) {
            v.disabled = true;
          }
        });
      }
    });
  });
}
getassetBatch();

//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    assetBatch: undefined,
    monthTime: undefined,
  };
  getList();
}

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}
// 排序
function handleSortChange({ prop, order }) {
  const orderByObj = {
    initialDebtTotal: 1,
    initialPrincipalTotal: 2,
    recoveryAmount: 3,
    principalRecoveryRate: 4,
    accountRecoveryRate: 5,
    settledHouseholds: 6
  }
  queryParams.value.orderBy = orderByObj[prop]
  queryParams.value.sortOrder = proxy.orderEnum[order]
  getList()
}
</script>

<style scoped lang="scss">
.asset-dimension {
  margin: 20px 0px;
  box-shadow: 0 0px 4px 0 rgba(0, 0, 0, 0.2), 0 0px 3px 0 rgba(0, 0, 0, 0.19);

  .dimension-title {
    background-color: #d5d7db;
    color: #3f3f3f;
    margin: 10px 0px 20px;
    height: 60px;
    font-size: 24px;
    line-height: 60px;
    font-weight: 700;

    .dot {
      display: inline-block;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background-color: var(--theme);
      margin: 0px 10px 0px 20px;
    }
  }

  .form-content {
    margin: 10px 0px;
  }

  .recoery-box {
    width: 75%;
    height: 20px;
    display: inline-block;
    position: relative;
    top: 5px;

    .recoery-back {
      height: 10px;
      width: 100%;
      margin-top: 5px;
      background-color: #e2e2e2;
      border-radius: 5px;
      position: absolute;
    }

    .recoery-sch {
      height: 10px;
      margin-top: 5px;
      background-color: var(--theme);
      border-radius: 5px;
      position: absolute;
    }
  }

  .recoery-data {
    width: 25%;
    display: inline-block;
  }
}

.explain {
  color: #999;
}
</style>
