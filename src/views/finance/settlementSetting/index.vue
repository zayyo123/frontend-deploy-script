<template>
  <div class="app-container">
    <el-tabs
      v-model="activeTab"
      type="card"
      @tab-change="tabChange"
      class="demo-tabs mt20"
    >
      <el-tab-pane
        v-if="checkPermi(['finance:settlementSetting:rateTab'])"
        label="费率设置"
        name="0"
      >
        <Rate v-if="activeTab == '0'" />
      </el-tab-pane>
      <el-tab-pane
        v-if="checkPermi(['finance:settlementSetting:rewardPunishTab'])"
        label="奖罚设置"
        name="1"
      >
        <RewardPunish v-if="activeTab == '1'" />
      </el-tab-pane>
      <el-tab-pane
        v-if="checkPermi(['finance:settlementSetting:commissionDateTab'])"
        label="结佣日设置"
        name="2"
      >
        <CommissionDate v-if="activeTab == '2'" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script setup name="SettlementSetting">
import Rate from "./page/rate.vue";
import RewardPunish from "./page/rewardPunish.vue";
import CommissionDate from "./page/commissionDate.vue";
import { checkPermi } from "@/utils/permission";
import { ref } from "vue";

const activeTab = ref("0");
function tabChange(value) {
  activeTab.value = value;
}
</script>