<template>
  <div class="app-container">
    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="短信模板管理" :name="0" v-if="checkPermi(['note:template:template'])">
      </el-tab-pane>
      <el-tab-pane label="签名管理" :name="1" v-if="checkPermi(['note:template:name'])">
      </el-tab-pane>
    </el-tabs>
    <templateManagement v-if="activeTab == 0 && checkPermi(['note:template:template'])" />
    <signatureManagement v-if="activeTab == 1 && checkPermi(['note:template:name'])" />
  </div>
</template>
<script setup name="Template">
import signatureManagement from './page/signatureManagement';
import templateManagement from './page/templateManagement';
import { checkPermi } from "@/utils/permission";
const activeTab = ref(0);

//检测权限
function checkPower() {
  if (checkPermi(['note:template:template'])) {
    activeTab.value = 0;
  } else if (checkPermi(['note:template:name'])) {
    activeTab.value = 1;
  } else {
    activeTab.value = undefined;
  }
}
checkPower()
</script>
<style lang="scss" scoped></style>
