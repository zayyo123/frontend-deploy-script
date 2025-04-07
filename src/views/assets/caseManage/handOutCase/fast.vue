<template>
  <div class="app-container">
    <div class="wcc-el-steps">
      <el-steps :active="stepActive" align-center>
        <el-step title="选择机构" />
        <el-step title="预览结果" />
        <el-step title="完成" />
      </el-steps>
    </div>
    <div v-show="stepActive === 0">
      <div class="table-container">
        <el-form :model="form" :rules="rules" ref="formRef" label-width="124px">
          <div class="table-title">分案规则</div>
          <div class="table-content pl20">
            默认规则：<br />
            1、只分配资产未分配的委托案件池的案件，其中留案通过的案件、留案待资产管理端审核的案件不分配；<br />
            2、案件状态为结清还款的案件不分配，部分还款的案件优先分配；<br />
            3、状态为停催的案件不分配；
          </div>
          <div class="table-title">搜索结果</div>
          <div class="table-content result-list">
            <div class="result-item" v-for="v in resultList" :key="v">
              <div class="item-title">{{ v.label }}
                <el-tooltip effect="dark" v-if="v.desc" :content="v.desc" placement="top">
                  <el-icon>
                    <WarningFilled />
                  </el-icon>
                </el-tooltip>
              </div>
              <div class="result-item-value result-list-value">
                {{ v.isMoney ? formatAmountWithComma(queryRes[v.prop]) : queryRes[v.prop] }}
              </div>
            </div>
          </div>
          <div class="table-title">分案模式</div>
          <div class="table-content">
            <el-form-item label="分案模式">
              <el-checkbox v-model="form.jointDebt" @change="handleChangeJoinDebt" :label="true">
                共债分案
              </el-checkbox>
              <el-checkbox v-model="form.intervalMonth" :label="true">
                隔月分案
              </el-checkbox>
              <div style="width: 240px" v-if="form.intervalMonth" class="ml20">
                <el-date-picker v-model="form.intervaDate" value-format="YYYY-MM-DD" type="daterange"
                  start-placeholder="开始时间" end-placeholder="结束时间" />
              </div>
            </el-form-item>
            <div class="description">
              共债分案：将所有共债案件单独列出来，统一进行分配；同一批次的共债案件需全部在本次分配范围内才支持进行分配;<br />
              隔月分案：所选时间段分过的案件，本月不重复分给同一机构;<br />
              同时勾选：共债优先，为共债的案件系统会优先分配给同一催员，仅支持所选择的案件里的所有共债进行分配；隔月分案不重复分配至同一催员;
            </div>
          </div>
          <div class="table-content result-list jointDebtList" v-if="form.jointDebt">
            <div class="result-item" v-for="v in jointDebtList" :key="v">
              <div class="result-item-label">{{ v.label }}
                <el-tooltip effect="dark" v-if="v.desc" :content="v.desc" placement="top">
                  <el-icon>
                    <WarningFilled />
                  </el-icon>
                </el-tooltip>
              </div>
              <div class="result-item-value">
                {{ v.isMoney ? formatAmountWithComma(jointDebtInfo[v.prop]) : jointDebtInfo[v.prop] }}
              </div>
            </div>
          </div>
          <div class="table-title">分配模式</div>
          <div class="table-content">
            <el-form-item label="分配模式" prop="allocationMode">
              <el-radio-group v-model="form.allocationMode" size="default">
                <el-radio v-for="item in modeList" :key="item.value" :label="item.value">{{ item.label }}</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="是否携带记录" prop="bringDiary">
              <el-radio-group v-model="form.bringDiary" size="default" @change="bringDiaryChange">
                <el-radio :label="true">携带</el-radio>
                <el-radio :label="false">不携带</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item v-if="form.bringDiary" label="携带范围" prop="aiDringDiary">
              <el-radio-group v-model="form.aiDringDiary" size="default">
                <el-radio label="A">是，仅携带本机构历史记录</el-radio>
                <el-radio label="B">否，携带历史所有机构的历史记录</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item v-if="form.bringDiary" label="历史记录类别" prop="historicalCate">
              <el-checkbox-group v-model="form.historicalCate">
                <el-checkbox :label="1">催收记录</el-checkbox>
                <el-checkbox :label="3">调诉执记录</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </div>
          <div class="table-title">选择机构</div>
          <optTeam ref="optteamRef" class="table-content pl20" :type="form.allocationMode" :queryRes="queryRes" />
        </el-form>
      </div>
      <div class="text-center mt20">
        <el-button @click="toBack">返回</el-button>
        <el-button :loading="loading" v-show="stepActive === 0" type="primary" plain @click="nextstep">下一步</el-button>
      </div>
    </div>
    <Fragment v-show="stepActive === 1">
      <div v-if="schedule == 100">
        <div class="table-container step-two">
          <div class="table-title">分案目标（搜索结果）</div>
          <div class="result-list">
            <div class="result-item">
              <div class="result-item-label">可分配案件数量</div>
              <div class="result-item-value">{{ (previewData.caseNum || 0) }}</div>
            </div>
            <div class="result-item">
              <div class="result-item-label">总金额</div>
              <div class="result-item-value"> {{ proxy.formatAmountWithComma(previewData.caseMoney || 0) }}</div>
            </div>
          </div>
          <div class="table-title">分案模式</div>
          <div class="table-content">
            分案模式： <span v-if="form.jointDebt">共债分案</span>
            <span v-if="form.jointDebt && form.intervalMonth">、</span>
            <span v-if="form.intervalMonth">隔月分案</span>
          </div>
          <div class="table-title">分案规则设置</div>
          <div class="rules-list">
            <div class="rules-item">分案方式：快速分案</div>
            <div class="rules-item">
              分配模式：{{ modeList[form.allocationMode - 1].label }}
            </div>
            <div class="rules-item">
              是否携带记录：{{ form.bringDiary ? "是" : "否" }}
            </div>
            <div class="rules-item" v-if="form.bringDiary">
              是否携带历史记录：{{ bringDiaryInfo[form.aiDringDiary] || "--" }}
            </div>
            <div class="rules-item" v-if="form.historicalCate && form.historicalCate.length > 0">
              历史记录类别： {{ getHistoryRecord() }}
            </div>
          </div>
          <div class="table-title">预览分配结果</div>
          <el-table :data="previewData.teams">
            <el-table-column label="机构名称" prop="teamName" align="center" />
            <el-table-column label="案件总量" prop="totalCaseNum" align="center" />
            <el-table-column label="共债案件户数" prop="totalJointDebNum" align="center" v-if="form.jointDebt" />
            <el-table-column label="案件总金额" prop="totalCaseMoney"
              :formatter="row => formatAmountWithComma(row.totalCaseMoney)" align="center" />
            <el-table-column label="剩余本金" prop="totalCaseMoney"
              :formatter="row => formatAmountWithComma(row.totalCaseMoney)" align="center" />
            <el-table-column label="委案批次号" prop="entrustingCaseBatchNum" align="center" />
            <el-table-column label="委案时间" prop="entrustingCaseDate" align="center" />
            <el-table-column label="退案时间" prop="returnCaseDate" align="center" />
            <el-table-column label="回款目标" prop="targetBackMoney" :formatter="row => `${row.targetBackMoney}%`"
              align="center" />
          </el-table>
        </div>

        <div class="text-center mt20">
          <el-button @click="prevStep">上一步，选择机构</el-button>
          <el-button :loading="loading" type="primary" plain @click="submit">提交分案</el-button>
        </div>
      </div>
      <div :style="`display:${isShowDivisionalLoad}`">
        <divisionalLoad ref="divisionalLoadRef" :scheduleName="scheduleName" :getData="getDivisionalLoadData" />
      </div>
    </Fragment>
    <div v-show="stepActive === 2" class="step-item pt20">
      <div class="text-center reset-pwd">
        <div class="step-icon">
          <el-icon class="check-icon" color="#FFFFFF">
            <check />
          </el-icon>
        </div>
        <h2>
          分案申请已经提交成功，等待分案审核，审核通过后系统将自动执行分案操作!
        </h2>
      </div>
      <div class="text-center mt30">
        <el-button @click="toBack">返回</el-button>
      </div>
    </div>
  </div>
</template>

<script setup name="Fast">
import optTeam from "@/components/CaseOptTeam";
import {
  getFastAllocationQuery,
  fastAllocation,
} from "@/api/assets/casemanage/fast.js";
import { previewAllocationResults, getAllocatJointDebtApi } from "@/api/assets/casemanage.js";

import { numFilter } from "@/utils/common";

const { proxy } = getCurrentInstance();
const route = useRoute();
//进度名称
const scheduleName = ref(`case-manage-fast-schedule-${route.query.time}`);
const bringDiaryInfo = ref({
  A: "是，仅携带本机构历史记录",
  B: "否，携带历史所有机构的历史记录",
})
const stepActive = ref(0); //步骤
const loading = ref(false);
const queryRes = ref({
  caseIds: [],
  caseNum: 0,
  caseMoney: 0,
  assignedNum: 0,
  unAssignedNum: 0,
});
const modeList = [
  { label: "按案件数量分配", value: 1 },
  { label: "按案件数量百分比分配", value: 2 },
  { label: "按案件金额分配", value: 3 },
  { label: "按案件金额百分比分配", value: 4 },
];
const resultList = ref([
  { label: '案件量', prop: 'caseNum' },
  { label: '总金额', prop: 'caseMoney', isMoney: true },
  { label: '不可分配案件量', prop: 'unAssignedNum' },
  { label: '可分配案件量', prop: 'assignedNum' },
  { label: '可分配案件总金额', prop: 'assignedMoney', isMoney: true, desc: '剩余债权总额' },
  { label: '可分配案件债权总金额', prop: 'entrustMoneyTotal', isMoney: true, desc: '债权总金额' },
])
const jointDebtList = ref([
  { label: '案件量', prop: 'caseNum' },
  { label: '不可分配案件量', prop: 'unAssignedNum' },
  { label: '可分配案件量', prop: 'assignedNum' },
  { label: '可分配案件总金额', prop: 'entrustMoney', isMoney: true, desc: '债权总金额' },
  { label: '可分配案件剩余本金', prop: 'syYhPrincipal', isMoney: true },
])
const rangfiles = [
  "clientOverdueStart",
  "entrustingCaseDate",
  "returnCaseDate",
  "allocatedTime",
];

const data = reactive({
  form: {
    caseIds: [],
    allocationMode: 1,
    bringDiary: false,
    aiDringDiary: "A",
    allocationTeamList: [],
    jointDebt: false, // 共债分案
    intervalMonth: false, // 隔月分案
  },
  rules: {
    allocationMode: [{ required: true, message: "请选择", trigger: "change" }],
  },
});
const jointDebtInfo = ref({})
const isShowDivisionalLoad = ref("none");
const schedule = ref(0); // 进度值
const previewData = ref({
  //预览数据
  caseMoney: 0,
  caseNum: 0,
  teams: [],
});

const { form, rules } = toRefs(data);

onActivated(() => {
  try {
    const { checkedType, query } = JSON.parse(
      localStorage.getItem(`${route.query.time}`)
    );

    let obj = {
      allQuery: false,
      caseIdArrStr: undefined,
    };
    if (checkedType == "本页选中" || checkedType === undefined) {
      let arr = query;
      form.value.caseIds = arr;
      obj.caseIdArrStr = String(arr);
    } else {
      query.pageSize = undefined;
      query.pageNum = undefined;
      obj = JSON.parse(JSON.stringify(query));
      form.value.queryParam = proxy.addFieldsRange(obj, rangfiles);
    }
    getFastAllocationQuery(obj).then((res) => {
      queryRes.value = res.data;
    });
  } catch (error) {
    toBack();
  }
});

//是否携带催记选择
function bringDiaryChange(val) {
  !val && (form.value.aiDringDiary = "A");
}

function handleChangeJoinDebt(val) {
  if (!val) {
    return false
  }
  const { checkedType, query } = JSON.parse(localStorage.getItem(`${route.query.time}`));

  let obj = { allQuery: false, };
  if (checkedType == "本页选中" || checkedType === undefined) {
    let arr = query;
    form.value.caseIds = arr;
    obj.caseIdArrStr = String(arr);
  } else {
    query.pageSize = undefined;
    query.pageNum = undefined;
    obj = JSON.parse(JSON.stringify(query));
    form.value.queryParam = proxy.addFieldsRange(obj, rangfiles);
  }
  getAllocatJointDebtApi(obj).then((res) => {
    jointDebtInfo.value = res.data
  });
}

//下一步
function nextstep() {
  let reqForm = JSON.parse(JSON.stringify(form.value));
  loading.value = true;
  if (reqForm.intervaDate) {
    reqForm.intervaStartDate = reqForm.intervaDate[0]
    reqForm.intervaEndDate = reqForm.intervaDate[1]
  }
  delete reqForm.intervaDate
  proxy.$refs["optteamRef"].exposeData().then((res) => {
    if (res && res.length > 0) {
      reqForm.allocationTeamList = res;
      reqForm.allocationTeamList.forEach((item, index) => {
        item.sort = index + 1;
      });
      if (reqForm.bringDiary) {
        reqForm.historyPower = reqForm.historicalCate
          ?.map((i) => `${reqForm.aiDringDiary}${i}`)
          .join("");
      } else {
        reqForm.historyPower = reqForm.aiDringDiary;
      }
      reqForm = JSON.parse(JSON.stringify(reqForm));
      reqForm.aiDringDiary = true;
      reqForm.bringDiary = false;
      isShowDivisionalLoad.value = "block";
      sessionStorage.setItem(
        `case-manage-fast-loading-${route.query.time}`,
        "block"
      );
      previewAllocationResults(reqForm)
        .then((res) => {
          sessionStorage.setItem(
            `case-manage-fast-no-${route.query.time}`,
            res.data.scheduleNo
          );
          proxy.$refs["divisionalLoadRef"]?.pollTime(res.data.scheduleNo, "0");
          loading.value = false;
          stepActive.value++;
        })
        .catch(() => {
          loading.value = false;
        });
    } else {
      loading.value = false;
    }
  });
}

watch(
  isShowDivisionalLoad.value,
  () => {
    if (
      sessionStorage.getItem(`case-manage-fast-loading-${route.query.time}`) ==
      "block"
    ) {
      stepActive.value = 1;
      proxy.$refs["divisionalLoadRef"]?.pollTime(
        sessionStorage.getItem(`case-manage-fast-no-${route.query.time}`)
      );
    }
  },
  { deep: true, immediate: true }
);
//下载明细
function downloadDetails() {
  let req = {
    key: previewData.value?.detailKey,
    type: "快速分案",
  };
  proxy.downloadforjson(
    "/caseManage/case/manage/divisionDetails",
    req,
    `案件明细.xlsx`
  );
}

//上一步
function prevStep() {
  stepActive.value--;
  if (stepActive.value == 0) {
    removeLocalData();
    schedule.value = 0;
  }
  //预览数据
  previewData.value = { caseMoney: 0, caseNum: 0, teams: [] };
}

//提交分案
function submit() {
  loading.value = true;
  let reqForm = JSON.parse(JSON.stringify(form.value));
  if (reqForm.bringDiary) {
    reqForm.historyPower = reqForm.historicalCate
      .map((i) => `${reqForm.aiDringDiary}${i}`)
      .join("");
  } else {
    reqForm.historyPower = reqForm.aiDringDiary;
  }
  reqForm = JSON.parse(JSON.stringify(reqForm));
  reqForm.aiDringDiary = true;
  reqForm.bringDiary = false;
  reqForm.intervaStartDate = reqForm.intervaDate[0]
  reqForm.intervaEndDate = reqForm.intervaDate[1]
  delete reqForm.intervaDate
  fastAllocation(reqForm).then((res) => {
    stepActive.value++;
  }).finally(() => loading.value = false);
}
// 获取数据
function getDivisionalLoadData(data) {
  if (data.normal) {
    schedule.value = data.schedule;
    if (data.schedule == 100) {
      previewData.value = data.originalData;
      isShowDivisionalLoad.value = "none";
      sessionStorage.setItem(
        `case-manage-fast-loading-${route.query.time}`,
        "none"
      );
    }
  } else {
    form.strategyId = undefined;
    proxy.$modal.msgWarning(data.remarks);
    stepActive.value = 0;
    sessionStorage.setItem(
      `case-manage-fast-loading-${route.query.time}`,
      "none"
    );
  }
}
//跳转案件审核
function tocaseApprove() {
  const obj = { path: "/assets/caseApprove", query: { type: 6 } };
  proxy.$tab.closeOpenPage(obj);
}
// 移除数据
function removeLocalData() {
  sessionStorage.removeItem(`case-manage-fast-loading-${route.query.time}`);
  sessionStorage.removeItem(`case-manage-fast-no-${route.query.time}`);
  sessionStorage.removeItem(`case-manage-fast-schedule-${route.query.time}`);
}
//返回
const toBack = () => {
  const obj = { path: "/assets/caseManage" };
  removeLocalData();
  proxy.$tab.closeOpenPage(obj);
};

// 获取历史记录
function getHistoryRecord() {
  const categoryInfo = { 1: "催收记录", 2: "调执记录", 3: "调诉执记录" }
  return form.value.historicalCate.map((item) => (categoryInfo[item] || "")).join("、")
}
</script>
<style lang="scss">
.step-two .el-table .el-table__header-wrapper th,
.el-table .el-table__fixed-header-wrapper th {
  background-color: #fff !important;
}
</style>
<style lang="scss" scoped>
.table-container {
  width: 90%;
  margin: 0 auto;
  font-size: 14px;
  border: 1px solid #E8e8e8;



  .table-title {
    line-height: 50px;
    text-align: center;
    background-color: #eceef4;
  }

  .table-content {
    padding: 20px 0;
  }

  .jointDebtList .result-item {
    padding: 0;

    &>div {
      padding: 10px;
    }

    .result-item-label {
      background-color: #f4f4f5;
    }
  }

  .rules-list {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    border-left: 1px solid #E8e8e8;
    border-right: 1px solid #E8e8e8;

    .rules-item {
      width: 50%;
      padding: 10px 20px;
      border-right: 1px solid #E8e8e8;
      border-bottom: 1px solid #E8e8e8;

      .result-item-value {
        padding-top: 10px;
      }

      &:nth-of-type(2n) {
        border-right: none;
      }
    }
  }

  .result-list {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    text-align: center;
    border-top: 1px solid #E8e8e8;
    border-right: 1px solid #E8e8e8;
    padding: 0 !important;

    &>div {
      flex: 1;
      padding: 10px 0;
      border-right: 1px solid #E8e8e8;

      .result-item-label {
        padding-bottom: 10px;
        border-bottom: 1px solid #E8e8e8;
      }

      .result-item-value {
        padding-top: 10px;
      }

      &:last-of-type {
        border-right: none;
      }
    }
  }
}

.result-list-value {
  margin-top: 10px;
  border-top: 1px solid #E8e8e8;
}

.step-item {
  width: 90%;
  margin: 0 auto;
}

.description {
  margin-left: 55px;
  color: var(--theme);
}

.reset-pwd {
  text-align: center;
  margin: 32px auto 25px;

  .step-icon {
    width: 48px;
    height: 48px;
    display: flex;
    justify-content: space-around;
    align-items: center;
    margin: 0 auto;
    background-color: #3cc556;
    border-radius: 50%;

    .check-icon {
      font-size: 34px;
    }
  }

  h2 {
    font-weight: 500;
    line-height: 17px;
    color: #3f3f3f;
    font-size: 18px;
    margin-bottom: 25px;
  }

  p {
    font-size: 12px;
    font-weight: 400;
    line-height: 10px;
    color: #888888;
  }
}
</style>
