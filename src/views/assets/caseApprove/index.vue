<template>
  <div class="app-container">
    <el-radio-group v-model="radioType" @change="radioTypeChange">
      <el-radio-button label="0" name="0" v-hasPermi="['assets:caseApprove:replyApprove']">回款审批</el-radio-button>
      <el-radio-button label="1" name="1" v-hasPermi="['assets:caseApprove:reduceApprove']">减免审批</el-radio-button>
      <el-radio-button label="3" name="3" v-hasPermi="['assets:caseApprove:keepApprove']">留案审批</el-radio-button>
      <el-radio-button label="4" name="4" v-hasPermi="['assets:caseApprove:stopApprove']">停催审批</el-radio-button>
      <el-radio-button label="5" name="5" v-hasPermi="['assets:caseApprove:returnApprove']">退案审批</el-radio-button>
      <el-radio-button label="6" name="6" v-hasPermi="['assets:caseApprove:setApprove']">委案审批</el-radio-button>
      <el-radio-button label="11" name="11" v-hasPermi="['assets:caseApprove:agencyApply']">
        代还审批
      </el-radio-button>
      <el-radio-button label="8" name="8" v-hasPermi="['assets:caseApprove:dataApprove']">资料申请审批</el-radio-button>
      <el-radio-button label="10" name="10" v-hasPermi="['assets:caseApprove:sendLetter']">发函申请审批</el-radio-button>
      <el-radio-button label="14" name="14"
        v-hasPermi="['assets:caseApprove:documentSealApprove']">文书用印(资产端)审批</el-radio-button>
      <el-radio-button label="18" name="18" v-hasPermi="['assets:caseApprove:reduceApprove']">
        模板修改审批 (调诉通)
      </el-radio-button>
      <el-radio-button label="19" name="19" v-hasPermi="['assets:caseApprove:reduceApprove']">
        资料借阅审批 (调诉通)
      </el-radio-button>
    </el-radio-group>

    <!-- 回款审批 -->
    <paymentVue :code="radioType" v-if="radioType === '0' && checkPermi(['assets:caseApprove:replyApprove'])" />
    <!-- 委案审批 -->
    <allocatedVue :code="radioType" v-if="radioType === '6' && checkPermi(['assets:caseApprove:setApprove'])" />
    <!-- 资料申请审批 -->
    <dataRetrievalVue :code="radioType" v-if="radioType === '8' && checkPermi(['assets:caseApprove:dataApprove'])" />
    <!-- 减免审批 -->
    <reductionVue :code="radioType" v-if="radioType === '1' && checkPermi(['assets:caseApprove:reduceApprove'])" />
    <!-- 分期审批 -->
    <stagesVue :code="radioType" v-if="radioType === '2' && checkPermi(['assets:caseApprove:stayApprove'])" />
    <!-- 留案审批 -->
    <stayVue :code="radioType" v-if="radioType === '3' && checkPermi(['assets:caseApprove:keepApprove'])" />
    <!-- 停催审批 -->
    <stopUrgeVue :code="radioType" v-if="radioType === '4' && checkPermi(['assets:caseApprove:stopApprove'])" />
    <!-- 退案审批 -->
    <backcaseVue :code="radioType" v-if="radioType === '5' && checkPermi(['assets:caseApprove:returnApprove'])" />
    <!-- 发函申请审批 -->
    <SendLetter :code="radioType" v-if="radioType === '10' && checkPermi(['assets:caseApprove:sendLetter'])" />
    <!-- 文书用印(资产端)审批 -->
    <documentSealVue :code="radioType"
      v-if="radioType === '14' && checkPermi(['assets:caseApprove:documentSealApprove'])" />
    <!-- 代还审批 -->
    <agencyApplyVue :code="radioType" v-if="radioType === '11' && checkPermi(['assets:caseApprove:agencyApply'])" />
    <!-- 模板修改审批 (调诉通) -->
    <templateModifyTsVue :code="radioType" v-if="radioType === '18' && checkPermi(['assets:caseApprove:reduceApprove'])" />
    <!-- 资料借阅审批 (调诉通) -->
    <materialBorrowTsVue :code="radioType" v-if="radioType === '19' && checkPermi(['assets:caseApprove:reduceApprove'])" />
  </div>
</template>

<script setup name="CaseApprove">
import paymentVue from "./table/payment";
import reductionVue from "./table/reduction";
import templateModifyTsVue from "./table/templateModifyTs";
import materialBorrowTsVue from "./table/materialBorrowTs";
import stagesVue from "./table/stages";
import stayVue from "./table/stay";
import stopUrgeVue from "./table/stopUrge";
import backcaseVue from "./table/backcase";
import allocatedVue from "./table/allocated";
import dataRetrievalVue from "./table/dataRetrieval";
import clearanceCertificateVue from "./table/clearanceCertificate";
import signurateVue from "./table/signurate";
import SendLetter from "./table/sendLetter";
import documentSealVue from "./table/documentSeal";
import agencyApplyVue from "./table/agencyApply";
import { checkPermi } from "@/utils/permission";
const radioType = ref('0')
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
