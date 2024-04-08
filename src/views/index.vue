<template>
  <div class="app-container home">
    <div
      class="over-data-overview"
      v-if="checkPermi(['report:dataOverview:overview'])"
    >
      <div class="over-title">
        <div class="dot"></div>
        <span class="title-icon">数据概览</span>
      </div>
      <div class="explain ml20">注：数据每天实时更新</div>
      <div class="over-content">
        <div class="over-box">
          <div class="over-box-title">
             <el-form
                :model="queryParams"
                ref="queryRef"
                class="mt10"
                style="margin-left:-20px"
                :inline="true"
                label-width="68px"
              > 
              <el-form-item label="年份:" prop="year">
                  <el-date-picker
                    v-model="queryParams.year"
                    value-format="YYYY"
                    type="year"
                    :clearable="false"
                    :editable="false"
                    style="width: 200px"
                    placeholder="请选择年份"
                    @change="getLineMap()"
                     :disabled-date="(time) => {return time.getTime() <= new Date('2022-01-01').getTime()}"
                ></el-date-picker>
              </el-form-item>
             </el-form>
          </div>
          <div class="over-box-content" style="height: 850px">
            <assestChartsVue ref="assestChartsVueRef" />
            <div class="over-box-data" style="width: 45%">
              <div class="explain">注：数据每日凌晨更新</div>
              <div class="over-box-sub">
                <progressBar
                  v-if="
                    dataList.residualDebtTotalAsset && dataList.recoveryTotalTotalAsset
                  "
                  :schedule="parseFloat(
                  numFilter(
                      (dataList.recoveryTotalTotalAsset /
                        (dataList.residualDebtTotalAsset + dataList.recoveryBelonged)) *
                        100
                    )
                  )
                  "
                />
                <progressBar v-else :schedule= 0 />
              </div>
              <div class="over-box-data-table">
                <table>
                  <thead>
                    <tr>
                      <th style="width: 30%">初始债权总金额</th>
                      <th style="width: 30%">剩余债权总金额</th>
                      <th style="width: 20%">总笔数</th>
                      <th style="width: 20%">总户数</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{{ numFilter(dataList.initialDebtTotalAsset) || 0 }}元</td>
                      <td>{{ numFilter(dataList.residualDebtTotalAsset) || 0 }}元</td>
                      <td>{{ proxy.formatAmountWithComma(dataList.penNumberTotalAsset || 0) }}笔</td>
                      <td>{{ proxy.formatAmountWithComma(dataList.householdsTotalAsset || 0) }}户</td>
                    </tr>
                  </tbody>
                </table>
                <table style="width:100% ;border-top:none;">
                  <thead>
                    <tr>
                      <th style="width: 30%">已入账回收总额</th>
                      <th style="width: 30%">未入账回收总额</th>
                      <th colspan="2" style="width:40%;">回收总额</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{{ numFilter(dataList.recoveryBelonged) || 0 }}元</td>
                      <td>{{ numFilter(dataList.recoveryNotBelonged) || 0 }}元</td>
                      <td>{{ numFilter(dataList.recoveryTotalTotalAsset) || 0 }}元</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div class="data-table">
              <div class="text-right" style="margin-bottom:50px">
                <div class="explain" style="float: left">注：数据每天实时更新</div>
                <el-button
                  type="primary"
                  v-if="checkPermi(['report:dataOverview:export'])"
                  @click="handleDowlLoad"
                  >导出</el-button
                >
              </div>
              <el-table :data="typeList">
                <el-table-column label="类型" key="type" prop="type" />
                <el-table-column
                  label="初始债权总金额"
                  key="initialDebtTotal"
                  prop="initialDebtTotal"
                >
                  <template #default="{ row }">
                    {{ proxy.numFilter(row.initialDebtTotal || 0) }}
                  </template>
                </el-table-column>
                <el-table-column
                  label="剩余债权总金额"
                  key="residualDebtTotal"
                  prop="residualDebtTotal"
                >
                  <template #default="{ row }">
                    {{ proxy.numFilter(row.residualDebtTotal || 0) }}
                  </template>
                </el-table-column>
                <el-table-column
                  label="回收总额"
                  key="recoveryTotalTotal"
                  prop="recoveryTotalTotal"
                >
                  <template #default="{ row }">
                    {{ proxy.numFilter(row.recoveryTotalTotal || 0) }}
                  </template>
                </el-table-column>
                <el-table-column
                  label="总户数"
                  key="householdsTotal"
                  prop="householdsTotal"
                  :width="80"
                >
                  <template #default="{ row }">
                    {{ proxy.formatAmountWithComma(row.householdsTotal || 0) }}
                  </template>
                </el-table-column>
                <el-table-column
                  label="总笔数"
                  key="penNumberTotal"
                  prop="penNumberTotal"
                  :width="80"
                >
                  <template #default="{ row }">
                    {{ proxy.formatAmountWithComma(row.penNumberTotal || 0) }}
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 资产批次维度 -->
    <assetDimensionVue
      ref="assetDimensionVueRef"
      v-if="checkPermi(['report:dataOverview:assetDimensionVue'])"
    />
    <!-- 机构维度 -->
    <institutionalVue
      ref="institutionalDimensionVueRef"
      v-if="checkPermi(['report:dataOverview:institutionalVue'])"
    />
    <!-- 时间维度 -->
    <timeDimensionVue
      ref="timeDimensionVueRef"
      v-if="checkPermi(['report:dataOverview:timeDimensionVue'])"
    />
    <!-- 收益指标 -->
    <incomeDimensionVue
      ref="incomeDimensionVueRef"
      v-if="checkPermi(['report:dataOverview:incomeDimensionVue'])"
    />
  </div>
</template>

<script setup name="Index">
const version = ref("3.4.0");
import { Memo } from "@element-plus/icons-vue";
import {
  selectBatchDimension,
  selectTeamTypeData,
  lineChartData
} from "@/api/report/dataOverview";
import { numFilter, bankNumFilter } from "@/utils/common.js";
import * as echarts from "echarts";
import progressBar from "@/components/ProgressBar/index.vue";
import assetDimensionVue from "../views/report/dataOverview/page/assetDimension.vue";
import institutionalVue from "../views/report/dataOverview/page/institutional.vue";
import timeDimensionVue from "../views/report/dataOverview/page/timeDimension.vue";
import incomeDimensionVue from "../views/report/dataOverview/page/incomeDimension.vue";
import assestChartsVue from "../views/report/dataOverview//components/assestCharts.vue";
import { checkPermi } from "@/utils/permission";

function goTarget(url) {
  window.open(url, "__blank");
}
//全局参数
const router = useRouter();
const { proxy } = getCurrentInstance();
//概览数据
const dataList = ref({});
//类型机构数据
const typeList = ref([]);
//资产总金额
const assestMoney = ref(0);
//已委案总数额
const finAssestMoney = ref(0);
//未委案数额
const notAssestMoney = ref(0);
//查询参数
const queryParams = ref({
  year:new Date().getFullYear().toString()
})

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
}

//获取折线图数据
function getLineMap(){
  let req = JSON.parse(JSON.stringify(queryParams.value))
  req.generationTime = `${queryParams.value.year}-01-01`;
  lineChartData(req).then((res) =>{
    getMap(res.data);
  })
}

// 导出
function handleDowlLoad() {
  proxy.downloadforjson('/caseManage/data/overview/export',typeList.value,`各类型机构数据_${+new Date()}.xlsx`)
}
getTeamTypeData();
// 获取各类型机构数据统计
function getTeamTypeData() {
  selectTeamTypeData().then((res) => {
    typeList.value = res.data;
  });
}
// //生成图表
function getMap(data) {
  proxy.$refs["assestChartsVueRef"]?.getMap(data);
}
onMounted(() => {
  getList();
  getLineMap();
});
</script>

<style scoped lang="scss">
.data-table{
  padding-bottom: 20px;
}
.home {
  blockquote {
    padding: 10px 20px;
    margin: 0 0 20px;
    font-size: 17.5px;
    border-left: 5px solid #eee;
  }
  hr {
    margin-top: 20px;
    margin-bottom: 20px;
    border: 0;
    border-top: 1px solid #eee;
  }
  .col-item {
    margin-bottom: 20px;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: "open sans", "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h4 {
    margin-top: 0px;
  }

  h2 {
    margin-top: 10px;
    font-size: 26px;
    font-weight: 100;
  }

  p {
    margin-top: 10px;

    b {
      font-weight: 700;
    }
  }

  .update-log {
    ol {
      display: block;
      list-style-type: decimal;
      margin-block-start: 1em;
      margin-block-end: 1em;
      margin-inline-start: 0;
      margin-inline-end: 0;
      padding-inline-start: 40px;
    }
  }
}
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
.data-table {
  display: inline-block;
  width: 45%;
  padding-bottom: 20px;
  margin-top: 138px;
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
              tr > th {
                border-bottom: 1px solid #dcdfe6;
                border-right: 1px solid #dcdfe6;
                padding: 18px 20px;
                font-size: 16px;
                color: #909399;
                font-weight: 400;
              }
              tr > th:last-child {
                border-right: none;
              }
            }
            tbody {
              tr > td {
                border-right: 1px solid #dcdfe6;
                padding: 18px 20px;
                font-size: 16px;
                color: #909399;
                font-weight: 400;
                text-align: center;
                color: var(--theme);
              }
              tr > td:last-child {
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
  }
}

.sub-content {
  width: 100%;
  .sub-back {
    position: absolute;
    height: 30px;
  }
}
:deep(.data-table .el-table tr){
  height: 48px;
}
</style>

