<template>
    <div class="app-container" v-loading="loading">
        <div class="download-area" ref="downloadAreaRef">
            <el-button type="success" :loading="loading" @click="handleRefresh()">刷新</el-button>
            <el-button type="primary" :loading="loading" @click="handleDownload('全局导出')">全局导出</el-button>
        </div>
        <BatchRecovery ref="BatchRecoveryRef" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <CommissionStatus ref="CommissionStatusRef" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <ProjectMgmt ref="ProjectMgmtRef" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <InvestorEarn ref="InvestorEarnRef" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <DisposalReturn ref="DisposalReturnRef" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <ModeRecovery ref="ModeRecoveryRef" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <AMCCost ref="AMCCostRef" :handleDownload="handleDownload" :backOption="backOption"
            :investorOption="investorOption" :batchNumOption="batchNumOption" />
        <DisposalCost ref="DisposalCostRef" :handleDownload="handleDownload" :backOption="backOption"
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
        const domArr = [proxy.$refs['BatchRecoveryRef'], proxy.$refs['CommissionStatusRef'], proxy.$refs['ProjectMgmtRef'], proxy.$refs['InvestorEarnRef'], proxy.$refs['DisposalReturnRef'], proxy.$refs['ModeRecoveryRef'], proxy.$refs['AMCCostRef'], proxy.$refs['DisposalCostRef'],]
        const taskDate = []
        domArr.forEach(v => {
            if (v.queryParams.date) {
                taskDate.push({ date1: v.queryParams.date[0], date2: v.queryParams.date[1] })
            }
        })
        updateInvestmentReportApi({ taskDate }).then(() => {
            proxy.$modal.msgSuccess('刷新成功！')
            domArr.forEach(v => {
                v.handleQuery()
            })
        }).finally(() => loading.value = false)
    }
}

function handleDownload(title, reportName) {
    proxy.$refs['DownloadDialogRef'].openDialog({ title, reportName })
}
onMounted(() => {
    window.addEventListener('scroll', pageScroll)
})
onUnmounted(() => {
    window.removeEventListener('scroll', pageScroll)
})
function pageScroll(e) {
    if (window.pageYOffset > 88) {
        proxy.$refs['downloadAreaRef'].style.top = '10px'
    } else {
        proxy.$refs['downloadAreaRef'].style.top = '110px'
    }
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