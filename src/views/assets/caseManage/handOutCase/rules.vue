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
            <div class="content-item">
              <div class="item-title">案件量</div>
              <div class="item-content">
                {{ proxy.formatAmountWithComma(queryRes.caseNum || 0) }}
              </div>
            </div>
            <div class="content-item">
              <div class="item-title">总金额</div>
              <div class="item-content">
                {{ numFilter(queryRes.caseMoney || 0) }}
              </div>
            </div>
            <div class="content-item">
              <div class="item-title">不可分配案件量</div>
              <div class="item-content">
                {{ proxy.formatAmountWithComma(queryRes.unAssignedNum || 0) }}
              </div>
            </div>
            <div class="content-item">
              <div class="item-title">可分配案件量</div>
              <div class="item-content">
                {{ proxy.formatAmountWithComma(queryRes.assignedNum || 0) }}
              </div>
            </div>
            <div class="content-item">
              <div class="item-title">可分配案件总金额</div>
              <div class="item-content">
                {{ numFilter(queryRes.assignedMoney || 0) }}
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
            </el-form-item>
            <div class="description">
              <div>
                共债分案：将所有未分配的共债案件单独列出来，统一进行分配;
              </div>
              <div>
                隔月分案：上个月至今分过的案件，本月不重复分给同一机构，且本月分过案件不可再分;
              </div>
              <div>
                同时勾选：共债优先，为共债的案件系统会优先分配给同一机构，仅支持所选择的案件里的所有共债进行分配；隔月分案不重复分配至同一机构;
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
                <!-- <el-checkbox :label="2">调执记录</el-checkbox> -->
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
                {{ previewData.caseNum || 0 }}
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
                是否携带智能催记：{{
                  {
                    A: "是，仅携带本机构历史催记",
                    B: "否，携带历史所有机构的历史催记",
                  }[form.aiDringDiary] || "--"
                }}
              </span>
            </div>
            <div v-if="form.historicalCate">
              历史记录类别：
              {{
                form.historicalCate &&
                form.historicalCate
                  ?.map(
                    (item) =>
                    ({ 1: "催收记录", 2: "调执记录", 3: "调诉执记录" }[
                      item
                    ] || "")
                  )
                  .join("、")
              }}
            </div>
          </div>
        </div>
        <div class="item preview-results">
          <div class="title">预览分配结果</div>
          <div class="content">
            <div class="content-title">
              <div class="content-title-item">机构名称</div>
              <div class="content-title-item">案件总量</div>
              <div class="content-title-item" v-if="form.jointDebt">
                共债案件户数
              </div>
              <div class="content-title-item">案件总金额</div>
              <div class="content-title-item">委案批次号</div>
              <div class="content-title-item">退案时间</div>
              <div class="content-title-item">回款目标</div>
            </div>
            <div class="content-value">
              <div class="content-value-item" v-for="item in previewData.teams" :key="item.teamId">
                <div class="value">{{ item.teamName }}</div>
                <div class="value">
                  {{ proxy.formatAmountWithComma(item.totalCaseNum || 0) }}
                </div>
                <div class="value" v-if="form.jointDebt">
                  {{ proxy.formatAmountWithComma(item.totalJointDebNum || 0) }}
                </div>
                <div class="value">
                  {{ numFilter(item.totalCaseMoney || 0) }}
                </div>
                <div class="value">{{ item.entrustingCaseBatchNum }}</div>
                <div class="value">{{ item.returnCaseDate }}</div>
                <div class="value">{{ item.targetBackMoney }}%</div>
              </div>
            </div>
          </div>
        </div>
        <div class="text-center mt20">
          <el-button @click="prevStep">上一步，选择机构</el-button>
          <!-- <el-button @click="downloadDetails">下载明细</el-button> -->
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
import {
  previewAllocationResults,
  checkAllocationLitigationConfig,
} from "@/api/assets/casemanage.js";
import {
  getStrategyOption,
  getStrategyRulesChinese,
  strategyAllocationQuery,
  strategyAllocation,
} from "@/api/assets/casemanage/rules.js";

import { numFilter } from "@/utils/common";
import { onActivated, onMounted } from "vue";
import { ElMessageBox } from "element-plus";

const { proxy } = getCurrentInstance();
const route = useRoute();
//进度名称
const scheduleName = ref(`case-manage-fast-schedule-${route.query.time}`);
const stepActive = ref(0);
const loading = ref(false);
const isShowDivisionalLoad = ref("none");
const strategyOption = ref([]);
const ruleChinese = ref("");
const modeList = [
  { label: "按案件数量分配", value: 1 },
  { label: "按案件数量百分比分配", value: 2 },
  { label: "按案件金额分配", value: 3 },
  { label: "按案件金额百分比分配", value: 4 },
];
const reqQuery = ref(undefined);
const queryRes = ref({
  caseIds: [],
  caseNum: 0,
  caseMoney: 0,
  assignedNum: 0,
  unAssignedNum: 0,
});
const data = reactive({
  form: {
    strategyId: undefined,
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
const LITIGATION_CONFIG_ROUTE = "";
const LITIGATION_PROMPT_DEFAULT_MESSAGE =
  "即将委案调诉通机构的案件，所属的资产批次，暂未关联诉讼配置，请先前往关联诉讼配置";

function resolveLitigationPromptInfo(res) {
  const data = res?.data;
  if (typeof data === "number" || typeof data === "string") {
    return { show: data === 1 || data === "1", message: LITIGATION_PROMPT_DEFAULT_MESSAGE };
  }
  return {
    show: Boolean(
      data?.needPrompt ??
      data?.needRedirect ??
      data?.needJump ??
      data?.showPrompt
    ),
    message: data?.msg || data?.message || LITIGATION_PROMPT_DEFAULT_MESSAGE,
  };
}

async function checkLitigationConfigBeforeNext(reqFrom) {
  const payload = {
    preAllocationTaskBatchList:
      reqFrom.allocationTeamList?.map(
        ({ entrustingCaseBatchNum, returnCaseDate, targetBackMoney, teamId }) => ({
          entrustingCaseBatchNum,
          returnCaseDate,
          targetBackMoney,
          teamId,
        }),
      ) ?? [],
  };
  const res = await checkAllocationLitigationConfig(payload);
  const { show, message } = resolveLitigationPromptInfo(res);
  if (!show) return true;
  try {
    await ElMessageBox.confirm(message, "系统校验提示", {
      type: "warning",
      confirmButtonText: "立即前往",
      cancelButtonText: "知道了",
      closeOnClickModal: false,
      closeOnPressEscape: false,
      distinguishCancelAndClose: true,
    });
    if (LITIGATION_CONFIG_ROUTE) {
      const obj = { path: LITIGATION_CONFIG_ROUTE };
      proxy.$tab.closeOpenPage(obj);
    }
  } catch (_) {
    // 点击“知道了”或关闭弹窗，仅关闭即可
  }
  return false;
}

function startPreviewAllocation(reqFrom) {
  isShowDivisionalLoad.value = "block";
  localStorage.setItem(`case-manage-rules-loading-${route.query.time}`, "block");
  previewAllocationResults(reqFrom)
    .then((res) => {
      localStorage.setItem(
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
}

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
      
      // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
      if (obj.caseId) {
        obj.caseIdsArr = obj.caseId.split(',').filter(id => id.trim()).join(',');
        delete obj.caseId;
      }
    }
    reqQuery.value = obj;
  } catch (error) {
    toBack();
  }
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
  
  // 处理 ticketType 字段，将字段名改为 ticketTypeList 并删除原字段
  if (reqQuery.value.ticketType !== undefined) {
    reqQuery.value.ticketTypeList = reqQuery.value.ticketType;
    delete reqQuery.value.ticketType;
  }
  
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
  proxy.$refs["formRef"].validate(async (valid) => {
    if (valid) {
      form.value.queryParam = JSON.parse(JSON.stringify(reqQuery.value));
      delete form.value.queryParam.strategyId;
      
      // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
      if (form.value.queryParam.caseId) {
        form.value.queryParam.caseIdsArr = form.value.queryParam.caseId.split(',').filter(id => id.trim()).join(',');
        delete form.value.queryParam.caseId;
      }
      
      // 处理 ticketType 字段，将字段名改为 ticketTypeList
      if (form.value.queryParam.ticketType !== undefined) {
        form.value.queryParam.ticketTypeList = form.value.queryParam.ticketType;
      }
      
      let reqFrom = form.value;
      loading.value = true;
      try {
        const res = await proxy.$refs["optteamRef"].exposeData();
        if (!res || res.length === 0) {
          loading.value = false;
          return;
        }
        reqFrom.allocationTeamList = res;
        reqFrom.allocationTeamList.forEach((item, index) => {
          item.sort = index + 1;
        });
        const canContinue = await checkLitigationConfigBeforeNext(reqFrom);
        if (!canContinue) {
          loading.value = false;
          return;
        }
        if (reqFrom.bringDiary) {
          reqFrom.historyPower = reqFrom.historicalCate
            ?.map((i) => `${reqFrom.aiDringDiary}${i}`)
            .join("");
        } else {
          reqFrom.historyPower = reqFrom.aiDringDiary;
        }
        reqFrom = JSON.parse(JSON.stringify(reqFrom));
        reqFrom.aiDringDiary = true;
        reqFrom.bringDiary = false;
        startPreviewAllocation(reqFrom);
      } catch (_) {
        loading.value = false;
      }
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
      localStorage.setItem(
        `case-manage-rules-loading-${route.query.time}`,
        "none"
      );
    }
  } else {
    form.strategyId = undefined;
    proxy.$modal.msgWarning(data.remarks);
    stepActive.value = 0;
    localStorage.setItem(
      `case-manage-rules-loading-${route.query.time}`,
      "none"
    );
  }
}

watch(
  isShowDivisionalLoad.value,
  () => {
    if (
      localStorage.getItem(`case-manage-rules-loading-${route.query.time}`) ==
      "block"
    ) {
      stepActive.value = 1;
      proxy.$refs["divisionalLoadRef"]?.pollTime(
        localStorage.getItem(`case-manage-rules-no-${route.query.time}`)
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
  let reqFrom = JSON.parse(JSON.stringify(form.value));
  reqFrom.strategy = {
    id: reqFrom.strategyId,
  };
  loading.value = true;
  if (reqFrom.bringDiary) {
    reqFrom.historyPower = reqFrom.historicalCate
      ?.map((i) => `${reqFrom.aiDringDiary}${i}`)
      .join("");
  } else {
    reqFrom.historyPower = reqFrom.aiDringDiary;
  }
  reqFrom = JSON.parse(JSON.stringify(reqFrom));
  reqFrom.aiDringDiary = true;
  reqFrom.bringDiary = false;
  strategyAllocation(reqFrom)
    .then((res) => {
      stepActive.value++;
      loading.value = false;
    })
    .catch(() => {
      loading.value = false;
    });
}

//跳转案件审核
function tocaseApprove() {
  const obj = { path: "/assets/caseApprove", query: { type: 6 } };
  proxy.$tab.closeOpenPage(obj);
}
// 移除数据
function removeLocalData() {
  isShowDivisionalLoad.value = "none";
  localStorage.removeItem(`case-manage-rules-loading-${route.query.time}`);
  localStorage.removeItem(`case-manage-rules-no-${route.query.time}`);
  localStorage.removeItem(`case-manage-rules-schedule-${route.query.time}`);
}
//返回
const toBack = () => {
  const obj = { path: "/assets/caseManage" };
  removeLocalData();
  proxy.$tab.closeOpenPage(obj);
};
</script>

<style lang="scss" scoped>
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
