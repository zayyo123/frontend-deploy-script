<template>
  <div class="title mb20">
    <span> 开启后，每次登录将进行安全验证</span>
    <el-switch
      class="myswitch ml20"
      v-model="state"
      active-color="#2ECC71"
      :active-value="0"
      :inactive-value="1"
      active-text="开"
      inactive-text="关"
      @change="change"
      v-if="checkPermi(['system:safetyCheck:status'])"
    ></el-switch>
  </div>
</template>

<script setup>
import { getSafetyCheck, updateSafetyCheck } from "@/api/system/legal/safetyCheck";
const { proxy } = getCurrentInstance();
import { checkPermi } from "@/utils/permission";

const state = ref(1);

function getSafetyCheckInfo() {
  getSafetyCheck().then((res) => {
    state.value = res.data.smsState;
  });
}
getSafetyCheckInfo();

//修改
function change(val) {
  updateSafetyCheck({ state: val })
    .then(() => {})
    .catch(() => {
      getSafetyCheckInfo();
    });
}
</script>

<style scoped>
.title {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}
</style>
