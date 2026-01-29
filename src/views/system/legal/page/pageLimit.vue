<template>
  <div class="title mb20">
    <span>开启后，禁止复制系统所有页面。</span>
    <el-switch
      class="myswitch ml20"
      v-model="state"
      active-color="#2ECC71"
      :active-value="0"
      :inactive-value="1"
      active-text="开"
      inactive-text="关"
      @change="change"
      v-if="checkPermi(['system:pageLimit:status'])"
    ></el-switch>
  </div>
</template>

<script setup>
import { getPageLimit, updatePageLimit } from "@/api/system/legal/pageLimit";
const { proxy } = getCurrentInstance();
import { checkPermi } from "@/utils/permission";

const state = ref(1);

function getPageLimitInfo() {
  getPageLimit().then((res) => {
    state.value = res.data.state;
  });
}
getPageLimitInfo();

//修改
function change(val) {
  updatePageLimit({ state: val, pageSource: 1 })
    .then(() => {
      proxy.$modal.msgSuccess("操作成功");
    })
    .catch(() => {
      getPageLimitInfo();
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
