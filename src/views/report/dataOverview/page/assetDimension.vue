<template>
  <div class="asset-dimension">
    <div class="dimension-title">
      <div class="dot"></div>
      <span class="title-icon">资产批次维度</span>
    </div>
    <div class="explain ml20">注：数据实时进行更新</div>
    <el-form :model="queryParams" class="form-content" ref="queryRef" :inline="true" label-width="100px">
      <el-form-item class="mar0 ml20" label="资产批次号" prop="assetBatchArr">
        <el-tree-select v-model="queryParams.assetBatchArr" :data="assetBatchList" placeholder="请输入或选择资产批次号"
          node-key="id" clearable filterable :reserve-keyword="false" multiple style="width: 260px" collapse-tags
          collapse-tags-tooltip :max-collapse-tags="3" :render-after-expand="false" />
      </el-form-item>
      <el-form-item class="mar0" label="转让方" prop="transferorArr">
        <el-select v-model="queryParams.transferorArr" placeholder="请输入或选择转让方" clearable filterable multiple
          collapse-tags collapse-tags-tooltip :max-collapse-tags="3" :reserve-keyword="false" style="width: 260px"
          @focus="OwnerList">
          <el-option v-for="item in transferorList" :key="item.info" :label="item.label" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="日期" prop="dateRange">
        <el-date-picker
          v-model="queryParams.dateRange"
          type="monthrange"
          range-separator="至"
          start-placeholder="开始月份"
          end-placeholder="结束月份"
          format="YYYY-MM"
          value-format="YYYY-MM"
          style="width: 260px"
          clearable
        />
      </el-form-item>
      <el-form-item>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @sort-change="handleSortChange">
      <el-table-column label="序号" :width="80" align="center" key="serialNumber" prop="serialNumber">
        <template #default="{ row, $index }">
          {{ $index === dataList.length - 1 ? '汇总数据' : $index + 1 }}
        </template>
      </el-table-column>
      <el-table-column label="资产批次号" :width="200" align="center" key="batchNum" prop="batchNum">
        <template #default="{ row }">
          {{ row.batchNum ? row.batchNum : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="转让方" align="center" key="transferor" prop="transferor">
        <template #default="{ row }">
          {{ row.transferor ? row.transferor : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="日期" align="center" key="date" prop="date">
        <template #default="{ row }">
          {{ row.date ? row.date : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="初始债权总金额" prop="initialDebtTotalAsset" key="initialDebtTotalAsset" 
        align="center" selectable="initialDebtTotalAsset">
        <template #default="{ row }">
          {{ row.initialDebtTotalAsset ? row.initialDebtTotalAsset : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="初始债权本金" prop="initialDebtPrincipal" key="initialDebtPrincipal" 
        align="center" selectable="initialDebtPrincipal">
        <template #default="{ row }">
          {{ row.initialDebtPrincipal ? row.initialDebtPrincipal : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="总户数" prop="householdsTotalAsset" key="householdsTotalAsset" 
        align="center" selectable="householdsTotalAsset">
        <template #default="{ row }">
          {{ row.householdsTotalAsset ? row.householdsTotalAsset : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="累计还款金额" prop="cumulativeRepayment" key="cumulativeRepayment" 
         align="center" selectable="cumulativeRepayment">
        <template #default="{ row }">
          {{ row.cumulativeRepayment ? row.cumulativeRepayment : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="累计本金回收率" prop="cumulativePrincipalRecoveryRate" key="cumulativePrincipalRecoveryRate" 
        align="center" selectable="cumulativePrincipalRecoveryRate">
        <template #default="{ row }">
          {{ row.cumulativePrincipalRecoveryRate ? `${(row.cumulativePrincipalRecoveryRate * 100).toFixed(2)}%` : "0%" }}
        </template>
      </el-table-column>
      <el-table-column label="累计账款回收率" prop="cumulativeDebtRecoveryRate" key="cumulativeDebtRecoveryRate" 
        align="center" selectable="cumulativeDebtRecoveryRate">
        <template #default="{ row }">
          {{ row.cumulativeDebtRecoveryRate ? `${(row.cumulativeDebtRecoveryRate * 100).toFixed(2)}%` : "0%" }}
        </template>
      </el-table-column>
      <el-table-column label="已结清户数" prop="settledHouseholds" key="settledHouseholds" 
        align="center" selectable="settledHouseholds">
        <template #default="{ row }">
          {{ row.settledHouseholds ? row.settledHouseholds : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="停催户数" prop="stoppedHouseholds" key="stoppedHouseholds" 
         align="center" selectable="stoppedHouseholds">
        <template #default="{ row }">
          {{ row.stoppedHouseholds ? row.stoppedHouseholds : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="未结清户数" prop="unsettledHouseholds" key="unsettledHouseholds" 
        align="center" selectable="unsettledHouseholds">
        <template #default="{ row }">
          {{ row.unsettledHouseholds ? row.unsettledHouseholds : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="月均本金回收率" prop="monthlyPrincipalRecoveryRate" key="monthlyPrincipalRecoveryRate" 
        align="center" selectable="monthlyPrincipalRecoveryRate">
        <template #default="{ row }">
          {{ row.monthlyPrincipalRecoveryRate ? `${(row.monthlyPrincipalRecoveryRate * 100).toFixed(2)}%` : "--" }}
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" :autoScroll="false" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
     <div class="explain ml20 mt20 ">数据统计说明：<br>
      （1）月均本金回收率：= 累计本金回收率 / 月份跨度数；<br>
      （2）未结清户数：= 资产总户数-已结清户数；<br>
      （3）已结清/已停催户数 数据说明：统计从资产入库至选择日期的结束日期的累计户数；
    </div>

  </div>
</template>

<script setup>
import { getOwners } from "@/api/assets/casemanage.js";
import { getTreeMenu } from "@/api/assets/zccasemanage.js";
import { selectAssetBatch } from "@/api/report/dataOverview.js";
const transferorList = ref([]);
const assetBatchList = ref([]);
const { proxy } = getCurrentInstance();
//表格参数
const total = ref(0);
const loading = ref(false);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  assetBatchArr: undefined,
  transferorArr: undefined,
  dateRange: undefined,
});
//表单参数
const dataList = ref([]);
//查询参数
function getList() {
  // loading.value = true;
  let req = JSON.parse(JSON.stringify(queryParams.value));
  if (req.assetBatchArr && Array.isArray(req.assetBatchArr)) {
    req.assetBatchList = req.assetBatchArr
      .map((item) => item.split(":")[1]);
  }
  if (req.transferorArr && Array.isArray(req.transferorArr)) {
    req.transferorList = req.transferorArr;
  }
  if (req.dateRange && Array.isArray(req.dateRange)) {
    //  YYYYmm
    req.startDate = req.dateRange[0].replace('-', '');
    req.endDate = req.dateRange[1].replace('-', '');
  }
  delete req.dateRange;
  delete req.assetBatchArr;
  delete req.transferorArr;

  selectAssetBatch(req)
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
//获取转让方
function OwnerList() {
  getOwners().then((res) => {
    transferorList.value = res.data;
  });
}
OwnerList();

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
    assetBatchArr: undefined,
    transferorArr: undefined,
    dateRange: undefined,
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
    initialPrincipal: 1,
    initialDebt: 2,
    recoveryAmount: 3,
    recoveryRate: 4,
    recyclingProgress: 5
  }
  queryParams.value.orderBy = orderByObj[prop]
  queryParams.value.sortOrder = proxy.orderEnum[order]
  getList()
}

</script>

<style scoped lang="scss">
.asset-dimension {
  margin-top: 40px;
  box-shadow: 0 0px 4px 0 rgba(0, 0, 0, 0.2), 0 0px 3px 0 rgba(0, 0, 0, 0.19);
  padding-bottom: 20px;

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
      overflow: hidden;
    }

    .recoery-sch {
      height: 10px;
      background-color: var(--theme);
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
