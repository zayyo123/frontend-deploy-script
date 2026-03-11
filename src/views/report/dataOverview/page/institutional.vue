<template>
  <div class="asset-dimension">
    <div class="dimension-title">
      <div class="dot"></div>
      <span class="title-icon">机构维度</span>
    </div>
    <div class="explain ml20">注：数据实时进行更新</div>
    <el-form :model="queryParams" class="form-content" ref="queryRef" :inline="true" label-width="90px">
      <el-form-item class="mar0" label="机构类别">
        <el-row style="width: 240px">
          <el-col :span="11">
            <el-select style="width: 260px" v-model="queryParams.teamLevelType" placeholder="请选择"
              @focus="getTeamOptions" @change="changeCategory" clearable>
              <el-option v-for="(item, index) in teamOptions" :key="index" :label="item.teamType"
                :value="item.teamType" />
            </el-select>
          </el-col>
          <el-col :span="2"></el-col>
          <el-col :span="11">
            <el-select v-model="queryParams.teamType" style="width: 260px" placeholder="请选择" clearable>
              <el-option v-for="(item, index) in lawyerOptions" :key="index" :label="item" :value="item"></el-option>
            </el-select>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item class="mar0" label="日期" prop="createdTime">
        <el-date-picker v-model="queryParams.generationTime" value-format="YYYY-MM-DD" type="month" :clearable="false"
          :editable="false" placeholder="选择年份" style="width: 240px" />
      </el-form-item>
      <el-form-item>
        <el-button icon="Refresh" @click="antiShake(resetQuery)"> 重置 </el-button>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">
          搜索
        </el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @sort-change="handleSortChange">
      <el-table-column label="机构类别" align="center" key="teamType" prop="teamType">
        <template #default="{ row }">
          <span v-if="row.teamLevelType && row.teamType">
            {{ row.teamLevelType }} - {{ row.teamType }}
          </span>
          <span v-else>--</span>
        </template>
      </el-table-column>
      <el-table-column label="机构名称" align="center" :width="180" key="teamName" prop="teamName">
        <template #default="{ row }">
          {{ row.teamName ? row.teamName : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="日期" align="center" :width="180" key="generationTimeString" prop="generationTimeString">
        <template #default="{ row }">
          {{ row.generationTimeString ? row.generationTimeString : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="委案债权总金额" align="center" key="commissionAmount" 
        prop="commissionAmount">
        <template #default="{ row }">
          {{ proxy.numFilter(row.commissionAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="委案本金" align="center" key="commissionPrincipal" 
        prop="commissionPrincipal">
        <template #default="{ row }">
          {{ proxy.numFilter(row.commissionPrincipal || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="委案户数" align="center" key="commissionHouseholds" 
        prop="commissionHouseholds">
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.commissionHouseholds || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="当月回款额" align="center" key="repaymentAmount" 
        prop="repaymentAmount">
        <template #default="{ row }">
          {{ proxy.numFilter(row.repaymentAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="当月本金回收率" align="center" key="principalRecoveryRate" 
        prop="principalRecoveryRate">
        <template #default="{ row }">
          {{ row.principalRecoveryRate ? `${row.principalRecoveryRate}%` : "0%" }}
        </template>
      </el-table-column>
      <el-table-column label="当月账款回收率" align="center" key="accountRecoveryRate" 
        prop="accountRecoveryRate">
        <template #default="{ row }">
          {{ row.accountRecoveryRate ? `${row.accountRecoveryRate}%` : "0%" }}
        </template>
      </el-table-column>
      <el-table-column label="本月催记量" align="center" key="reminderQuantity" 
        prop="reminderQuantity">
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.reminderQuantity || 0) }}
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" :autoScroll="false" @pagination="getList" />
  </div>
</template>

<script setup>
import { selectDictData } from "@/api/team/team";
import { selectCensusCreate } from "@/api/report/dataOverview.js";
const teamOptions = ref([]);
const lawyerOptions = ref([]);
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
  teamLevelType: undefined,
});
//表单参数
const dataList = ref([]);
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

//获取机构名称
function getTeamOptions(val) {
  selectDictData()
    .then((res) => {
      teamOptions.value = res.data;
    })
    .finally(() => { });
}
getTeamOptions();

function handleSortChange({ prop, order }) {
  const orderByObj = {
    commissionAmount: 1,
    commissionHouseholds: 2,
    seatsNumber: 3,
    recordedAmount: 4,
    recordedNumber: 5,
    recoveryRate: 6,
    settlementAmount: 7,
    monthReminderQuantity: 8,
    caseVolume: 9,
    reminderTotal: 10,
  };
  queryParams.value.orderBy = orderByObj[prop];
  queryParams.value.sortOrder = proxy.orderEnum[order];
  getList();
}

//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    generationTime: getNowDate(),
    teamType: undefined,
    teamLevelType: undefined,
  };
  lawyerOptions.value = [];
  getList();
}

//获取当前时间
function getNowDate() {
  let date = new Date();
  return `${date.getFullYear()}-${date.getMonth() + 1 > 10 ? date.getMonth() + 1 : "0" + (date.getMonth() + 1)
    }-01`;
}

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

const resetTeamTree = () => {
  lawyerOptions.value = [];
  queryParams.value.teamType = undefined;
};

// 处理机构下拉
const changeCategory = (value) => {
  if (value) {
    resetTeamTree();
    const lawyerArr = teamOptions.value.filter((item) => item.teamType == value);
    lawyerArr.forEach((item) => {
      lawyerOptions.value = item.categoryList;
    });
  } else {
    resetTeamTree();
  }
};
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
