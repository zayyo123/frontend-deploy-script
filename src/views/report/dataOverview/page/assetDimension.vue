<template>
  <div class="asset-dimension">
    <div class="dimension-title">
      <div class="dot"></div>
      <span class="title-icon">资产批次维度</span>
    </div>
    <div class="explain ml20">注：数据每日凌晨更新</div>
    <el-form
      :model="queryParams"
      class="form-content"
      ref="queryRef"
      :inline="true"
      label-width="100px"
    >
      <el-form-item class="mar0 ml20" label="资产批次号" prop="assetBatchArr">
        <el-tree-select
          v-model="queryParams.assetBatchArr"
          :data="assetBatchList"
          placeholder="请输入或选择资产批次号"
          node-key="id"
          clearable
          filterable
          :reserve-keyword="false"
          multiple
          style="width: 260px"
          collapse-tags
          collapse-tags-tooltip
          :max-collapse-tags="3"
          :render-after-expand="false"
        />
      </el-form-item>
      <el-form-item class="mar0" label="转让方" prop="transferorArr">
        <el-select
          v-model="queryParams.transferorArr"
          placeholder="请输入或选择转让方"
          clearable
          filterable
          multiple
          collapse-tags
          collapse-tags-tooltip
          :max-collapse-tags="3"
          :reserve-keyword="false"
          style="width: 260px"
          @focus="OwnerList"
        >
          <el-option
            v-for="item in transferorList"
            :key="item.info"
            :label="item.label"
            :value="item.info"
          />
        </el-select>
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
        :width="200"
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
        label="初始本金规模"
        prop="initialPrincipal"
        key="initialPrincipal"
        sortable="initialPrincipal"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.initialPrincipal || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="初始债权"
        prop="initialDebt"
        key="initialDebt"
        sortable="initialDebt"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.initialDebt || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="回收金额"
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
        label="回收率"
        prop="recoveryRate"
        key="recoveryRate"
        sortable="recoveryRate"
        align="center"
      >
        <template #default="{ row }">
          {{ row.recoveryRate ? `${row.recoveryRate}%` : "0%" }}
        </template>
      </el-table-column>
      <el-table-column
        label="回款目标"
        prop="paymentTarget"
        key="paymentTarget"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.paymentTarget || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="目标回收周期"
        prop="recyclingCycle"
        key="recyclingCycle"
        align="center"
        :width="220"
      >
        <template #default="{ row }">
          {{ row.recyclingCycle ? row.recyclingCycle : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="回收进度" align="center" sortable="recyclingProgress" :width="250">
        <template #default="{ row }">
          <div class="recoery-box">
            <div class="recoery-back">
              <div
                class="recoery-sch"
                :style="`width:${
                  row.recyclingProgress ? row.recyclingProgress : 0
                }%`"
              ></div>
            </div>
          </div>
          <div class="recoery-data">{{ row.recyclingProgress }}%</div>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      :autoScroll="false"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script setup>
import { getOwners } from "@/api/assets/casemanage.js";
import { getTreeMenu } from "@/api/assets/zccasemanage.js";
import { selectCensusBatch } from "@/api/report/dataOverview.js";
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
});
//表单参数
const dataList = ref([]);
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
    assetBatch: undefined,
    transferor: undefined,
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
  // loading.value = true;
  let req = JSON.parse(JSON.stringify(queryParams.value));
  if (req.assetBatchArr && Array.isArray(req.assetBatchArr)) {
    req.assetBatchList = req.assetBatchArr
      .map((item) => item.split(":")[1])
      .join(",");
  }
  if (req.transferorArr && Array.isArray(req.transferorArr)) {
    req.transferorList = req.transferorArr.join(",");
  }

  selectCensusBatch(req)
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
</script>

<style scoped lang="scss">
.asset-dimension {
  margin-top: 40px;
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
