<template>
  <div class="asset-dimension">
    <div class="dimension-title">
      <div class="dot"></div>
      <span class="title-icon">收益指标</span>
    </div>
    <div class="explain ml20">注：数据每日实时更新</div>
    <el-form
      :model="queryParams"
      class="form-content"
      ref="queryRef"
      :inline="true"
      label-width="100px"
    >
      <el-form-item label="日期" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD"
          type="monthrange"
          clearable
          unlink-panels
          range-separator="-"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          placeholder="请选择还款时间"
          style="width: 260px"
        />
      </el-form-item>
      <el-form-item class="mar0 ml20" label="资产批次号" prop="assetBatch">
        <el-tree-select
          v-model="queryParams.assetBatch"
          :data="assetBatchList"
          placeholder="请输入或选择资产批次号"
          node-key="id"
          clearable
          filterable
          multiple
          style="width: 260px"
          collapse-tags
          collapse-tags-tooltip
          :reserve-keyword="false"
          :max-collapse-tags="3"
          :render-after-expand="false"
        />
      </el-form-item>
      <el-form-item>
        <el-button icon="Refresh" @click="antiShake(resetQuery)"
          >重置</el-button
        >
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
          >搜索</el-button
        >
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList">
      <el-table-column
        label="资产批次号"
        align="center"
        key="assetBatch"
        prop="assetBatch"
      >
        <template #default="{ row }">
          {{ row.assetBatch ? row.assetBatch : "--" }}
        </template>
      </el-table-column>
      <el-table-column
        label="转让方"
        align="center"
        key="transferor"
        prop="transferor"
      >
        <template #default="{ row }">
          {{ row.transferor ? row.transferor : "--" }}
        </template>
      </el-table-column>
      <el-table-column
        label="收购成本"
        prop="acquisitionCosts"
        key="acquisitionCosts"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.acquisitionCosts || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="累计结佣金额"
        prop="settlementAmount"
        key="settlementAmount"
        sortable="settlementAmount"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.settlementAmount || "--") }}
        </template>
      </el-table-column>
      <el-table-column
        label="累计回收金额"
        prop="recoveryAmount"
        key="recoveryAmount"
        sortable="recoveryAmount"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.recoveryAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="毛回收率"
        prop="hairRecoveryRate"
        key="hairRecoveryRate"
        align="center"
      >
        <template #default="{ row }">
          {{ row.hairRecoveryRate ? `${row.hairRecoveryRate}%` : "0%" }}
        </template>
      </el-table-column>
      <el-table-column
        label="净回收率"
        prop="cleanRecoveryRate"
        key="cleanRecoveryRate"
        align="center"
      >
        <template #default="{ row }">
          {{ row.cleanRecoveryRate ? `${row.cleanRecoveryRate}%` : "0%" }}
        </template>
      </el-table-column>
      <el-table-column
        label="年化收益率"
        prop="annualizedReturn"
        key="annualizedReturn"
        align="center"
      >
        <template #default="{ row }">
          {{ row.annualizedReturn ? `${row.annualizedReturn}` : "0" }}
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      :autoScroll="false"
      @pagination="getList"
    />
  </div>
</template>

<script setup>
import { selectCensusRevenue } from "@/api/report/dataOverview.js";
import { getTreeMenu } from "@/api/assets/zccasemanage.js";
const { proxy } = getCurrentInstance();
const rangFields = ["createTime"]; //范围字段
const transferorList = ref([]);
const assetBatchList = ref([]);
//表格参数
const total = ref(0);
const loading = ref(false);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  createTime: [],
  assetBatch: [],
});
//表单参数
const dataList = ref([]);

//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    createTime: [],
  };
  getList();
}

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//查询参数
function getList() {
  loading.value = true;
  const req = JSON.parse(JSON.stringify(queryParams.value));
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
  selectCensusRevenue(proxy.addFieldsRange(req, rangFields))
    .then((res) => {
      loading.value = false;
      total.value = res.total;
      dataList.value = res.rows;
    })
    .catch(() => {
      loading.value = false;
    });
}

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

provide("getList", Function, true);
getList();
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
