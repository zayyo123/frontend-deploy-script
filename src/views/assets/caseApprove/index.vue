<template>
  <div class="app-container">
    <el-radio-group v-model="radioType" @change="radioTypeChange">
      <el-radio-button label="0" name="0" v-hasPermi="['assets:caseApprove:replyApprove']">回款审批</el-radio-button>
      <el-radio-button label="1" name="1" v-hasPermi="['assets:caseApprove:reduceApprove']">减免审批</el-radio-button>
      <el-radio-button label="2" name="2" v-hasPermi="['assets:caseApprove:stayApprove']">分期审批</el-radio-button>
      <el-radio-button label="3" name="3" v-hasPermi="['assets:caseApprove:keepApprove']">留案审批</el-radio-button>
      <el-radio-button label="4" name="4" v-hasPermi="['assets:caseApprove:stopApprove']">停催审批</el-radio-button>
      <el-radio-button label="5" name="5" v-hasPermi="['assets:caseApprove:returnApprove']">退案审批</el-radio-button>
      <el-radio-button label="6" name="6" v-hasPermi="['assets:caseApprove:setApprove']">委案审批</el-radio-button>
      <el-radio-button label="8" name="8" v-hasPermi="['assets:caseApprove:dataApprove']">资料申请审批</el-radio-button>
      <el-radio-button label="9" name="9" v-hasPermi="['assets:caseApprove:signurate']">签章审批</el-radio-button>
    </el-radio-group>

    <!-- 回款审批 -->
    <paymentVue :code="radioType" v-if="radioType === '0'" ref="paymentRef" />
    <!-- 委案审批 -->
    <allocatedVue :code="radioType" v-else-if="radioType === '6'" ref="allocatedRef" />
    <!-- 资料申请审批 -->
    <dataRetrievalVue :code="radioType" v-else-if="radioType === '8'" ref="dataRetrievalRef" />
    <!-- 结清证明审批 -->
    <clearanceCertificateVue :code="radioType" v-else-if="radioType === '7'" ref="clearanceCertificateRef" />
    <!-- 签章审批 -->
    <signurateVue :code="radioType" v-else-if="radioType === '9'" ref="signurateVueRef" />
    <div v-else-if="radioType">
      <el-form class="form-content h-50 mt20" :class="{ 'h-auto': showSearch }" :model="queryParams" ref="queryRef"
        :inline="true" label-width="82px">
        <el-form-item label="案件ID" prop="caseId">
          <el-input v-model="queryParams.caseId" onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
            oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')" placeholder="请输入案件ID" clearable
            style="width: 240px" @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="姓名" prop="clientName">
          <el-input v-model="queryParams.clientName" placeholder="请输入姓名" clearable style="width: 240px"
            @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="证件号码" prop="clientIdcard">
          <el-input v-model="queryParams.clientIdcard" placeholder="请输入证件号码" clearable style="width: 240px"
            @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="批次号" prop="batchNum">
          <el-select v-model="queryParams.batchNum" placeholder="请输入或选择批次号" clearable filterable
            :reserve-keyword="false" @visible-change="BatchList" :loading="selectLoading" style="width: 240px">
            <el-option v-for="item in batchs" :key="item.info" :label="item.info" :value="item.info" />
          </el-select>
        </el-form-item>
        <el-form-item label="资产包名称" prop="packageNameList">
          <el-select v-model="packageNameList" placeholder="请输入或选择资产包名称" clearable filterable :reserve-keyword="false"
            multiple collapse-tags collapse-tags-tooltip @change="changePackageName" style="width: 240px">
            <el-option v-for="item in backList" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="申请人" prop="registrar">
          <el-input v-model="queryParams.registrar" placeholder="请输入申请人" clearable style="width: 240px"
            @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="处理时间" prop="approveTime">
          <el-date-picker v-model="queryParams.approveTime" style="width: 240px" value-format="YYYY-MM-DD"
            type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
        </el-form-item>
        <el-form-item label="申请时间" prop="createTime">
          <el-date-picker v-model="queryParams.createTime" style="width: 240px" value-format="YYYY-MM-DD"
            type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
        </el-form-item>
        <el-form-item label="委案日期" prop="entrustingCaseDate">
          <el-date-picker v-model="queryParams.entrustingCaseDate" style="width: 240px" value-format="YYYY-MM-DD"
            type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
        </el-form-item>
        <el-form-item label="退案日期" prop="returnCaseDate">
          <el-date-picker v-model="queryParams.returnCaseDate" style="width: 240px" value-format="YYYY-MM-DD"
            type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
        </el-form-item>
        <el-form-item label="审批状态" prop="examineState">
          <el-select v-model="queryParams.examineState" multiple collapse-tags collapse-tags-tooltip
            placeholder="请输入或选择审核状态" clearable filterable :reserve-keyword="false" @visible-change="ExamineStates"
            :loading="selectLoading" style="width: 240px">
            <el-option v-for="item in ExamineOptions" :key="item.info" :label="item.info" :value="item.info" />
          </el-select>
        </el-form-item>
        <el-form-item label="委案批次号" prop="entrustingBatchNums">
          <el-select v-model="queryParams.entrustingBatchNums" multiple collapse-tags collapse-tags-tooltip
            placeholder="请输入或选择委案批次号" clearable filterable :reserve-keyword="false" :loading="selectLoading"
            style="width: 240px">
            <el-option v-for="item in entrusteNumOption" :key="item.info" :label="item.info" :value="item.info" />
          </el-select>
        </el-form-item>
        <el-form-item label="机构名称" prop="outsourcingTeamId">
          <el-select v-model="queryParams.outsourcingTeamId" multiple collapse-tags collapse-tags-tooltip
            placeholder="请选择机构名称" clearable filterable :reserve-keyword="false" style="width: 240px">
            <el-option-group v-for="group in teamOption" :key="group.label" :label="group.label">
              <el-option v-for="item in group.children" :key="item.label" :label="item.label" :value="item.id" />
            </el-option-group>
          </el-select>
        </el-form-item>
      </el-form>

      <div class="text-center">
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </div>

      <!-- 减免审批 -->
      <reductionVue :code="radioType" v-if="radioType === '1'" :query="reqForm" ref="reductionRef"
        v-model:total="total" />

      <!-- 分期审批 -->
      <stagesVue :code="radioType" v-else-if="radioType === '2'" :query="reqForm" ref="stagesRef"
        v-model:total="total" />

      <!-- 留案审批 -->
      <stayVue :code="radioType" v-else-if="radioType === '3'" :query="reqForm" ref="stayRef" v-model:total="total" />

      <!-- 停催审批 -->
      <stopUrgeVue :code="radioType" v-else-if="radioType === '4'" :query="reqForm" ref="stopUrgeRef"
        v-model:total="total" />

      <!-- 退案审批 -->
      <backcaseVue :code="radioType" v-else-if="radioType === '5'" :query="reqForm" ref="backcaseRef"
        v-model:total="total" />

      <pagination v-show="total > 0 && (radioType !== '7' || radioType !== '8')" :total="total"
        v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>
  </div>
</template>

<script setup name="CaseApprove">
import paymentVue from "./table/payment";
import reductionVue from "./table/reduction";
import stagesVue from "./table/stages";
import stayVue from "./table/stay";
import stopUrgeVue from "./table/stopUrge";
import backcaseVue from "./table/backcase";
import allocatedVue from "./table/allocated";
import dataRetrievalVue from "./table/dataRetrieval";
import clearanceCertificateVue from "./table/clearanceCertificate";
import signurateVue from "./table/signurate";
import { getTeamTree } from "@/api/team/team";

import { getBatchNums, getEntrustingCaseBatchNums } from "@/api/assets/casemanage";
import { getExamineStates } from "@/api/assets/caseApprove/allocated";
import { getPackName } from "@/api/assets/asset/asset";
import { checkPermi } from "@/utils/permission";

const { proxy } = getCurrentInstance();
const route = useRoute();
const refArr = [
  "paymentRef",
  "reductionRef",
  "stagesRef",
  "stayRef",
  "stopUrgeRef",
  "backcaseRef",
]; // 组件ref
const radioType = ref("0");
const showSearch = ref(false);
provide("showSearch", showSearch);
const selectLoading = ref(false);
const batchs = ref([]);
const ExamineOptions = ref([]);
const entrusteNumOption = ref([]);
const teamOption = ref([]);
const backList = ref([]);
const packageNameList = ref([]);
const total = ref(0);
const rangFields = ["approveTime", "createTime", "entrustingCaseDate", "returnCaseDate"]; //范围字段

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
    clientName: undefined,
    clientIdcard: undefined,
    batchNum: undefined,
    registrar: undefined,
    approveTime: [],
    createTime: [],
    entrustingCaseDate: [],
    returnCaseDate: [],
    examineState: undefined,
    voucherAppUpload: undefined,
    packageNameList: undefined,
  },
});
const { queryParams } = toRefs(data);
const reqForm = ref({})
//获取列表
function getList() {
  if (["0", "6", "7", "8"].includes(radioType.value)) {
    //分案审批不执行
    return false;
  }
  let refstr = refArr[radioType.value];
  let req = JSON.parse(JSON.stringify(queryParams.value));
  req.examineState = String(queryParams.value.examineState)
  req.entrustingBatchNums = req.entrustingBatchNums ? String(req.entrustingBatchNums) : ''
  if (req.outsourcingTeamId) {
    req.outsourcingTeamId = req.outsourcingTeamId.map(item => item.split(':')[1])
    req.outsourcingTeamId = String(req.outsourcingTeamId)
  }
  reqForm.value = proxy.addFieldsRange(req, rangFields)
  nextTick(() => {
    proxy.$refs[refstr].getList();
  })
}
//检测权限
function checkPower() {
  if (checkPermi(["assets:caseApprove:replyApprove"])) {
    radioType.value = "0";
  } else if (checkPermi(["assets:caseApprove:reduceApprove"])) {
    radioType.value = "1";
  } else if (checkPermi(["assets:caseApprove:stayApprove"])) {
    radioType.value = "2";
  } else if (checkPermi(["assets:caseApprove:keepApprove"])) {
    radioType.value = "3";
  } else if (checkPermi(["assets:caseApprove:stopApprove"])) {
    radioType.value = "4";
  } else if (checkPermi(["assets:caseApprove:returnApprove"])) {
    radioType.value = "5";
  } else if (checkPermi(["assets:caseApprove:setApprove"])) {
    radioType.value = "6";
  } else if (checkPermi(["assets:caseApprove:dataApprove"])) {
    radioType.value = "8";
  } else if (checkPermi(["assets:caseApprove:clearanceCertificate"])) {
    radioType.value = "7";
  } else if (checkPermi(["assets:caseApprove:signurate"])) {
    radioType.value = "9";
  } else {
    radioType.value = undefined;
  }
}
checkPower()

//获取资产包
function getPackList() {
  getPackName().then((res) => {
    backList.value = res.data;
  });
}
getPackList();

//切换资产包
function changePackageName() {
  queryParams.value.packageNameList = packageNameList.value?.toString();
}

//radio切换
function radioTypeChange() {
  if (["0", "6", "7", "8", "9"].includes(radioType.value)) {
    //分案审批不执行
    return false;
  }
  queryParams.value.pageSize = 10;
  resetQuery();
}

//搜索
function handleQuery() {
  let refstr = refArr[radioType.value];
  proxy.$refs[refstr].resetIds();
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  let refstr = refArr[radioType.value];
  proxy.$refs[refstr].resetIds();
  packageNameList.value = [];
  proxy.resetForm("queryRef");
  handleQuery();
}

onMounted(() => {
  if (route.query.type) {
    radioType.value = route.query.type;
  } else {
    radioType.value != 8 && getList();
  }
});

//获取批次号
function BatchList(val) {
  if (!val) return;
  selectLoading.value = true;
  getBatchNums()
    .then((res) => {
      batchs.value = res.data;
    })
    .finally(() => {
      selectLoading.value = false;
    });
}

//获取审核状态下拉
function ExamineStates(val) {
  if (!val) return;
  selectLoading.value = true;
  getExamineStates()
    .then((res) => {
      ExamineOptions.value = res.data;
    })
    .finally(() => {
      selectLoading.value = false;
    });
}
// 获取委案批次号
getEntrustingCaseBatchNumsFunc()
function getEntrustingCaseBatchNumsFunc() {
  getEntrustingCaseBatchNums().then((res) => {
    entrusteNumOption.value = res.data;
  })
}
// 获取机构
getTeamTree().then((res) => {
  teamOption.value = res.data;
})
</script>

<style scoped>
.form-content {
  overflow: hidden;
}

.h-50 {
  height: 50px;
}

.h-auto {
  height: auto !important;
}
</style>
