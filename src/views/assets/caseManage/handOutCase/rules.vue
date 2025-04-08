<template>
  <div class="app-container">
    <div class="wcc-el-steps">
      <el-steps :active="stepActive" align-center>
        <el-step title="选择机构"></el-step>
        <el-step title="预览结果"></el-step>
        <el-step title="完成"></el-step>
      </el-steps>
    </div>
    <div v-show="stepActive === 0" class="step-item pt20">
      <el-form :model="form" :rules="rules" ref="formRef">
        <div class="item">
          <div class="title">分案规则</div>
          <div class="content">
            <el-form-item label="分案规则" prop="strategyId">
              <el-select v-model="form.strategyId" clearable filterable :reserve-keyword="false" @change="rulesChange"
                style="width: 240px">
                <el-option v-for="item in strategyOption" :key="item.code" :value="item.code" :label="item.info">
                </el-option>
              </el-select>
              <div class="hint ml10">
                如没有符合的分案规则，可前往策略设置-<router-link class="text-primary" to="/system/tactic"><span>分案策略</span>
                </router-link>>进行设置
              </div>
            </el-form-item>
            <div style="height: 24px">{{ ruleChinese }}</div>
          </div>
        </div>
        <div class="item">
          <div class="title">搜索结果</div>
          <div class="content search-result">
            <div class="content-item" v-for="v in resultList" :key="v">
              <div class="item-title">{{ v.label }}
                <el-tooltip effect="dark" v-if="v.desc" :content="v.desc" placement="top">
                  <el-icon>
                    <WarningFilled />
                  </el-icon>
                </el-tooltip>
              </div>
              <div class="item-content">
                {{ v.isMoney ? numFilter(queryRes[v.prop] || 0) : (queryRes[v.prop] || 0) }}
              </div>
            </div>
          </div>
        </div>
        <div class="item">
          <div class="title">分案模式</div>
          <div class="content">
            <el-form-item label="分案模式">
              <el-checkbox v-model="form.jointDebt" :label="true">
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
              隔月分案：案件状态为结清还款的案件不分配，部分还款的案件优先分配；<br />
              同时勾选：共债优先，为共债的案件系统会优先分配给同一机构，仅支持所选择的案件里的所有共债进行分配；隔月分案不重复分配至同一机构;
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
        </div>
        <div class="item">
          <div class="title">分配模式</div>
          <div class="content">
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
            <el-form-item v-if="form.bringDiary" label="是否携带历史记录" prop="aiDringDiary">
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
        </div>
        <div class="item">
          <div class="title">选择机构</div>
          <div class="content">
            <optTeam ref="optteamRef" :type="form.allocationMode" :queryRes="queryRes" />
          </div>
        </div>
      </el-form>

      <div class="text-center mt20">
        <el-button @click="toBack">返回</el-button>
        <el-button type="primary" :loading="loading" plain @click="nextstep">下一步</el-button>
      </div>
    </div>

    <Fragment v-show="stepActive === 1">
      <div class="step-item step-item-two pt20" v-if="schedule == 100">
        <div class="item">
          <div class="title">分案目标（搜索结果）</div>
          <div class="content-left-right search-result">
            <div class="content-item">
              <div class="content-left-right-title" style="width: 100%">
                可分配案件数量
              </div>
              <div class="content-left-right-content" style="width: 100%">
                {{ (form.jointDebt ? jointDebtInfo.caseNum : previewData.caseNum) || 0 }}
              </div>
            </div>
            <div class="content-item">
              <div class="content-left-right-title" style="width: 100%">
                总金额
              </div>
              <div class="content-left-right-content" style="width: 100%">
                {{ numFilter(previewData.caseMoney || 0) }}
              </div>
            </div>
          </div>
        </div>
        <div class="item">
          <div class="title">分案模式</div>
          <div class="content-left-right">
            <div class="content-left-right-title" style="border: 1px solid #e9e9e9">
              分案模式：
            </div>
            <div class="content-left-right-content">
              <span v-if="form.jointDebt">共债分案</span>
              <span v-if="form.jointDebt && form.intervalMonth">、</span>
              <span v-if="form.intervalMonth">隔月分案</span>
            </div>
          </div>
        </div>
        <div class="item rules-setting">
          <div class="title">分案规则设置</div>
          <div class="content-item-rules">
            <div>分案方式：规则分案</div>
            <div>分配模式：{{ modeList[form.allocationMode - 1].label }}</div>
            <div>是否携带记录：{{ form.bringDiary ? "是" : "否" }}</div>
            <div>
              <span v-if="form.bringDiary">
                是否携带智能催记：{{ bringDiaryInfo[form.aiDringDiary] || "--" }}
              </span>
            </div>
            <div v-if="form.historicalCate">
              历史记录类别：{{ getClassData() }}
            </div>
          </div>
        </div>
        <div class="item preview-results">
          <div class="title">预览分配结果</div>
          <div class="content">
            <el-table :data="previewData.teams">
              <el-table-column label="机构名称" prop="teamName" align="center" />
              <el-table-column label="案件总量" prop="totalCaseNum" align="center" />
              <el-table-column label="共债案件户数" v-if="form.jointDebt" prop="totalJointDebNum" align="center" />
              <el-table-column label="案件总金额" :formatter="row => numFilter(row.totalCaseMoney || 0)"
                prop="totalCaseMoney" align="center" />
              <el-table-column label="委案批次号" prop="entrustingCaseBatchNum" align="center" />
              <el-table-column label="退案时间" prop="returnCaseDate" align="center" />
              <el-table-column label="回款目标" prop="targetBackMoney" align="center" />
            </el-table>
          </div>
        </div>
        <div class="text-center mt20">
          <el-button @click="prevStep">上一步，选择机构</el-button>
          <el-button type="primary" :loading="loading" plain @click="submit">提交分案</el-button>
        </div>
      </div>
      <div :style="`display:${isShowDivisionalLoad}`">
        <divisionalLoad ref="divisionalLoadRef" :scheduleName="scheduleName" :getData="getDivisionalLoadData" />
      </div>
    </Fragment>

    <div v-if="stepActive === 2" class="step-item pt20">
      <div class="text-center reset-pwd">
        <div class="step-icon">
          <el-icon class="check-icon" color="#FFFFFF">
            <check />
          </el-icon>
        </div>
        <h2 class="mt20">
          分案申请已经提交成功，等待分案审核，审核通过后系统将自动执行分案操作!
        </h2>
      </div>
      <div class="text-center mt30">
        <!-- <el-button type="primary" plain @click="tocaseApprove">查看申请列表</el-button> -->
        <el-button @click="toBack">返回</el-button>
      </div>
    </div>
  </div>
</template>

<script setup name="Rules">
import optTeam from "@/components/CaseOptTeam";
import { previewAllocationResults, getAllocatJointDebtApi } from "@/api/assets/casemanage.js";
import {
  getStrategyOption,
  getStrategyRulesChinese,
  strategyAllocationQuery,
  strategyAllocation,
} from "@/api/assets/casemanage/rules.js";

import { numFilter } from "@/utils/common";

const { proxy } = getCurrentInstance();
const route = useRoute();
//进度名称
const scheduleName = ref(`case-manage-fast-schedule-${route.query.time}`);
const stepActive = ref(0);
const loading = ref(false);
const isShowDivisionalLoad = ref("none");
const strategyOption = ref([]);
const ruleChinese = ref("");
const jointDebtInfo = ref({})
const modeList = [
  { label: "按案件数量分配", value: 1 },
  { label: "按案件数量百分比分配", value: 2 },
  { label: "按案件金额分配", value: 3 },
  { label: "按案件金额百分比分配", value: 4 },
];
const bringDiaryInfo = ref({
  A: "是，仅携带本机构历史催记",
  B: "否，携带历史所有机构的历史催记"
})
const jointDebtList = ref([
  { label: '案件量', prop: 'caseNum' },
  { label: '不可分配案件量', prop: 'unAssignedNum' },
  { label: '可分配案件量', prop: 'assignedNum' },
  { label: '可分配案件总金额', prop: 'entrustMoney', isMoney: true, desc: '债权总金额' },
  { label: '可分配案件剩余本金', prop: 'syYhPrincipal', isMoney: true },
])
const reqQuery = ref(undefined);
const queryRes = ref({
  caseIds: [],
  caseNum: 0,
  caseMoney: 0,
  assignedNum: 0,
  unAssignedNum: 0,
});
const resultList = ref([
  { label: '案件量', prop: 'caseNum' },
  { label: '总金额', prop: 'caseMoney', isMoney: true },
  { label: '不可分配案件量', prop: 'unAssignedNum' },
  { label: '可分配案件量', prop: 'assignedNum' },
  { label: '可分配案件总金额', prop: 'assignedMoney', isMoney: true, desc: '剩余债权总额' },
  { label: '可分配案件债权总金额', prop: 'entrustMoneyTotal', isMoney: true, desc: '债权总金额' },
])
const data = reactive({
  form: {
    allocationMode: 1,
    bringDiary: false,
    aiDringDiary: true,
    jointDebt: false,
    intervalMonth: false,
  },
  rules: {
    strategyId: [
      { required: true, message: "请选择分案规则！", trigger: "change" },
    ],
    allocationMode: [
      { required: true, message: "请选择分案模式", trigger: "change" },
    ],
  },
});
const schedule = ref(0); // 进度值
const previewData = ref({
  //预览数据
  caseMoney: 0,
  caseNum: 0,
  teams: [],
});

const { form, rules } = toRefs(data);

onMounted(() => {
  goToRules();
});

onActivated(() => {
  goToRules();
});

watch(
  route.query.time,
  () => {
    console.log(route.query.time);
    if (route.query.time) {
      goToRules();
    }
  },
  { immediate: true }
);

function goToRules() {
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
      obj = proxy.addFieldsRange(query, [
        "clientOverdueStart",
        "entrustingCaseDate",
        "returnCaseDate",
        "allocatedTime",
      ]);
    }
    reqQuery.value = obj;
  } catch (error) {
    toBack();
  }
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
//获取规则下拉
getStrategyOption().then((res) => {
  strategyOption.value = res.data;
});

//选择规则
function rulesChange(val) {
  getStrategyRulesChinese(val).then((res) => {
    strategyOption.value.map((item) => {
      if (item.code == form.value.strategyId) {
        ruleChinese.value = `${item.info}：${res.msg}`;
      }
    });
  });
  reqQuery.value.strategyId = val;
  strategyAllocationQuery(reqQuery.value).then((res) => {
    queryRes.value = res.data;
  });
}

//是否携带催记选择
function bringDiaryChange(val) {
  !val && (form.value.aiDringDiary = undefined);
}

//下载明细
function downloadDetails() {
  let req = {
    key: previewData.value?.detailKey,
    type: "规则分案",
  };
  proxy.downloadforjson(
    "/caseManage/case/manage/divisionDetails",
    req,
    `案件明细.xlsx`
  );
}

//下一步
function nextstep() {
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      form.value.queryParam = JSON.parse(JSON.stringify(reqQuery.value));
      delete form.value.queryParam.strategyId;
      let reqForm = form.value;
      if (reqForm.intervaDate) {
        reqForm.intervaStartDate = reqForm.intervaDate[0]
        reqForm.intervaEndDate = reqForm.intervaDate[1]
      }
      delete reqForm.intervaDate
      loading.value = true;
      proxy.$refs["optteamRef"].exposeData().then((res) => {
        if (res && res.length > 0) {
          reqForm.allocationTeamList = res;
          reqForm.allocationTeamList.forEach((item, index) => {
            item.sort = index + 1;
          });
          isShowDivisionalLoad.value = "block";
          sessionStorage.setItem(
            `case-manage-rules-loading-${route.query.time}`,
            "block"
          );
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
          previewAllocationResults(reqForm)
            .then((res) => {
              sessionStorage.setItem(
                `case-manage-rules-no-${route.query.time}`,
                res.data.scheduleNo
              );
              proxy.$refs["divisionalLoadRef"].pollTime(
                res.data.scheduleNo,
                "0"
              );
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
  });
}

// 获取数据
function getDivisionalLoadData(data) {
  if (data.normal) {
    schedule.value = data.schedule;
    if (data.schedule == 100) {
      previewData.value = data.originalData;
      isShowDivisionalLoad.value = "none";
      sessionStorage.setItem(
        `case-manage-rules-loading-${route.query.time}`,
        "none"
      );
    }
  } else {
    form.strategyId = undefined;
    proxy.$modal.msgWarning(data.remarks);
    stepActive.value = 0;
    sessionStorage.setItem(
      `case-manage-rules-loading-${route.query.time}`,
      "none"
    );
  }
}

watch(
  isShowDivisionalLoad.value,
  () => {
    if (
      sessionStorage.getItem(`case-manage-rules-loading-${route.query.time}`) ==
      "block"
    ) {
      stepActive.value = 1;
      proxy.$refs["divisionalLoadRef"]?.pollTime(
        sessionStorage.getItem(`case-manage-rules-no-${route.query.time}`)
      );
    }
  },
  { deep: true, immediate: true }
);
//上一步
function prevStep() {
  stepActive.value--;
  if (stepActive.value == 0) {
    removeLocalData();
    schedule.value = 0;
  }
  form.strategyId = undefined;
  //预览数据
  previewData.value = { caseMoney: 0, caseNum: 0, teams: [] };
}

//提交分案
function submit() {
  let reqForm = JSON.parse(JSON.stringify(form.value));
  reqForm.strategy = { id: reqForm.strategyId, };
  loading.value = true;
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
  if (reqForm.intervaDate) {
    reqForm.intervaStartDate = reqForm.intervaDate[0]
    reqForm.intervaEndDate = reqForm.intervaDate[1]
  }
  delete reqForm.intervaDate
  strategyAllocation(reqForm).then((res) => {
    stepActive.value++;
  }).finally(() => loading.value = false);
}

//跳转案件审核
function tocaseApprove() {
  const obj = { path: "/assets/caseApprove", query: { type: 6 } };
  proxy.$tab.closeOpenPage(obj);
}
// 移除数据
function removeLocalData() {
  isShowDivisionalLoad.value = "none";
  sessionStorage.removeItem(`case-manage-rules-loading-${route.query.time}`);
  sessionStorage.removeItem(`case-manage-rules-no-${route.query.time}`);
  sessionStorage.removeItem(`case-manage-rules-schedule-${route.query.time}`);
}
//返回
const toBack = () => {
  const obj = { path: "/assets/caseManage" };
  removeLocalData();
  proxy.$tab.closeOpenPage(obj);
};
function getClassData() {
  const classInfo = { 1: "催收记录", 3: "调诉执记录" }
  return form.value.historicalCate?.map((item) => (classInfo[item] || "")).join("、")
}
</script>
<style lang="scss">
.step-item-two .el-table .el-table__header-wrapper th,
.el-table .el-table__fixed-header-wrapper th {
  background-color: #fff !important;
}
</style>
<style lang="scss" scoped>
.jointDebtList .result-item {
  padding: 0;
  border-left: 1px solid #E8e8e8;

  &>div {
    padding: 10px;
  }

  .result-item-label {
    background-color: #f4f4f5;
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

.step-item-two {
  .search-result {

    .content-left-right-title,
    .content-left-right-content {
      border-bottom: 1px solid #e9e9e9;
    }
  }

  .content-left-right {
    display: flex;
    line-height: 44px;

    .content-left-right-title {
      width: 50%;
      text-align: center;
    }

    .content-left-right-content {
      width: 50%;
      text-align: center;
    }

    .content-item {
      flex: 1;
      text-align: center;
    }
  }

  .rules-setting {
    .content-left-right-top {
      border-bottom: 1px solid #e9e9e9;
    }

    .content-left-right-top,
    .content-left-right-bottom {
      width: 100%;
      height: 44px;
      padding-left: 20px;
      border-right: 1px solid #e9e9e9;
      text-align: left !important;
    }
  }

  .preview-results {
    .content {
      line-height: 44px;
      padding: 0 !important;
    }

    .content-title,
    .content-value-item {
      display: flex;

      .content-title-item,
      .value {
        flex: 1;
        text-align: center;
      }

      .content-title-item {
        border-right: 1px solid #e9e9e9;
        border-bottom: 1px solid #e9e9e9;

        &:last-of-type(1) {
          border-right: none;
        }
      }
    }

    .content-value-item {
      border-bottom: 1px solid #e9e9e9;

      .value {
        border-right: 1px solid #e9e9e9;
      }
    }
  }
}

.content-item-rules {
  display: flex;
  flex-wrap: wrap;
  border-left: 1px solid #e9e9e9;
  border-right: 1px solid #e9e9e9;

  &>div {
    width: 50%;
    padding-left: 20px;
    line-height: 44px;
    border-bottom: 1px solid #e9e9e9;

    &:nth-of-type(2n - 1) {
      border-right: 1px solid #e9e9e9;
    }
  }
}

.hint {
  color: #888888;

  .text-primary:hover {
    color: var(--theme);
  }
}

.description {
  color: var(--theme);
}

.step-item {
  width: 90%;
  margin: 0 auto;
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

.title {
  padding: 15px 20px;
  text-align: center;
  background-color: #eceef4;
  border-right: 1px solid #e8e8e8;
  border-bottom: 1px solid #e8e8e8;
}

.content {
  padding: 10px 10px;
  border: 1px solid #e9e9e9;
}

.search-result {
  display: flex;
  padding: 0;

  .content-item {
    flex: 1;
    line-height: 44px;
    text-align: center;
    border-left: 1px solid #e9e9e9;
    border-right: 1px solid #e9e9e9;

    &:nth-of-type(n + 2) {
      border-left: none;
    }

    .item-title {
      border-bottom: 1px solid #e9e9e9;
    }
  }
}
</style>
