<template>
  <div class="app-container">
    <el-tabs type="card" v-model="radioType" @tab-change="tabChange()">
      <el-tab-pane
        v-if="checkPermi(['system:stage:lawsuit'])"
        label="诉讼阶段配置"
        :name="0"
      >
      </el-tab-pane>
      <el-tab-pane
        v-if="checkPermi(['system:stage:mediation'])"
        label="调解阶段配置"
        :name="1"
      >
      </el-tab-pane>
      <el-tab-pane
        v-if="checkPermi(['system:stage:save'])"
        label="保全阶段配置"
        :name="2"
      >
      </el-tab-pane>
    </el-tabs>

    <lawsuitVue
      ref="lawsuitVueRef"
      v-if="radioType == 0 && checkPermi(['system:stage:lawsuit'])"
    />
    <mediationVue
      ref="mediationVueRef"
      v-if="radioType == 1 && checkPermi(['system:stage:mediation'])"
    />
    <saveVue
      ref="saveVueRef"
      v-if="radioType == 2 && checkPermi(['system:stage:save'])"
    />
  </div>
</template>

<script setup name="setStage">
const { proxy } = getCurrentInstance();
import lawsuitVue from "./page/lawsuit.vue";
import mediationVue from "./page/mediation.vue";
import saveVue from "./page/save.vue";
import { checkPermi } from "@/utils/permission";
const radioType = ref(0);
//检测权限
function checkPower() {
  if (checkPermi(["system:stage:lawsuit"])) {
    radioType.value = 0;
  } else if (checkPermi(["system:stage:mediation"])) {
    radioType.value = 1;
  } else if (checkPermi(["system:stage:save"])) {
    radioType.value = 2;
  } else {
    radioType.value = undefined;
  }
}
checkPower();
</script>

<style></style>
