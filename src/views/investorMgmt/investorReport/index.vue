<template>
    <div class="app-container" v-loading="loading">
        <div class="download-area">
            <el-button type="success" :loading="loading" @click="handleRefresh()">刷新</el-button>
            <el-button type="primary" :loading="loading" @click="handleDownload('全局导出')">全局导出</el-button>
        </div>
        <BatchRecovery :key="comKey" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <CommissionStatus :key="comKey" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <ProjectMgmt :key="comKey" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <InvestorEarn :key="comKey" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <DisposalReturn :key="comKey" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <ModeRecovery :key="comKey" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <AMCCost :key="comKey" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <DisposalCost :key="comKey" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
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
import { updateInvestmentReportApi } from '@/api/investorMgmt/investorReport';

const { proxy } = getCurrentInstance()
const comKey = ref(+new Date())
const backOption = ref([])
const investorOption = ref([])
const batchNumOption = ref([])
const loading = ref(false)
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

// 刷新
function handleRefresh() {
    if (!loading.value) {
        loading.value = true
        updateInvestmentReportApi({ taskDate: [] }).then(() => {
            proxy.$modal.msgSuccess('刷新成功！')
        }).finally(() => {
            loading.value = false
            comKey.value = +new Date()
        })
    }
}

function handleDownload(title, reportName) {
    proxy.$refs['DownloadDialogRef'].openDialog({ title, reportName })
}
</script>

<style lang="scss" scoped>
.download-area {
    position: fixed;
    top: 110px;
    right: 30px;
    z-index: 999;
}
</style>