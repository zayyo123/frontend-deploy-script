<template>
  <div class="app-container">
    <el-radio-group v-model="radioType" @change="radioTypeChange">
      <el-radio-button label="0" name="0" v-hasPermi="['assets:caseApprove:replyApprove']">回款审批</el-radio-button>
      <el-radio-button label="1" name="1" v-hasPermi="['assets:caseApprove:reduceApprove']">减免审批</el-radio-button>
      <!-- <el-radio-button label="2" name="2" v-hasPermi="['assets:caseApprove:stayApprove']">分期审批</el-radio-button> -->
      <el-radio-button label="3" name="3" v-hasPermi="['assets:caseApprove:keepApprove']">留案审批</el-radio-button>
      <el-radio-button label="4" name="4" v-hasPermi="['assets:caseApprove:stopApprove']">停催审批</el-radio-button>
      <el-radio-button label="5" name="5" v-hasPermi="['assets:caseApprove:returnApprove']">退案审批</el-radio-button>
      <el-radio-button label="6" name="6" v-hasPermi="['assets:caseApprove:setApprove']">委案审批</el-radio-button>
      <el-radio-button label="8" name="8" v-hasPermi="['assets:caseApprove:dataApprove']">资料申请审批</el-radio-button>
      <!-- <el-radio-button label="9" name="9" v-hasPermi="['assets:caseApprove:signurate']">签章审批</el-radio-button> -->
    </el-radio-group>

    <!-- 回款审批 -->
    <paymentVue :code="radioType" v-if="radioType === '0'" ref="paymentRef" />
    <!-- 委案审批 -->
    <allocatedVue :code="radioType" v-if="radioType === '6'" ref="allocatedRef" />
    <!-- 资料申请审批 -->
    <dataRetrievalVue :code="radioType" v-if="radioType === '8'" ref="dataRetrievalRef" />
    <!-- 结清证明审批 -->
    <clearanceCertificateVue :code="radioType" v-if="radioType === '7'" ref="clearanceCertificateRef" />
    <!-- 签章审批 -->
    <signurateVue :code="radioType" v-if="radioType === '9'" ref="signurateVueRef" />
    <!-- 减免审批 -->
    <reductionVue :code="radioType" v-if="radioType === '1'" :query="reqForm" ref="reductionRef" />
    <!-- 分期审批 -->
    <stagesVue :code="radioType" v-if="radioType === '2'" :query="reqForm" ref="stagesRef" />
    <!-- 留案审批 -->
    <stayVue :code="radioType" v-if="radioType === '3'" :query="reqForm" ref="stayRef" />
    <!-- 停催审批 -->
    <stopUrgeVue :code="radioType" v-if="radioType === '4'" :query="reqForm" ref="stopUrgeRef" />
    <!-- 退案审批 -->
    <backcaseVue :code="radioType" v-if="radioType === '5'" :query="reqForm" ref="backcaseRef" />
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
import { checkPermi } from "@/utils/permission";
const radioType = ref('0')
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
    radioType.value = undefined;
  } else if (checkPermi(["assets:caseApprove:signurate"])) {
    // radioType.value = "9";
    radioType.value = undefined;
  } else {
    radioType.value = undefined;
  }
}
checkPower()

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
