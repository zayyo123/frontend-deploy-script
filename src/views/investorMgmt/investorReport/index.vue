<template>
    <div class="app-container">
        <BatchRecovery :backOption="backOption" :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <ProjectMgmt :backOption="backOption" :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <InvestorEarn :backOption="backOption" :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <DisposalReturn :backOption="backOption" :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <ModeRecovery :backOption="backOption" :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <AMCCost :backOption="backOption" :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <DisposalCost :backOption="backOption" :investorOption="investorOption" :batchNumOption="batchNumOption" />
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
import { getInvestorConfigApi } from '@/api/options';
import { getPackName } from "@/api/assets/asset/asset";
import { getEntrustingCaseBatchNums } from "@/api/assets/casemanage";
const backOption = ref([])
const investorOption = ref([])
const batchNumOption = ref([])
//获取资产包
function getPackList() {
    getPackName().then((res) => {
        backOption.value = res.data;
    });
}
getPackList();
//获取投资人
getInvestorConfigFun()
function getInvestorConfigFun() {
    getInvestorConfigApi().then((res) => {
        investorOption.value = res.data;
    });
}
//获取投资人
getEntrustingCaseBatchNumFun()
function getEntrustingCaseBatchNumFun() {
    getEntrustingCaseBatchNums().then((res) => {
        batchNumOption.value = res.data;
    });
}
</script>

<style lang="scss" scoped></style>