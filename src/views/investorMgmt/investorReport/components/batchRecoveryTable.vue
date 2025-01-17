<template>
    <div>
        <table v-loading="loading">
            <tbody>
                <tr>
                    <td class="table-title" :colspan="12">资产包收购情况</td>
                </tr>
                <tr>
                    <td :colspan="3">
                        <span class="label">未偿本金（单位：元）</span>
                        <span class="value">{{ setNumberToFixed(form?.recoveryData?.outstandingPrincipal || 0) }}</span>
                    </td>
                    <td :colspan="3">
                        <span class="label">债项数量</span>
                        <span class="value">{{ form?.recoveryData?.numberOfDebts }}</span>
                    </td>
                    <td :colspan="3">
                        <span class="label">借款人户数</span>
                        <span class="value">{{ form?.recoveryData?.numberOfBorrowers }}</span>
                    </td>
                    <td :colspan="3">
                        <span class="label">户均本金（单位：元）</span>
                        <span class="value">
                            {{ setNumberToFixed(form?.recoveryData?.principalPerHousehold || 0) }}</span>
                    </td>
                </tr>
                <tr>
                    <td class="table-title" :colspan="12">资产包回收情况统计</td>
                </tr>
                <tr>
                    <td :colspan="4">
                        <span class="label">投资金额（单位：元）</span>
                        <span class="value">
                            <span v-if="!isEdit">
                                {{ setNumberToFixed(form.recoveryData.theAmountInvested || 0) }}</span>
                            <InputNum v-else v-model="form.recoveryData.theAmountInvested" clearable
                                placeholder="请输入投资金额（单位：元）" style="width:120px;" />
                        </span>
                    </td>
                    <td :colspan="4">
                        <span class="label">累计投资本金回收额（单位：元）</span>
                        <span class="value">
                            <span v-if="!isEdit">{{
                                setNumberToFixed(form.recoveryData.cumulativeReturnOnPrincipalInvested || 0) }}</span>
                            <InputNum v-else v-model="form.recoveryData.cumulativeReturnOnPrincipalInvested" clearable
                                placeholder="请输入累计投资本金回收额（单位：元）" style="width:120px;" />
                        </span>
                    </td>
                    <td :colspan="4">
                        <span class="label">回收率</span>
                        <span class="value">{{ (form?.recoveryData?.recovery || 0).toFixed(3) }}%</span>
                    </td>
                </tr>
                <tr>
                    <td :colspan="4">
                        <span class="label">本年已实现回收金额（单位：元）</span>
                        <span class="value">
                            <span>{{ setNumberToFixed(form?.recoveryData?.amountOfRecovery || 0) }}</span>
                        </span>
                    </td>
                    <td :colspan="4">
                        <span class="label">本年回收目标（单位：元）</span>
                        <span class="value">
                            <span v-if="!isEdit">
                                {{ setNumberToFixed(form.recoveryData.recyclingTargets || 0) }}</span>
                            <InputNum v-else v-model="form.recoveryData.recyclingTargets" clearable
                                placeholder="请输入本年回收目标（单位：元）" style="width:120px;" />
                        </span>
                    </td>
                    <td :colspan="4">
                        <span class="label">本年回收目标达成率</span>
                        <span class="value">
                            {{ (form?.recoveryData?.recyclingTargetsRates || 0).toFixed(3) }}%
                        </span>
                    </td>
                </tr>
                <tr>
                    <td :colspan="12" style="padding:0;">
                        <div class="two-sided-layout">
                            <div class="left">年月</div>
                            <div class="right pr5">
                                <div class="td-top-list">
                                    <div class="td-top-item" style="width:30%;">本月月初数据</div>
                                    <div class="td-top-item" style="flex:1;">本月回收情况</div>
                                    <div class="td-top-item" style="width:20%;">目标达成情况</div>
                                </div>
                                <div class="td-bottom-list">
                                    <div class="td-bottom-item">本月初委案笔数</div>
                                    <div class="td-bottom-item">本月初委案户数</div>
                                    <div class="td-bottom-item">剩余本金（单位：元）</div>
                                    <div class="td-bottom-item">本月委案笔数</div>
                                    <div class="td-bottom-item">本月委案户数</div>
                                    <div class="td-bottom-item">委案本金比例</div>
                                    <div class="td-bottom-item">本月回款额（单位：元）</div>
                                    <div class="td-bottom-item">本月委案本金回收率</div>
                                    <div class="td-bottom-item">本月目标（单位：元）</div>
                                    <div class="td-bottom-item">本月目标达成率</div>
                                </div>
                            </div>
                        </div>
                        <div :class="`table-tr-list ${isDownload ? '' : 'roll'}`">
                            <div class="table-tr" v-for="(v, i) in dataList || []" :key="i">
                                <div class="table-td" style="width: 100px;">{{ v.timeForDataStatistics }}</div>
                                <div class="table-td">
                                    <div v-if="!v.isFundsDto || !isEdit">
                                        {{ v.commissionedCasesBeginMonth }}
                                    </div>
                                    <InputNum v-model="v.commissionedCasesBeginMonth" clearable
                                        placeholder="请输入本月目标（单位：元）" v-else style="width:80%;" />
                                </div>
                                <div class="table-td">
                                    <div v-if="!v.isFundsDto || !isEdit">
                                        {{ v.commissionedHouseholdsBeginMonth }}
                                    </div>
                                    <InputNum v-model="v.commissionedHouseholdsBeginMonth" clearable
                                        placeholder="请输入本月目标（单位：元）" v-else style="width:80%;" />
                                </div>
                                <div class="table-td">
                                    <div v-if="!v.isFundsDto || !isEdit">
                                        {{ setNumberToFixed(v.remainingPrincipal) }}
                                    </div>
                                    <InputNum v-model="v.remainingPrincipal" clearable placeholder="请输入本月目标（单位：元）"
                                        v-else style="width:80%;" />
                                </div>
                                <div class="table-td">
                                    <div v-if="!v.isFundsDto || !isEdit">
                                        {{ v.commissionedCasesThisMonth }}
                                    </div>
                                    <InputNum v-model="v.commissionedCasesThisMonth" clearable
                                        placeholder="请输入本月目标（单位：元）" v-else style="width:80%;" />
                                </div>
                                <div class="table-td">
                                    <div v-if="!v.isFundsDto || !isEdit">
                                        {{ v.commissionedHouseholdsThisMonth }}
                                    </div>
                                    <InputNum v-model="v.commissionedHouseholdsThisMonth" clearable
                                        placeholder="请输入本月目标（单位：元）" v-else style="width:80%;" />
                                </div>
                                <div class="table-td">
                                    <div v-if="!v.isFundsDto || !isEdit">
                                        {{ v.commissionedPrincipalProportion }}
                                    </div>
                                    <InputNum v-model="v.commissionedPrincipalProportion" clearable
                                        placeholder="请输入本月目标（单位：元）" v-else style="width:80%;" />
                                </div>
                                <div class="table-td">
                                    <div v-if="!v.isFundsDto || !isEdit">
                                        {{ setNumberToFixed(v.repaymentThisMonth) }}
                                    </div>
                                    <InputNum v-model="v.repaymentThisMonth" clearable placeholder="请输入本月目标（单位：元）"
                                        v-else style="width:80%;" />
                                </div>
                                <div class="table-td">{{ (v.commissionedPrincipalRecoveryThisMonth || 0).toFixed(3) }}%
                                </div>
                                <div class="table-td">
                                    <div v-if="!isEdit">
                                        {{ v.goalOfTheMonth != null ? setNumberToFixed(v.goalOfTheMonth) : '' }}
                                    </div>
                                    <InputNum v-model="v.goalOfTheMonth" clearable placeholder="请输入本月目标（单位：元）" v-else
                                        style="width:80%;" />
                                </div>
                                <div class="table-td">{{ (v.achievementRateOfThisMonthTarget || 0).toFixed(3) }}%
                                </div>
                            </div>
                        </div>
                        <div class="table-tr">
                            <div class="table-td total-conversion-info" style="width: 100px;">{{
                                totalConversionInfo.timeForDataStatistics }}
                            </div>
                            <div class="table-td total-conversion-info">{{
                                totalConversionInfo.commissionedCasesBeginMonth }}</div>
                            <div class="table-td total-conversion-info">{{
                                totalConversionInfo.commissionedHouseholdsBeginMonth }}</div>
                            <div class="table-td total-conversion-info">{{
                                setNumberToFixed(totalConversionInfo.remainingPrincipal || 0) }}
                            </div>
                            <div class="table-td total-conversion-info">{{
                                totalConversionInfo.commissionedCasesThisMonth }}</div>
                            <div class="table-td total-conversion-info">{{
                                totalConversionInfo.commissionedHouseholdsThisMonth }}</div>
                            <div class="table-td total-conversion-info">{{
                                totalConversionInfo.commissionedPrincipalProportion }}</div>
                            <div class="table-td total-conversion-info">{{
                                setNumberToFixed(totalConversionInfo.repaymentThisMonth || 0) }}
                            </div>
                            <div class="table-td total-conversion-info">{{
                                (totalConversionInfo.commissionedPrincipalRecoveryThisMonth || 0).toFixed(3) }}%</div>
                            <div class="table-td total-conversion-info">{{
                                setNumberToFixed(totalConversionInfo.goalOfTheMonth || 0) }}
                            </div>
                            <div class="table-td total-conversion-info">{{
                                (totalConversionInfo.achievementRateOfThisMonthTarget ||
                                    0).toFixed(3) }}%
                            </div>
                        </div>
                    </td>
                </tr>
            </tbody>
        </table>
        <div class="text-right mt10 mb10" v-if="!isDownload">
            <el-button type="primary" v-if="isEdit" v-loading="loading" @click="submit">确认</el-button>
            <el-button type="primary" v-loading="loading" @click="isEdit = !isEdit">
                {{ `${isEdit ? '取消' : '修改'}` }} </el-button>
        </div>
        <Line class="mt10" :dataInfo="dataInfo" id="batchRecoveryTable" yAxisUnit="%" trigger :key="dataInfo"
            title="回收率对比" />
    </div>
</template>

<script setup>
import Line from '../echarts/Line';
import { selectBatchRecoveryApi } from '@/api/investorMgmt/investorReport';
import { setNumberToFixedThree } from '@/utils/common';
import { updateBatchRecoveryRateApi } from '@/api/investorMgmt/investorReport';
import { setNumberToFixed } from '@/utils/common';

const { proxy } = getCurrentInstance()
const props = defineProps({
    queryParams: { type: Object, default: {} },
    isDownload: { type: Boolean, default: false }
})
const rangFiles = ["date"];
const form = ref({
    recoveryData: {}
})
const isEdit = ref(false)
const dataList = ref([])
const dataInfo = ref([])
const loading = ref(false)
const totalConversionInfo = ref({})
// 确定修改
function submit() {
    const reqForm = { ...JSON.parse(JSON.stringify(form.value.recoveryData)), ...props.queryParams, goalOfTheMonthList: dataList.value }
    if (!reqForm.packageNameList || reqForm.packageNameList.length != 1) {
        proxy.$modal.msgWarning('请选择一个资产包！')
        return false
    }

    updateBatchRecoveryRateApi(reqForm).then(() => {
        proxy.$modal.msgSuccess('操作成功！')
        getList()
        isEdit.value = false
    })
}

function inputRestrict(val, formObj, filedName, len = 2, regType = 0) {
    const regTypeInfo = { 0: /[^(0-9.)]/g, 1: /[^0-9]/g }
    formObj[filedName] = val.replace(regTypeInfo[regType], '')

    const decimalsIndex = val.indexOf('.')
    if (decimalsIndex > -1) {
        const decimals = val.slice(decimalsIndex)
        if (decimals.length > 3) {
            formObj[filedName] = (+val).toFixed(len)
        }
    }
}

getList()
function getList() {
    const reqForm = proxy.addFieldsRange(props.queryParams, rangFiles)
    loading.value = true
    selectBatchRecoveryApi(reqForm).then(res => {
        form.value = res.data
        let timeForDataStatistics = '债转合计'
        let commissionedCasesBeginMonth = 0
        let commissionedHouseholdsBeginMonth = 0
        let remainingPrincipal = 0
        let commissionedCasesThisMonth = 0
        let commissionedHouseholdsThisMonth = 0
        let commissionedPrincipalProportion = 0
        let repaymentThisMonth = 0
        let commissionedPrincipalRecoveryThisMonth = 0
        let goalOfTheMonth = 0
        let achievementRateOfThisMonthTarget = 0
        res.data?.monthlyDataList.forEach(v => {
            if (v.timeForDataStatistics == '过渡期') {
                v.isFundsDto = true
            }
            commissionedCasesBeginMonth += v.commissionedCasesBeginMonth || 0
            commissionedHouseholdsBeginMonth += v.commissionedHouseholdsBeginMonth || 0
            remainingPrincipal += v.remainingPrincipal || 0
            commissionedCasesThisMonth += v.commissionedCasesThisMonth || 0
            commissionedHouseholdsThisMonth += v.commissionedHouseholdsThisMonth || 0
            commissionedPrincipalProportion += v.commissionedPrincipalProportion || 0
            repaymentThisMonth += v.repaymentThisMonth || 0
            commissionedPrincipalRecoveryThisMonth += v.commissionedPrincipalRecoveryThisMonth || 0
            goalOfTheMonth += v.goalOfTheMonth || 0
            achievementRateOfThisMonthTarget += v.achievementRateOfThisMonthTarget || 0
        })
        dataList.value = JSON.parse(JSON.stringify(res.data?.monthlyDataList))
        totalConversionInfo.value = {
            timeForDataStatistics,
            commissionedCasesBeginMonth,
            commissionedHouseholdsBeginMonth,
            remainingPrincipal,
            commissionedCasesThisMonth,
            commissionedHouseholdsThisMonth,
            commissionedPrincipalProportion,
            repaymentThisMonth,
            commissionedPrincipalRecoveryThisMonth,
            goalOfTheMonth,
            thisMonth: false,
            achievementRateOfThisMonthTarget,
        }
        getData(res.data?.monthlyDataList)
    }).finally(() => loading.value = false)
}

function getData(dataList) {
    const xAxisData = []
    const serieData = []
    const legendData = ['预计回款率', '实际回款率']
    const serieObj = {
        '预计回款率': {
            name: '预计回款率',
            type: 'line',
            smooth: true,
            data: []
        },
        '实际回款率': {
            name: '实际回款率',
            type: 'line',
            smooth: true,
            data: []
        },
    }
    let maxValue = 0
    for (let i = dataList.length - 1; i >= 0; i--) {
        const v = dataList[i]
        xAxisData.push(v.timeForDataStatistics)
        const commissionedPrincipalRecoveryThisMonth = v.commissionedPrincipalRecoveryThisMonth || 0
        const estimatedRecoveryRates = v.estimatedRecoveryRates || 0
        maxValue = Math.max(maxValue, commissionedPrincipalRecoveryThisMonth, estimatedRecoveryRates)
        serieObj['预计回款率'].data.push((estimatedRecoveryRates || 0).toFixed(2))
        serieObj['实际回款率'].data.push((commissionedPrincipalRecoveryThisMonth || 0).toFixed(2))
    }
    for (const key in serieObj) {
        if (Object.prototype.hasOwnProperty.call(serieObj, key)) {
            serieData.push(serieObj[key])
        }
    }
    maxValue = maxValue.toFixed(2)
    dataInfo.value = { xAxisData, serieData, legendData, maxValue }
}

defineExpose({ getList })
</script>


<style lang="scss" scoped>
.two-sided-layout {
    border-bottom: 1px solid #f3f3f3;
}

table {
    width: 100%;
    border: 1px solid #e3e3e3;
    font-size: 14px;

    .table-title {
        padding: 15px 0;
        text-align: center;
        background-color: #f3f3f3;
    }

    tr {
        td {
            border-right: 1px solid #f3f3f3;
            border-bottom: 1px solid #f3f3f3;

            &:last-of-type {
                border-right: none;
            }

            span {
                padding: 15px 0;
                padding-left: 10px;
                display: inline-block;
            }

            .label {
                width: 60%;
                border-right: 1px solid #e3e3e3;
            }

            .value {
                width: 40%;
            }

            .two-sided-layout {
                text-align: center;

                .left {
                    width: 100px;
                    height: 100%;

                }

                .right {
                    border-left: 1px solid #e3e3e3;
                    width: calc(100% - 100px);
                }
            }

            .td-top-list {
                border-bottom: 1px solid #e3e3e3;
            }

            .td-bottom-list {
                &>div {
                    flex: 1;
                }
            }

            .td-top-list,
            .td-bottom-list {
                display: flex;

                &>div {
                    padding: 15px 0;
                    border-right: 1px solid #e3e3e3;
                }
            }
        }
    }

    .td-top-item {
        color: #fff;
        background-color: #409eff;
    }
}

.roll {
    max-height: 350px;
    overflow: auto;
}

.table-tr {
    display: flex;

    .total-conversion-info {
        color: #fff;
        background-color: #4d78cc;
    }

    .table-td {
        height: 44px;
        display: flex;
        padding: 15px 0;
        align-items: center;
        justify-content: center;
        border-top: 1px solid #e3e3e3;

        &:nth-of-type(n + 2) {
            flex: 1;
            border-left: 1px solid #e3e3e3;
        }
    }

}

.pr5 {
    padding-right: 5px;
}
</style>