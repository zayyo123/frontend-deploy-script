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
      <el-form :model="form" :rules="rules" ref="formRef" label-width="124px">
        <table class="my-table">
          <thead>
            <tr>
              <td colspan="5">分案规则</td>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colspan="5">
                <p>默认规则：</p>
                <p>
                  1、只分配资产未分配的委托案件池的案件，其中留案通过的案件、留案待资产管理端审核的案件不分配；
                </p>
                <p>
                  2、案件状态为结清还款的案件不分配，部分还款的案件优先分配；
                </p>
                <p>3、状态为停催的案件不分配；</p>
              </td>
            </tr>
          </tbody>

          <thead>
            <tr>
              <td colspan="5">搜索结果</td>
            </tr>
          </thead>
          <tbody class="text-center">
            <tr>
              <td>案件量</td>
              <td>总金额</td>
              <td>不可分配案件量</td>
              <td>可分配案件量</td>
              <td>可分配案件总金额</td>
            </tr>
            <tr>
              <td>{{ proxy.formatAmountWithComma(queryRes.caseNum || 0) }}</td>
              <td>{{ numFilter(queryRes.caseMoney || 0) }}</td>
              <td>
                {{ proxy.formatAmountWithComma(queryRes.unAssignedNum || 0) }}
              </td>
              <td>
                {{ proxy.formatAmountWithComma(queryRes.assignedNum || 0) }}
              </td>
              <td>{{ numFilter(queryRes.assignedMoney || 0) }}</td>
            </tr>
          </tbody>
          <thead>
            <tr>
              <td colspan="5">分案模式</td>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colspan="5">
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
                    隔月分案：上个月至今分过的案件，本月不重复分给同一团队，且本月分过案件不可再分;
                  </div>
                  <div>
                    同时勾选：共债优先，为共债的案件系统会优先分配给同一催员，仅支持所选择的案件里的所有共债进行分配；隔月分案不重复分配至同一催员;
                  </div>
                </div>
              </td>
            </tr>
          </tbody>

          <thead>
            <tr>
              <td colspan="5">分配模式</td>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colspan="5">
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
                    <!-- <el-checkbox :label="2">调执记录</el-checkbox> -->
                    <el-checkbox :label="3">调诉执记录</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
              </td>
            </tr>
          </tbody>

          <thead>
            <tr>
              <td colspan="5">选择机构</td>
            </tr>
          </thead>
          <tbody class="text-center">
            <tr>
              <td colspan="5">
                <optTeam ref="optteamRef" :type="form.allocationMode" :queryRes="queryRes" />
              </td>
            </tr>
          </tbody>
        </table>
      </el-form>

      <div class="text-center mt20">
        <el-button @click="toBack">返回</el-button>
        <el-button :loading="loading" v-show="stepActive === 0" type="primary" plain @click="nextstep">下一步</el-button>
      </div>
    </div>
    <Fragment v-show="stepActive === 1">
      <div class="step-item pt20" v-if="schedule == 100">
        <table class="my-table">
          <thead>
            <tr>
              <td :colspan="form.jointDebt ? 7 : 6">分案目标（搜索结果）</td>
            </tr>
          </thead>
          <tbody class="text-center">
            <tr>
              <td colspan="3">可分配案件数量</td>
              <td :colspan="form.jointDebt ? 4 : 3">总金额</td>
            </tr>
            <tr>
              <td colspan="3">
                {{ previewData.caseNum || 0 }}
              </td>
              <td :colspan="form.jointDebt ? 4 : 3">
                {{ proxy.numFilter(previewData.caseMoney || 0) }}
              </td>
            </tr>
          </tbody>
          <thead>
            <tr>
              <td :colspan="form.jointDebt ? 7 : 6">分案模式</td>
            </tr>
          </thead>
          <tbody class="text-center">
            <tr>
              <td colspan="3">
                分案模式： <span v-if="form.jointDebt">共债分案</span>
                <span v-if="form.jointDebt && form.intervalMonth">、</span>
                <span v-if="form.intervalMonth">隔月分案</span>
              </td>
            </tr>
          </tbody>

          <thead>
            <tr>
              <td :colspan="form.jointDebt ? 7 : 6">分案规则设置</td>
            </tr>
          </thead>
          <tbody class="text-left">
            <tr>
              <td colspan="3">预分案</td>
              <td :colspan="form.jointDebt ? 4 : 3">
                分配模式：{{ modeList[form.allocationMode - 1].label }}
              </td>
            </tr>
            <tr>
              <td colspan="3">
                是否携带记录：{{ form.bringDiary ? "是" : "否" }}
              </td>
              <td colspan="3" v-if="form.bringDiary">
                是否携带历史记录：{{
                  {
                    A: "是，仅携带本机构历史记录",
                    B: "否，携带历史所有机构的历史记录",
                  }[form.aiDringDiary] || "--"
                }}
              </td>
            </tr>
            <tr>
              <td colspan="3" v-if="form.historicalCate && form.historicalCate.length > 0">
                历史记录类别：
                {{
                  form.historicalCate &&
                  form.historicalCate
                    .map(
                      (item) =>
                      ({ 1: "催收记录", 2: "调执记录", 3: "调诉执记录" }[
                        item
                      ] || "")
                    )
                    .join("、")
                }}
              </td>
            </tr>
          </tbody>

          <thead>
            <tr>
              <td :colspan="form.jointDebt ? 7 : 6">预览分配结果</td>
            </tr>
          </thead>

          <tbody class="text-center">
            <tr>
              <td>机构名称</td>
              <td>案件总量</td>
              <td v-if="form.jointDebt">共债案件户数</td>
              <td>案件总金额</td>
              <td>委案批次号</td>
              <td>退案时间</td>
              <td>回款目标</td>
            </tr>
            <tr v-if="previewData.teams.length === 0">
              <td colspan="6">暂无可分配数据</td>
            </tr>
            <tr v-else v-for="item in previewData.teams" :key="item.teamId">
              <td>{{ item.teamName }}</td>
              <td>{{ proxy.formatAmountWithComma(item.totalCaseNum || 0) }}</td>
              <td v-if="form.jointDebt">
                {{ proxy.formatAmountWithComma(item.totalJointDebNum || 0) }}
              </td>
              <td>{{ numFilter(item.totalCaseMoney || 0) }}</td>
              <td>{{ item.entrustingCaseBatchNum }}</td>
              <td>{{ item.returnCaseDate }}</td>
              <td>{{ item.targetBackMoney }}%</td>
            </tr>
          </tbody>
        </table>
        <div class="text-center mt20">
          <el-button @click="prevStep">上一步，选择机构</el-button>
          <!-- <el-button @click="downloadDetails">下载明细</el-button> -->
          <el-button :loading="loading" type="primary" plain @click="submit">提交预分案</el-button>
        </div>
      </div>
      <div :style="`display:${isShowDivisionalLoad}`">
        <divisionalLoad ref="divisionalLoadRef" :scheduleName="scheduleName" :getData="getDivisionalLoadData" />
      </div>
    </Fragment>

    <!-- 任务合并提示弹窗：直接使用 el-tooltip -->
    <el-dialog
      v-model="mergeConfirmVisible"
      title="任务合并提示"
      width="500px"
      :close-on-click-modal="false"
      @close="onMergeConfirmClose"
    >
      <p class="precase-merge-msg-wrap">
        <el-tooltip :content="mergeConfirmMsg" placement="top" :show-after="0">
          <span class="precase-merge-msg">{{ mergeConfirmMsg }}</span>
        </el-tooltip>
        的委案批次号已存在待启动任务列表中，确定合并请点击确定合并到任务当中；若需要继续修改则点击关闭。
      </p>
      <template #footer>
        <el-button @click="mergeConfirmVisible = false">关闭</el-button>
        <el-button type="primary" @click="onMergeConfirmOk">确定</el-button>
      </template>
    </el-dialog>

    <div v-show="stepActive === 2" class="step-item pt20">
      <div class="text-center reset-pwd">
        <div class="step-icon">
          <el-icon class="check-icon" color="#FFFFFF">
            <check />
          </el-icon>
        </div>
        <h2>
          案件预分案操作成功，已生成预分案任务，等待任务执行，请前往预分案任务页面查看任务详情！
        </h2>
      </div>
      <div class="text-center mt30">
        <el-button @click="toBack">返回</el-button>
      </div>
    </div>
  </div>
</template>

<script setup name="PreCase">
import { ref, reactive, toRefs, onActivated, watch } from 'vue';
import optTeam from "@/components/CaseOptTeam";

import {
  previewAllocation,
  submitAllocation,
  previewAllocationResults,
  checkPreAllocationSuccess,
  checkAllocationLitigationConfig,
} from "@/api/assets/preallocation/allocationpool.js";

import { numFilter } from "@/utils/common";
import { ElMessageBox } from "element-plus";

const { proxy } = getCurrentInstance();
const route = useRoute();
//进度名称
const scheduleName = ref(`case-manage-fast-schedule-${route.query.time}`);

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

const isShowDivisionalLoad = ref("none");
const mergeConfirmVisible = ref(false);
const mergeConfirmMsg = ref("");
const mergeConfirmReqFrom = ref(null);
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
  previewAllocationResults(reqFrom)
    .then((res) => {
      localStorage.setItem(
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
}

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
    previewAllocation(obj).then((res) => {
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

//下一步
async function nextstep() {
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
    // 处理 queryParam 中的 ticketType 数组转字符串
    if (reqFrom.queryParam && Array.isArray(reqFrom.queryParam.ticketType)) {
      reqFrom.queryParam.ticketType = reqFrom.queryParam.ticketType.join(",");
    }
    isShowDivisionalLoad.value = "block";
    localStorage.setItem(
      `case-manage-fast-loading-${route.query.time}`,
      "block"
    );
    checkPreAllocationSuccess({
      preAllocationTaskBatchList:
        reqFrom.allocationTeamList?.map(
          ({ entrustingCaseBatchNum, returnCaseDate, targetBackMoney, teamId }) => ({
            entrustingCaseBatchNum,
            returnCaseDate,
            targetBackMoney,
            teamId,
          }),
        ) ?? [],
    })
      .then((res) => {
        if (res.data != 0) {
          // 已预分案过任务，提示合并
          mergeConfirmMsg.value = res.data ?? "";
          mergeConfirmReqFrom.value = reqFrom;
          mergeConfirmVisible.value = true;
        } else {
          // 未预分案过任务，直接预分案
          startPreviewAllocation(reqFrom);
        }
      })
      .catch((e) => {
        console.error(e);
        loading.value = false;
      });
  } catch (_) {
    loading.value = false;
  }
}

watch(
  isShowDivisionalLoad.value,
  () => {
    if (
      localStorage.getItem(`case-manage-fast-loading-${route.query.time}`) ==
      "block"
    ) {
      stepActive.value = 1;
      proxy.$refs["divisionalLoadRef"]?.pollTime(
        localStorage.getItem(`case-manage-fast-no-${route.query.time}`)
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
  let reqFrom = JSON.parse(JSON.stringify(form.value));
  if (reqFrom.bringDiary) {
    reqFrom.historyPower = reqFrom.historicalCate
      .map((i) => `${reqFrom.aiDringDiary}${i}`)
      .join("");
  } else {
    reqFrom.historyPower = reqFrom.aiDringDiary;
  }
  reqFrom = JSON.parse(JSON.stringify(reqFrom));
  reqFrom.aiDringDiary = true;
  reqFrom.bringDiary = false;
  // 处理 queryParam 中的 ticketType 数组转字符串
  if (reqFrom.queryParam && Array.isArray(reqFrom.queryParam.ticketType)) {
    reqFrom.queryParam.ticketType = reqFrom.queryParam.ticketType.join(',');
  }
  submitAllocation(reqFrom)
    .then((res) => {
      stepActive.value++;
      loading.value = false;
    })
    .catch((err) => {
      loading.value = false;
      const msg =
        err?.msg ||
        err?.message ||
        err?.response?.data?.msg ||
        "提交失败，请稍后重试";

      ElMessageBox.confirm(
        `
      <div>
        <div style="color:#303133;font-size:14px;">
          ${msg}
        </div>
      </div>
      `,
        "提示",
        {
          dangerouslyUseHTMLString: true,
          type: "warning",
          confirmButtonText: "知道了",
          showCancelButton: false,
        }
      ).catch(() => { });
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
        `case-manage-fast-loading-${route.query.time}`,
        "none"
      );
    }
  } else {
    form.strategyId = undefined;
    proxy.$modal.msgWarning(data.remarks);
    stepActive.value = 0;
    localStorage.setItem(
      `case-manage-fast-loading-${route.query.time}`,
      "none"
    );
  }
}
// 移除数据
function removeLocalData() {
  localStorage.removeItem(`case-manage-fast-loading-${route.query.time}`);
  localStorage.removeItem(`case-manage-fast-no-${route.query.time}`);
  localStorage.removeItem(`case-manage-fast-schedule-${route.query.time}`);
}

// 任务合并弹窗：确定
function onMergeConfirmOk() {
  const reqFrom = mergeConfirmReqFrom.value;
  if (!reqFrom) return;
  mergeConfirmVisible.value = false;
  startPreviewAllocation(reqFrom);
}

// 任务合并弹窗：关闭
function onMergeConfirmClose() {
  loading.value = false;
  mergeConfirmReqFrom.value = null;
}

//返回
const toBack = () => {
  const obj = { path: "/assets/preallocation/allocationpool" };
  removeLocalData();
  proxy.$tab.closeOpenPage(obj);
};


</script>

<style lang="scss" scoped>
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

<!-- 弹窗内容被 teleport 到 body，需单独写样式 -->
<style lang="scss">
.precase-merge-msg-wrap {
  margin: 0;
  font-size: 14px;
  color: #303133;
}
.precase-merge-msg {
  color: #409eff;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: break-all;
}
</style>
