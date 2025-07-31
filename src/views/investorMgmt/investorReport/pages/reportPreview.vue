<template>
    <div>
        <div class="header" ref="headerRef">
            <el-button @click="toBack()">返回</el-button>
            <el-button type="primary" @click="ExportSavePdf(downloadFileName, +new Date())">导出PDF文件</el-button>
        </div>
        <div class="pl20 pr20" id="pdfCentent">
            <div v-if="queryParams.reportNameList.includes('批次回收率情况')">
                <div class="title">
                    <h3>批次回收率情况 <span>注：数据实时更新，每天23:00保存一份当天数据，每月底保存一份当月数据</span></h3>
                </div>
                <BatchRecoveryTable isDownload :queryParams="queryParams" />
            </div>
            <div v-if="queryParams.reportNameList.includes('委案情况报表')">
                <div class="title mt20">
                    <h3>委案情况报表 <span>注：数据每日23：00更新，每月底保存一份当月数据</span></h3>
                </div>
                <CommissionStatusInfo isDownload :queryParams="queryParams" />
            </div>
            <div v-if="queryParams.reportNameList.includes('项目经营表')">
                <div class="title mt20">
                    <h3>项目经营表 <span>注：数据实时更新，每天23:00保存一份当天数据，每月底保存一份当月数据</span></h3>
                </div>
                <ProjectMgmtInfo isDownload :queryParams="queryParams" />
            </div>
            <div v-if="queryParams.reportNameList.includes('投资人收益表')">
                <div class="title mt20">
                    <h3>投资人收益表 <span>注：数据实时更新，每天23:00保存一份当天数据，每月底保存一份当月数据</span></h3>
                </div>
                <InvestorEarnInfo isDownload :queryParams="queryParams" />
            </div>
            <div v-if="queryParams.reportNameList.includes('处置回款额')">
                <div class="title mt20">
                    <h3>处置回款额 <span>注：数据实时更新，每天23:00保存一份当天数据，每月底保存一份当月数据</span></h3>
                </div>
                <DisposalReturnInfo isDownload :queryParams="queryParams" />
            </div>
            <div v-if="queryParams.reportNameList.includes('各处置方式回收数据')">
                <div class="title mt20">
                    <h3>各处置方式回收数据 <span>注：数据实时更新，每天23:00保存一份当天数据，每月底保存一份当月数据</span></h3>
                </div>
                <ModeRecoveryInfo isDownload :queryParams="queryParams" />
            </div>
            <div v-if="queryParams.reportNameList.includes('AMC相关费用')">
                <div class="title mt20">
                    <h3>AMC相关费用 <span>注：数据实时更新，每天23:00保存一份当天数据，每月底保存一份当月数据</span></h3>
                </div>
                <AMCCostInfo isDownload :queryParams="queryParams" />
            </div>
            <div v-if="queryParams.reportNameList.includes('处置费用')">
                <div class="title mt20">
                    <h3>处置费用 <span>注：数据实时更新，每天23:00保存一份当天数据，每月底保存一份当月数据</span></h3>
                </div>
                <DisposalCostInfo isDownload :queryParams="queryParams" />
            </div>
        </div>
    </div>
</template>

<script setup>
import AMCCostInfo from '../components/AMCCostInfo';
import BatchRecoveryTable from '../components/batchRecoveryTable';
import DisposalCostInfo from '../components/disposalCostInfo';
import DisposalReturnInfo from '../components/disposalReturnInfo';
import InvestorEarnInfo from '../components/investorEarnInfo';
import ModeRecoveryInfo from '../components/modeRecoveryInfo';
import ProjectMgmtInfo from '../components/projectMgmtInfo';
import CommissionStatusInfo from '../components/commissionStatusInfo';
const { proxy } = getCurrentInstance()
const route = useRoute()
const queryParams = ref({ reportNameList: [] })
const downloadFileName = ref('')
onMounted(() => {
    queryParams.value = JSON.parse(sessionStorage.getItem('reportPreview'))
    downloadFileName.value = queryParams.value.downloadFileName
    window.addEventListener("scroll", roll);
});
onUnmounted(() => {
    window.removeEventListener("scroll", roll);
});

function roll() {
    if (document.documentElement.scrollTop >= 66) {
        proxy.$refs["headerRef"].classList.add("fixed-shadow");
    } else {
        proxy.$refs["headerRef"].classList.remove("fixed-shadow");
    }
}

function toBack() {
    proxy.$tab.closeOpenPage({ path: route.query.path });
}
</script>

<style lang="scss" scoped>
.fixed-shadow {
    position: fixed;
    width: 100%;
    top: 0;
    left: 200px;
    z-index: 999;
    background-color: #fff;
    box-shadow: 1px 3px 3px 0px #f0ebeb94;
}

.title {
    position: relative;
    padding: 10px 20px 10px 30px;
    margin-bottom: 20px;
    background-color: #f9f9f9;

    h3 {
        display: flex;
        font-size: 24px;
        font-weight: bold;
        align-items: center;
        color: #027db4;

        span {
            font-size: 12px;
            font-weight: normal;
            margin-left: 10px;
            color: #666;
        }
    }

    &::before {
        position: absolute;
        content: '';
        width: 14px;
        height: 14px;
        left: 10px;
        border-radius: 50%;
        background-color: #027db4;
    }
}

.header {
    padding: 20px;
}
</style>