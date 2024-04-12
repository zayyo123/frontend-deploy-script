<template>
  <div class="asset-dimension">
    <div class="dimension-title">
      <div class="dot"></div>
      <span class="title-icon">机构维度</span>
    </div>
    <div class="explain ml20">注：数据每日凌晨更新</div>
    <el-form
      :model="queryParams"
      class="form-content"
      ref="queryRef"
      :inline="true"
      label-width="90px"
    >
      <el-form-item class="mar0" label="机构类别" prop="cnameArr">
        <el-select
          v-model="queryParams.teamType"
          placeholder="请输入或选择机构类型"
          @focus="getTeamOptions"
          clearable
          filterable
          style="width: 200px"
          :reserve-keyword="false"
        >
          <el-option
            v-for="item in teamOptions"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="日期" prop="createdTime">
        <el-date-picker
          v-model="queryParams.generationTime"
          value-format="YYYY-MM-DD"
          type="month"
          :clearable="false"
          :editable="false"
          placeholder="选择年份"
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item>
        <el-button icon="Refresh" @click="antiShake(resetQuery)"> 重置 </el-button>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">
          搜索
        </el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList">
      <el-table-column label="机构类别" align="center" key="teamType" prop="teamType">
        <template #default="{ row }">
          {{ row.teamType ? row.teamType : "--" }}
        </template>
      </el-table-column>
      <el-table-column
        label="机构名称"
        align="center"
        :width="180"
        key="teamName"
        prop="teamName"
      >
        <template #default="{ row }">
          {{ row.teamName ? row.teamName : "--" }}
        </template>
      </el-table-column>
      <el-table-column
        label="日期"
        align="center"
        key="generationTimeString"
        prop="generationTimeString"
      >
        <template #default="{ row }">
          {{ row.generationTimeString ? row.generationTimeString : "--" }}
        </template>
      </el-table-column>
      <el-table-column
        label="委案金额"
        align="center"
        key="commissionAmount"
        prop="commissionAmount"
        sortable="commissionAmount"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.commissionAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="委案户数"
        prop="commissionHouseholds"
        key="commissionHouseholds"
        sortable="commissionHouseholds"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.commissionHouseholds || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="目前坐席数量"
        prop="seatsNumber"
        key="seatsNumber"
        sortable="seatsNumber"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.seatsNumber || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="目前在案金额"
        prop="recordedAmount"
        sortable="recordedAmount"
        key="recordedAmount"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.recordedAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="目前在案户数"
        prop="recordedNumber"
        sortable="recordedNumber"
        key="recordedNumber"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.recordedNumber || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="累计回收率"
        prop="recoveryRate"
        sortable="recoveryRate"
        key="recoveryRate"
        align="center"
      >
        <template #default="{ row }">
          {{ row.recoveryRate ? `${row.recoveryRate}%` : "0%" }}
        </template>
      </el-table-column>
      <el-table-column
        label="累计结佣金额"
        prop="settlementAmount"
        sortable="settlementAmount"
        key="settlementAmount"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.settlementAmount || "--") }}
        </template>
      </el-table-column>
      <el-table-column
        label="本月催记量"
        prop="monthReminderQuantity"
        sortable="monthReminderQuantity"
        key="monthReminderQuantity"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.monthReminderQuantity || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="人均案件量"
        prop="caseVolume"
        sortable="caseVolume"
        key="caseVolume"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.caseVolume || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="催记总量"
        prop="reminderTotal"
        sortable="reminderTotal"
        key="reminderTotal"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.reminderTotal || 0) }}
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
import { selectDictData } from "@/api/team/team";
import { selectCensusCreate } from "@/api/report/dataOverview.js";
const teamOptions = ref([]);
const batchNumList = ref([]);
const { proxy } = getCurrentInstance();
//表格参数
const total = ref(0);
const loading = ref(false);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  generationTime: getNowDate(),
  teamType: undefined,
});
//表单参数
const dataList = ref([]);
//获取机构名称
function getTeamOptions(val) {
  selectDictData()
    .then((res) => {
      teamOptions.value = res.data;
    })
    .finally(() => {});
}
getTeamOptions();

// 选择月份
function selectMonth(val) {
  if (!queryParams.value.year) {
    proxy.$modal.msgWarning("请选择年份！");
    return false;
  }
  if (val == queryParams.value.month) {
    queryParams.value.month = undefined;
    return false;
  }
  queryParams.value.month = val;
}

//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    generationTime: getNowDate(),
    teamType: undefined,
  };
  getList();
}

//获取当前时间
function getNowDate() {
  let date = new Date();
  return `${date.getFullYear()}-${date.getMonth() + 1 > 10?(date.getMonth() + 1):"0"+(date.getMonth() + 1)}-01`;
}

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//查询参数
function getList() {
  loading.value = true;
  selectCensusCreate(queryParams.value)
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
.created-time {
  display: flex;
  align-items: center;
  :deep(.el-date-editor) {
    margin-right: 15px;
  }
  :deep(.el-button) {
    padding: 8px 12px;
  }
}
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
  .form-content {
    margin: 10px 0px;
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
