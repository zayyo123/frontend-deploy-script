<template>
    <div class="app-container">
        <mainProcess :key="activeTab"  />
    </div>
</template>

<script setup name="StrategyIndex">
import mainProcess from './mainProcess.vue';

const activeTab = ref("0");
</script>

<style>

</style>