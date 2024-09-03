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
        <table class="my-table">
          <thead>
            <tr>
              <td colspan="5">分案规则</td>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colspan="5">
                <el-form-item label="分案规则" prop="strategyId">
                  <el-select v-model="form.strategyId" clearable filterable :reserve-keyword="false"
                    @change="rulesChange" style="width: 240px">
                    <el-option v-for="item in strategyOption" :key="item.code" :value="item.code"
                      :label="item.info"></el-option>
                  </el-select>
                  <div class="hint ml10">
                    如没有符合的分案规则，可前往策略设置-
                    <router-link class="text-primary" to="/system/tactic">
                      <span>分案策略</span> </router-link>进行设置
                  </div>
                </el-form-item>
                <div style="height: 24px">{{ ruleChinese }}</div>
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
                  <el-checkbox v-model="form.jointDebt" :label="true">共债分案</el-checkbox>
                  <el-checkbox v-model="form.intervalMonth" :label="true">隔月分案</el-checkbox>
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
                <el-form-item label="是否携带催记" prop="bringDiary">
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
        <el-button type="primary" :loading="loading" plain @click="nextstep">下一步</el-button>
      </div>
    </div>

    <div v-show="stepActive === 1" class="step-item pt20">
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
              {{ proxy.formatAmountWithComma(previewData.caseNum || 0) }}
            </td>
            <td :colspan="form.jointDebt ? 4 : 3">
              {{ numFilter(previewData.caseMoney || 0) }}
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
              分案模式：
              <span v-if="form.jointDebt">共债分案</span>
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
            <td colspan="3">分案方式：规则分案</td>
            <td :colspan="form.jointDebt ? 4 : 3">
              分配模式：{{ modeList[form.allocationMode - 1].label }}
            </td>
          </tr>
          <tr>
            <td colspan="3">
              是否携带催记：{{ form.bringDiary ? "是" : "否" }}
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
                  ?.map(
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
            <!-- 共债案件户数 -->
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
        <el-button @click="downloadDetails">下载明细</el-button>
        <el-button type="primary" :loading="loading" plain @click="submit">提交分案</el-button>
      </div>
    </div>
    <div v-show="stepActive === 2" class="step-item pt20">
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
        <el-button @click="toBack">返回</el-button>
      </div>
    </div>
  </div>
</template>

<script setup name="Rules">
import optTeam from "@/components/CaseOptTeam";
import { previewAllocationResults } from "@/api/assets/casemanage.js";
import {
  getStrategyOption,
  getStrategyRulesChinese,
  strategyAllocationQuery,
  strategyAllocation,
} from "@/api/assets/casemanage/rules.js";

import { numFilter } from "@/utils/common";

const { proxy } = getCurrentInstance();
const route = useRoute();
const stepActive = ref(0);
const loading = ref(false);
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
    aiDringDiary: "A",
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

const previewData = ref({
  //预览数据
  caseMoney: 0,
  caseNum: 0,
  teams: [],
});

const { form, rules } = toRefs(data);

onMounted(() => {
  const { checkedType, query } = JSON.parse(
    localStorage.getItem(`${route.params.time}`)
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
});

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
  !val && (form.value.aiDringDiary = "A");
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
      let reqFrom = form.value;
      loading.value = true;
      proxy.$refs["optteamRef"].exposeData().then((res) => {
        if (res && res.length > 0) {
          reqFrom.allocationTeamList = res;
          reqFrom.allocationTeamList.forEach((item, index) => {
            item.sort = index + 1;
          });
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
          previewAllocationResults(reqFrom)
            .then((res) => {
              previewData.value = res.data;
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

//上一步
function prevStep() {
  stepActive.value--;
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

//返回
const toBack = () => {
  const obj = { path: "/assets/caseManage" };
  proxy.$tab.closeOpenPage(obj);
};
</script>

<style lang="scss" scoped>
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
</style>
