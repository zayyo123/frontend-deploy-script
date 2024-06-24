<template>
  <div class="app-container">
    <el-tabs type="border-card" v-model="active">
      <el-tab-pane
        label="催收记录报表"
        name="0"
        v-if="checkPermi(['risk:urgelog:monitor'])"
      >
        <monitorVue v-if="active == '0'" />
      </el-tab-pane>
      <el-tab-pane
        label="调诉记录报表"
        name="1"
        v-if="checkPermi(['risk:urgelog:lawsuit'])"
      >
        <lawsuitVue v-if="active == '1'" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup name="Urgelog">
import monitorVue from "./page/monitor.vue";
import reportVue from "./page/report.vue";
import lawsuitVue from "./page/lawsuit.vue";
import { checkPermi } from "@/utils/permission";

const active = ref("0");
//检测权限
function checkPower() {
  if (checkPermi(["risk:urgelog:monitor"])) {
    active.value = "0";
  } else if (checkPermi(["risk:urgelog:lawsuit"])) {
    active.value = "1";
  } else {
    active.value = undefined;
  }
}
checkPower();
</script>

<style scoped></style>
