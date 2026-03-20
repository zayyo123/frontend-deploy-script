<template>
  <div class="over-data-overview">
    <div class="over-title">
      <div class="dot"></div>
      <span class="title-icon">数据概览</span>
    </div>
    <div class="explain ml20">注：数据每天实时更新</div>
    <div class="over-content">
      <div class="over-box">
        <div class="over-box-title">
          <el-form :model="queryParams" ref="queryRef" class="mt10" style="margin-left:-20px" :inline="true"
            label-width="68px">
            <el-form-item label="年份:" prop="dateRange">
              <el-date-picker v-model="queryParams.dateRange" value-format="YYYY" type="yearrange" :clearable="false"
                :editable="false" style="width: 300px" range-separator="至" start-placeholder="开始年份" end-placeholder="结束年份" @change="getLineMap()"
                :disabled-date="(time) => { const year = time.getFullYear(); const currentYear = new Date().getFullYear(); return year < 2022 || year > currentYear }" />
            </el-form-item>
          </el-form>
        </div>
        <div class="over-box-content">
          <div class="over-box-data">
            <assestChartsVue ref="assestChartsVueRef" />
            <div class="chart-table-wrapper">
              <div class="explain">注：数据每天实时更新</div>
              <el-table :data="tableData" class="chart-table" style="width: 100%">
            <el-table-column label="初始债权总金额" prop="initialDebtTotalAsset" min-width="140">
              <template #default="{ row }">
                {{ proxy.numFilter(row.initialDebtTotalAsset || 0) }}
              </template>
            </el-table-column>
            <el-table-column label="初始债权本金" prop="initialDebtPrincipal" min-width="140">
              <template #default="{ row }">
                {{ proxy.numFilter(row.initialDebtPrincipal || 0) }}
              </template>
            </el-table-column>
            <el-table-column label="资产总笔数" prop="penNumberTotalAsset" min-width="120">
              <template #default="{ row }">
                {{ row.penNumberTotalAsset || 0 }}
              </template>
            </el-table-column>
            <el-table-column label="资产总户数" prop="householdsTotalAsset" min-width="120">
              <template #default="{ row }">
                {{ row.householdsTotalAsset || 0}}
              </template>
            </el-table-column>
            <el-table-column label="已入账总额" prop="accountedTotal" min-width="140">
              <template #default="{ row }">
                {{ proxy.numFilter(row.accountedTotal || 0) }}
              </template>
            </el-table-column>
            <el-table-column label="累计本金回收率" prop="cumulativePrincipalRecoveryRate" min-width="160">
              <template #default="{ row }">
                {{ zeroizeTwo((row.cumulativePrincipalRecoveryRate * 100) || 0) }}%
              </template>
            </el-table-column>
            <el-table-column label="累计账款回收率" prop="cumulativeDebtRecoveryRate" min-width="160">
              <template #default="{ row }">
                {{ zeroizeTwo((row.cumulativeDebtRecoveryRate * 100) || 0) }}%
              </template>
            </el-table-column>
            <el-table-column label="已结清户数" prop="settledHouseholds" min-width="120">
              <template #default="{ row }">
                {{ row.settledHouseholds || 0 }}
              </template>
            </el-table-column>
            <el-table-column label="已停催户数" prop="stoppedHouseholds" min-width="120">
              <template #default="{ row }">
                {{ row.stoppedHouseholds || 0 }}
              </template>
            </el-table-column>
            <el-table-column label="未结清户数" prop="unsettledHouseholds" min-width="120">
              <template #default="{ row }">
                {{ row.unsettledHouseholds || 0}}
              </template>
            </el-table-column>
              </el-table>
               <div class="endExplain">注：未结清户数 = 资产总户数-已结清户数</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup name="DataOverview">
import {
  selectBatchDimension,
  newLineChartData,
  getAssetSummary
} from "@/api/report/dataOverview";
import assestChartsVue from "../components/assestCharts.vue";
import { getCurrentInstance, onMounted, ref } from "vue";

const { proxy } = getCurrentInstance();

//概览数据
const dataList = ref({});
//资产总金额
const assestMoney = ref(0);
//已委案总数额
const finAssestMoney = ref(0);
//未委案数额
const notAssestMoney = ref(0);
//查询参数
const queryParams = ref({
  dateRange: []
})

//表格数据
const tableData = ref([
  {
    initialDebtTotal: 0,
    initialDebtPrincipal: 0,
    totalPenNumber: 0,
    totalHouseholds: 0,
    enteredTotalAmount: 0,
    principalRecoveryRate: 0,
    accountRecoveryRate: 0,
    clearedHouseholds: 0,
    stoppedHouseholds: 0,
    unclearedHouseholds: 0,
    remarks: ''
  }
])

function zeroizeTwo(num) {
  const strNum = String(num);
  if (strNum.includes(".") && strNum.split(".")[1].length > 2) {
    const index = strNum.indexOf(".");
    return strNum.substring(0, index + 3);
  } else if (strNum.includes(".") && strNum.split(".")[1].length == 1) {
    return strNum + "0";
  } else if (!strNum.includes(".")) {
    return strNum + ".00";
  } else {
    return strNum;
  }
}

//获取数据
function getList() {
  selectBatchDimension().then((res) => {
    dataList.value = res.data;
    assestMoney.value =
      res.data.residualDebtTotalAsset + res.data.recoveryBelonged;
    finAssestMoney.value =
      res.data.residualDebtCommittedCase + res.data.recoveryTotalCommittedCase;
    notAssestMoney.value =
      res.data.residualDebtUncommittedCase +
      res.data.recoveryTotalUncommittedCase;
  });

  getAssetSummary().then(res => {
    tableData.value = [res.data]
  }).catch(err => {
    console.error(err)
  })
}

//获取折线图数据
function getLineMap() {
  let req = {};
  if (queryParams.value.dateRange && queryParams.value.dateRange.length === 2) {
    req.startYear = parseInt(queryParams.value.dateRange[0]);
    req.endYear = parseInt(queryParams.value.dateRange[1]);
  }
  newLineChartData(req).then((res) => {
    getMap(res.data);
  })
}

// //生成图表
function getMap(data) {
  proxy.$refs["assestChartsVueRef"]?.getMap(data);
}

onMounted(() => {
  getList();
  // 设置默认日期范围为当前年份
  const currentYear = new Date().getFullYear();
  queryParams.value.dateRange = [`${currentYear}`, `${currentYear}`];
  getLineMap();
});
</script>

<style scoped lang="scss">
.over-data-overview {
  box-shadow: 0 0px 4px 0 rgba(0, 0, 0, 0.2), 0 0px 3px 0 rgba(0, 0, 0, 0.19);
}

.over-title {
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

.explain {
  color: #999;
}

.over-content {
  padding: 0px 20px;

  .over-box {
    display: inline-block;
    width: 100%;
    vertical-align: top;

    &-title {
      height: 40px;
      font-size: 22px;
      color: #3f3f3f;
      line-height: 60px;

      span {
        padding-left: 10px;
        border-left: 4px solid var(--theme);
      }
    }

    &-content {
      width: 100%;

      .over-box-data {
        display: inline-block;
        width: 100%;
        height: 100%;
        margin-top: 40px;
        margin-right: 5%;
        vertical-align: top;

        .over-box-sub {
          margin-top: 30px;
        }

        .over-box-data-table {
          table {
            width: 100%;
            border: 1px solid #dcdfe6;
            border-collapse: collapse;

            thead {
              background-color: #eeeff4;

              tr>th {
                border-bottom: 1px solid #dcdfe6;
                border-right: 1px solid #dcdfe6;
                padding: 18px 20px;
                font-size: 16px;
                color: #909399;
                font-weight: 400;
              }

              tr>th:last-child {
                border-right: none;
              }
            }

            tbody {
              tr>td {
                border-right: 1px solid #dcdfe6;
                padding: 18px 20px;
                font-size: 16px;
                color: #909399;
                font-weight: 400;
                text-align: center;
                color: var(--theme);
              }

              tr>td:last-child {
                border-right: none;
              }
            }
          }
        }

        .over-box-data-tooltip {
          margin-top: 20px;

          .tooltip-item {
            font-size: 16px;
            display: inline-block;
            width: 300px;
            height: 40px;
            line-height: 40px;

            span {
              font-size: 18px;
              color: var(--theme);
            }
          }

          .tooltip-item::before {
            content: "";
            display: inline-block;
            width: 30px;
            height: 10px;
            background-color: #8492a6;
            border-radius: 5px;
            margin-right: 10px;
          }

          .tooltip-item:nth-of-type(1)::before {
            background-color: var(--theme);
          }
        }
      }
    }
    .over-box-content{
        padding-bottom: 20px;
    }
  }
}

.chart-table-wrapper {
  margin-top: 40px;
}

.chart-table {
  margin-top: 20px;
}

.endExplain{
  margin-top: 10px;
  color: #999;
}

:deep(.data-table .el-table tr) {
  height: 48px;
}
</style>
