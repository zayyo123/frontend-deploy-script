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
      <table class="my-table">
        <thead>
          <tr>
            <td colspan="3">搜索结果</td>
          </tr>
        </thead>
        <tbody class="text-center">
          <tr>
            <td>共债人数</td>
            <td>案件量</td>
            <td>总金额</td>
          </tr>
          <tr>
            <td>{{ proxy.formatAmountWithComma(queryRes.jointDebtNum || 0) }}</td>
            <td>{{ proxy.formatAmountWithComma(queryRes.caseNum || 0) }}</td>
            <td>{{ numFilter(queryRes.totalRemainingClaims || 0) }}</td>
          </tr>
        </tbody>

        <thead>
          <tr>
            <td colspan="3">分配模式</td>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colspan="5">
              <el-form :model="form" :rules="rules" ref="formRef" label-width="124px">
                <el-form-item label="分配模式" prop="allocationMode">
                  <el-radio-group v-model="form.allocationMode" size="default">
                    <el-radio :label="5">按共债人数分</el-radio>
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
              </el-form>
            </td>
          </tr>
        </tbody>

        <thead>
          <tr>
            <td colspan="3">选择机构</td>
          </tr>
        </thead>
        <tbody class="text-center">
          <tr>
            <td colspan="5">
              <optTeam ref="optteamRef" :type="form.allocationMode" :queryRes="queryRes" :isjointDebt="true" />
            </td>
          </tr>
        </tbody>
      </table>
      <div class="text-center mt20">
        <el-button @click="toBack">返回</el-button>
        <el-button :loading="loading" v-show="stepActive === 0" type="primary" plain @click="nextstep">下一步</el-button>
      </div>
    </div>
    <Fragment v-show="stepActive === 1">
      <div v-if="schedule == 100" class="step-item pt20">
        <table class="my-table">
          <thead>
            <tr>
              <td colspan="7">分案目标（搜索结果）</td>
            </tr>
          </thead>
          <tbody class="text-center">
            <tr>
              <td colspan="4">可分配案件数量</td>
              <td colspan="3">总金额</td>
            </tr>
            <tr>
              <td colspan="4">{{ previewData.caseNum || 0 }}</td>
              <td colspan="3">{{ numFilter(previewData.caseMoney || 0) }}</td>
            </tr>
          </tbody>

          <thead>
            <tr>
              <td colspan="7">分案规则设置</td>
            </tr>
          </thead>
          <tbody class="text-left">
            <tr>
              <td colspan="4">分案方式：共债分案</td>
              <td colspan="3">分配模式：按照共债人数</td>
            </tr>
            <tr>
              <td colspan="4">
                是否携带催记：{{ form.bringDiary ? "是" : "否" }}
              </td>
              <td colspan="3" v-if="form.bringDiary">
                是否携带历史记录：{{ {
                  A: "是，仅携带本机构历史记录",
                  B: "否，携带历史所有机构的历史记录"
                }[form.aiDringDiary] || '--'
                }}
              </td>
            </tr>
            <tr>
              <td colspan="3" v-if="form.historicalCate && form.historicalCate.length > 0">
                历史记录类别：
                {{form.historicalCate && form.historicalCate?.map(item => ({ 1: '催收记录', 2: '调执记录', 3: '调诉执记录' }[item]
                  ||
                  '')).join('、') }}
              </td>
            </tr>
          </tbody>

          <thead>
            <tr>
              <td colspan="7">预览分配结果</td>
            </tr>
          </thead>
          <tbody class="text-center">
            <tr>
              <td>机构名称</td>
              <td>共债人数</td>
              <td>案件总量</td>
              <td>案件总金额</td>
              <td>委案批次号</td>
              <td>退案时间</td>
              <td>回款目标</td>
            </tr>
            <tr v-if="previewData.teams?.length === 0">
              <td colspan="7">暂无可分配数据</td>
            </tr>
            <tr v-else v-for="item in previewData.teams" :key="item.teamId">
              <td>{{ item.teamName }}</td>
              <td>{{ proxy.formatAmountWithComma(item.jointDebNumber || 0) }}</td>
              <td>{{ proxy.formatAmountWithComma(item.totalCaseNum || 0) }}</td>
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
        <!-- <el-button type="primary" plain @click="tocaseApprove">查看申请列表</el-button> -->
        <el-button @click="toBack">返回</el-button>
      </div>
    </div>
  </div>
</template>

<script setup name="JDdivision">
import optTeam from "@/components/CaseOptTeam";

import { previewAllocationResults } from "@/api/assets/casemanage.js";
import {
  jointDebtAllocationQuery,
  jointDebtAllocation,
} from "@/api/assets/casemanage/jointDebt.js";

import { numFilter } from "@/utils/common";

const { proxy } = getCurrentInstance();
const route = useRoute();
const stepActive = ref(0); //步骤
const loading = ref(false);

//进度名称
const scheduleName = ref(`jointDebt-division-schedule-${route.query.time}`)
const isShowDivisionalLoad = ref('none');
const schedule = ref(0) // 进度值
const queryRes = ref({
  idcards: [],
  caseNum: 0,
  caseMoney: 0,
  assignedNum: 0,
  unAssignedNum: 0,
  jointDebtNum: 0,
});

const queryForm = ref({
  batchNum: undefined,
  clientName: undefined,
  clientPhone: undefined,
  clientIdcard: undefined,
  caseId: undefined,
  allQuery: false,
});

const data = reactive({
  form: {
    idcards: [],
    allocationMode: 5,
    bringDiary: false,
    aiDringDiary: 'A',
    allocationTeamList: [],
  },
  rules: {
    allocationMode: [{ required: true, message: "请选择", trigger: "change" }],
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
  try {
    const { checkedType, query, queryParams } = JSON.parse(sessionStorage.getItem(`${route.query.time}`));
    let obj = {
      allQuery: false,
      caseIdArrStr: undefined,
    };
    if (checkedType == "本页选中" || checkedType === undefined) {
      let arr_caseIds = [];
      let arr_idCards = [];
      query.map((item) => {
        arr_caseIds.push(item.caseId);
        arr_idCards.push(item.clientIdcard);
      });
      form.value.caseIds = arr_caseIds;
      form.value.idcards = arr_idCards;
      obj.caseIdArrStr = String(arr_caseIds);
    } else {
      query.pageSize = undefined;
      query.pageNum = undefined;
      obj = JSON.parse(JSON.stringify(query));
    }
    delete queryParams.pageSize;
    delete queryParams.pageNum;
    queryForm.value = { ...obj, ...queryParams };
    jointDebtAllocationQuery(queryForm.value).then((res) => {
      queryRes.value = res.data;
      form.value.idcards = queryRes.value.clientIdcards;
    });
  } catch (error) {
    toBack()
  }

});

//是否携带催记选择
function bringDiaryChange(val) {
  !val && (form.value.aiDringDiary = 'A');
}

//下一步
function nextstep() {
  let reqData = JSON.parse(JSON.stringify(form.value));
  loading.value = true;
  proxy.$refs["optteamRef"].exposeData().then((res) => {
    reqData.aiDringDiary = undefined;
    reqData.bringDiary = undefined;
    if (res && res.length > 0) {
      form.value.allocationTeamList = res;
      reqData.allocationTeamList = res;
      const req = JSON.parse(JSON.stringify(queryForm.value));
      
      // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
      if (req.caseId) {
        req.caseIdsArr = req.caseId.split(',').filter(id => id.trim()).join(',');
        delete req.caseId;
      }
      
      isShowDivisionalLoad.value = 'block'
      sessionStorage.setItem(`jointDebt-division-loading-${route.query.time}`, 'block')
      previewAllocationResults({ ...reqData, queryParam: req })
        .then((res) => {
          sessionStorage.setItem(`jointDebt-division-no-${route.query.time}`, res.data.scheduleNo)
          proxy.$refs['divisionalLoadRef']?.pollTime(res.data.scheduleNo, '0')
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
watch(isShowDivisionalLoad.value, () => {
  if (sessionStorage.getItem(`jointDebt-division-loading-${route.query.time}`) == 'block') {
    stepActive.value = 1
    proxy.$refs['divisionalLoadRef']?.pollTime(sessionStorage.getItem(`jointDebt-division-no-${route.query.time}`))
  }
}, { deep: true, immediate: true })
// 获取数据
function getDivisionalLoadData(data) {
  if (data.normal) {
    schedule.value = data.schedule;
    if (data.schedule == 100) {
      previewData.value = data.originalData;
      isShowDivisionalLoad.value = 'none'
      sessionStorage.setItem(`jointDebt-division-loading-${route.query.time}`, 'none')
    }
  } else {
    form.strategyId = undefined
    proxy.$modal.msgWarning(data.remarks)
    stepActive.value = 0
    sessionStorage.setItem(`jointDebt-division-loading-${route.query.time}`, 'none')
  }
}
// 移除数据
function removeLocalData() {
  sessionStorage.removeItem(`jointDebt-division-loading-${route.query.time}`)
  sessionStorage.removeItem(`jointDebt-division-no-${route.query.time}`)
  sessionStorage.removeItem(`jointDebt-division-schedule-${route.query.time}`)
}
//上一步
function prevStep() {
  stepActive.value--;
  nextTick(() => {
    if (stepActive.value == 0) {
      schedule.value = 0
      removeLocalData()
    }
  })
}

//下载明细
function downloadDetails() {
  let req = {
    key: previewData.value?.detailKey,
    type: "共债分案"
  }
  proxy.downloadforjson(
    "/caseManage/case/manage/divisionDetails",
    req,
    `案件明细.xlsx`
  );
}

//提交分案
function submit() {
  loading.value = true;
  const req = JSON.parse(JSON.stringify(queryForm.value));
  const reqFrom = JSON.parse(JSON.stringify(form.value));
  reqFrom.aiDringDiary = reqFrom.aiDringDiary == 'A'
  jointDebtAllocation({ ...reqFrom, queryParam: req })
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
  const obj = { path: "/assets/caseManage-outcase/jointDebt" };
  removeLocalData()
  proxy.$tab.closeOpenPage(obj);
};
</script>

<style lang="scss" scoped>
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
