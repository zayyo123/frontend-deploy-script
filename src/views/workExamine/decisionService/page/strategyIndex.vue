<template>
    <div class="app-container">
        <el-tabs v-model="activeTab" class="demo-tabs">
            <el-tab-pane label="概述" name="0"></el-tab-pane>
            <el-tab-pane label="主流程" name="1"></el-tab-pane>
        </el-tabs>
        <strategyDetails :key="activeTab" v-if="activeTab == '0'" />
        <mainProcess :key="activeTab" v-else-if="activeTab == '1'" />
    </div>
</template>

<script setup name="StrategyIndex">
import strategyDetails from './strategyDetails.vue';
import mainProcess from './mainProcess.vue';

const activeTab = ref("0");
</script>

<style>

</style>