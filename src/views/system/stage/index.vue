<template>
  <div class="app-container">
    <el-tabs type="card" v-model="radioType" @tab-change="tabChange()">
      <!-- <el-tab-pane v-if="checkPermi(['system:stage:export'])"  label="催收阶段配置" :name="0"> </el-tab-pane> -->
      <!-- <el-tab-pane v-if="checkPermi(['system:stage:export'])"  label="调诉阶段配置" :name="1"> </el-tab-pane> -->
      <el-tab-pane v-if="checkPermi(['system:stage:mediation'])" label="调诉阶段配置" :name="2"> </el-tab-pane>
      <el-tab-pane v-if="checkPermi(['system:stage:save'])" label="保全阶段配置" :name="3"> </el-tab-pane>
    </el-tabs>
    <mediationVue ref="mediationVueRef" v-if="radioType == 2 && checkPermi(['system:stage:mediation'])" />
    <saveVue ref="saveVueRef" v-if="radioType == 3 && checkPermi(['system:stage:save'])" />
  </div>
</template>

<script setup name="setStage">
const { proxy } = getCurrentInstance();
import mediationVue from "./page/mediation.vue"
import saveVue from "./page/save.vue"
import { checkPermi } from "@/utils/permission";
const radioType = ref(2);
//检测权限
function checkPower() {
  if (checkPermi(["risk:urgelog:monitor"])) {
    active.value = "0";
  } else if (checkPermi(["risk:urgelog:report"])) {
    active.value = "1";
  } else {
    active.value = undefined;
  }
}

</script>

<style></style>
