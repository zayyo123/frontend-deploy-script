<template>
  <div class="app-container">
    <el-radio-group class="mb8" v-model="radioType" @change="radioTypeChange">
      <el-radio-button label="101" name="101" v-if="checkPermi(['message:sysMessage:business'])">业务进度提醒</el-radio-button>
      <el-radio-button label="102" name="102" v-if="checkPermi(['message:sysMessage:approve'])">审批提醒</el-radio-button>
      <el-radio-button label="103" name="103" v-if="checkPermi(['message:sysMessage:work'])">工单反馈</el-radio-button>
      <el-radio-button label="1" name="1" v-if="checkPermi(['message:sysMessage:sys'])">系统消息</el-radio-button>
    </el-radio-group>
    <!-- 除系统消息外的消息 -->
    <otherVue v-if="radioType && radioType != '1'" />
    <!-- 系统消息 -->
    <systemVue v-else-if="radioType" />
  </div>
</template>

<script setup name="SysMessage">
import otherVue from "./page/other.vue";
import systemVue from "./page/system.vue";
import { checkPermi } from "@/utils/permission";
const { proxy } = getCurrentInstance();

const radioType = ref("101");
provide("noticeType", radioType);
//tabs
function radioTypeChange() {}

//检测权限
function checkPower(){
  if(checkPermi(['message:sysMessage:business'])){
    radioType.value = "101";
  }else if(checkPermi(['message:sysMessage:approve'])){
    radioType.value = "102";
  }else if(checkPermi(['message:sysMessage:work'])){
    radioType.value = "103";
  }else if(checkPermi(['message:sysMessage:sys'])){
    radioType.value = "1";
  }else{
    radioType.value = undefined;
  }
}
checkPower()

//获取列表
function getList() {}
</script>

<style lang="scss" scoped>
:deep(.h32) {
  height: 32px !important;
}
</style>
