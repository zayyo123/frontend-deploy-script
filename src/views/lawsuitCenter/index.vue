<template>
  <div class="app-container">
    <lawsuitVue
      v-show="route.meta.title == '诉讼费统计'"
      :selectPayMethod="selectPayMethod"
      ref="lawsuitRef"
    />
    <openCourtVue
      v-show="route.meta.title == '开庭费统计'"
      :selectPayMethod="selectPayMethod"
      ref="openCourtRef"
    />
    <saveMoneyVue
      v-show="route.meta.title == '保全费统计'"
      :selectPayMethod="selectPayMethod"
      ref="saveMoneyRef"
    />
    <courtRunVue v-show="route.meta.title == '法院执行回款'" ref="courtRunRef" />
  </div>
</template>

<script setup name="LawsuitCenter">
import { getPayMethodOption } from "@/api/lawsuitCenter/common.js";
import lawsuitVue from "./page/lawsuit";
import openCourtVue from "./page/openCourt";
import saveMoneyVue from "./page/saveMoney";
import courtRunVue from "./page/courtRun";
const { proxy } = getCurrentInstance();

const route = useRoute();

const selectPayMethod = ref([]);

// 获取支付下拉
getPayMethodOption().then((res) => {
  selectPayMethod.value = res.data;
});
</script>

<style lang="scss" scoped></style>

<style>
.el-table__header-wrapper .el-checkbox {
  display: none;
}

.home-box {
  color: #666;
  min-height: 800px;
  border-right: 1px solid #f1f1f1;
  margin-top: 20px;
}

.home-box .home-item {
  padding: 10px 20px;
  font-size: 15px;
  cursor: pointer;
}
.home-box .home-item:hover {
  background-color: #e6f7ff;
  border-right: 2px solid #1890ff;
}

.el-popper.is-dark {
  max-width: 600px;
}
</style>
