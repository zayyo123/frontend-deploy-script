<template>
    <div class="app-container">
        <BatchRecovery />
        <ProjectMgmt />
        <InvestorEarn />
        <DisposalReturn />
        <ModeRecovery />
        <AMCCost />
        <DisposalCost />
    </div>
</template>

<script setup name="InvestorReport">
import BatchRecovery from './areaCom/batchRecovery';
import AMCCost from './areaCom/AMCCost';
import DisposalCost from './areaCom/disposalCost';
import DisposalReturn from './areaCom/disposalReturn';
import InvestorEarn from './areaCom/investorEarn';
import ModeRecovery from './areaCom/modeRecovery';
import ProjectMgmt from './areaCom/projectMgmt';
</script>

<style lang="scss" scoped></style>