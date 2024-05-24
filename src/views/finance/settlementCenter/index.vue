<template>
  <div class="app-container">
    <el-tabs v-model="activeTab" type="card" class="demo-tabs mt20">
      <el-tab-pane v-if="checkPermi(['finance:settlementCenter:center'])" label="结算中心" name="0"> <Settlement v-if="activeTab == 0" /></el-tab-pane>
      <el-tab-pane v-if="checkPermi(['finance:settlementCenter:log'])" label="结佣凭证记录" name="1">
        <VoucherRecord v-if="activeTab == 1" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script setup name="SettlementCenter">
import VoucherRecord from "./page/voucherRecord";
import Settlement from "./page/settlement";
import { checkPermi } from "@/utils/permission";
const activeTab = ref('0')
</script>
