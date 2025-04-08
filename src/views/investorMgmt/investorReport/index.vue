<template>
    <div class="app-container">
        <BatchRecovery :handleDownload="handleDownload" :backOption="backOption" :investorOption="investorOption"
            :batchNumOption="batchNumOption" />
        <CommissionStatus :handleDownload="handleDownload" :backOption="backOption" :investorOption="investorOption"
            :batchNumOption="batchNumOption" />
        <ProjectMgmt :handleDownload="handleDownload" :backOption="backOption" :investorOption="investorOption"
            :batchNumOption="batchNumOption" />
        <InvestorEarn :handleDownload="handleDownload" :backOption="backOption" :investorOption="investorOption"
            :batchNumOption="batchNumOption" />
        <DisposalReturn :handleDownload="handleDownload" :backOption="backOption" :investorOption="investorOption"
            :batchNumOption="batchNumOption" />
        <ModeRecovery :handleDownload="handleDownload" :backOption="backOption" :investorOption="investorOption"
            :batchNumOption="batchNumOption" />
        <AMCCost :handleDownload="handleDownload" :backOption="backOption" :investorOption="investorOption"
            :batchNumOption="batchNumOption" />
        <DisposalCost :handleDownload="handleDownload" :backOption="backOption" :investorOption="investorOption"
            :batchNumOption="batchNumOption" />
        <DownloadDialog ref="DownloadDialogRef" />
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
import CommissionStatus from './areaCom/commissionStatus';
import DownloadDialog from './dialog/downloadDialog';
import { getInvestorConfigApi, getManageAndBatchApi } from '@/api/options';
import { getPackName } from "@/api/assets/asset/asset";
import { getEntrustingCaseBatchNums } from "@/api/assets/casemanage";

const { proxy } = getCurrentInstance()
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
    getManageAndBatchApi().then((res) => {
        batchNumOption.value = res.data;
    });
}

function handleDownload(title, reportName) {
    proxy.$refs['DownloadDialogRef'].openDialog({ title, reportName })
}
</script>

<style lang="scss" scoped></style>