<template>
    <div>
        <div class="cur-time">{{ getCurTime() }}</div>
        <el-table v-loading="loading" :data="dataList" :max-height="`${isDownload ? 'auto' : '350px'}`">
            <el-table-column align="center" prop="packageName" label="资产包名称" />
            <el-table-column align="center" prop="redemptionOrder" label="兑付顺序" />
            <el-table-column align="center" prop="investorName" label="投资方名称" />
            <el-table-column align="center" prop="theAmountInvested" label="投资金额(单位：元)">
                <template #default="{ row }">
                    <div>
                        <span v-if="isDownload">{{ row.theAmountInvested }}</span>
                        <el-input clearable @input="val => inputRestrict(val, row, 'theAmountInvested')"
                            v-if="!isDownload" type="number" v-model="row.theAmountInvested"
                            placeholder="请输入投资金额(单位：元)" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" label="已回收金额(单位：元)">
                <template #default="{ row }">
                    <div>
                        <span v-if="isDownload">{{ row.theAmountRecovered }}</span>
                        <el-input clearable @input="val => inputRestrict(val, row, 'theAmountRecovered')"
                            v-if="!isDownload" type="number" v-model="row.theAmountRecovered"
                            placeholder="请输入已回收金额(单位：元)" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" label="已实现收益(单位：元)">
                <template #default="{ row }">
                    <div>
                        <span v-if="isDownload">{{ row.realizedGains }}</span>
                        <el-input clearable @input="val => inputRestrict(val, row, 'realizedGains')" v-if="!isDownload"
                            type="number" v-model="row.realizedGains" placeholder="请输入已实现收益(单位：元)" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" label="已收取管理费(单位：元)">
                <template #default="{ row }">
                    <div>
                        <span v-if="isDownload">{{ row.managementFee }}</span>
                        <el-input clearable @input="val => inputRestrict(val, row, 'managementFee')" v-if="!isDownload"
                            type="number" v-model="row.managementFee" placeholder="请输入已收取管理费(单位：元)" />
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <div class="text-right mt10 mb10">
            <el-button v-if="!isDownload" type="primary" v-loading="loading" @click="edit">修改</el-button>
        </div>
        <!-- <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" /> -->
        <div class="two-sided-layout">
            <div class="progress-list" style="width:50%">
                <Progress v-for="(v, i) in progressList" :key="i" :info="v" />
            </div>
            <Pie style="width:50%" trigger yAxisUnit="%" :dataInfo="pieInfo" :key="pieInfo" title="各投资人投资回收占比"
                id="investorEarnInfo-pie" />
        </div>
    </div>
</template>

<script setup>
import { selectInvestorReturnsApi, updateInvestorReturnsApi } from '@/api/investorMgmt/investorReport';
import Pie from '../echarts/Pie';
import Line from '../echarts/Line';
import Progress from '../echarts/Progress';
const { proxy } = getCurrentInstance()
const props = defineProps({
    queryParams: { type: Object, default: {} },
    isDownload: { type: Boolean, default: false }
})
const rangFiles = ["date"];
const dataList = ref([])
const pieInfo = ref({})
const progressList = ref([])
const loading = ref(false)
const total = ref(0)
// 确定修改
function edit() {
    const reqForm = { aggregateDataList: dataList.value, ...props.queryParams }
    if (!reqForm.packageNameList || reqForm.packageNameList.length != 1) {
        proxy.$modal.msgWarning('请选择一个资产包！')
        return false
    }
    updateInvestorReturnsApi(reqForm).then(res => {
        proxy.$modal.msgSuccess('操作成功！')
        getList()
    })
}
function inputRestrict(val, formObj, filedName, len = 2) {
    formObj[filedName] = val.replace(/[a-zA-Z]/g, '')
    formObj[filedName] = val.replaceAll('-', '')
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
    selectInvestorReturnsApi(reqForm).then(res => {
        dataList.value = res.data.aggregateDataList
        getDataPie(res.data.aggregateDataList)
        getDataProgress(res.data.aggregateDataList)
    }).finally(() => loading.value = false)
}

function getDataProgress(dataList) {
    const seriesObj = {}
    progressList.value = []
    dataList.forEach((v, i) => {
        if (Object.prototype.hasOwnProperty.call(seriesObj, v.investorName)) {
            seriesObj[v.investorName].theAmountInvested += v.theAmountInvested || 0
            seriesObj[v.investorName].theAmountRecovered += v.theAmountRecovered || 0
            seriesObj[v.investorName].realizedGains += v.realizedGains || 0
            seriesObj[v.investorName].managementFee += v.managementFee || 0
        } else {
            seriesObj[v.investorName] = {
                name: v.investorName,
                color: getRandomColor(),
                theAmountInvested: v.theAmountInvested || 0,
                theAmountRecovered: v.theAmountRecovered || 0,
                realizedGains: v.realizedGains || 0,
                managementFee: v.managementFee || 0,
            }
        }
    })
    for (const key in seriesObj) {
        if (Object.prototype.hasOwnProperty.call(seriesObj, key)) {
            progressList.value.push(seriesObj[key])
        }
    }
}
function getRandomColor() {
    var r = Math.floor(Math.random() * 256);
    var g = Math.floor(Math.random() * 256);
    var b = Math.floor(Math.random() * 256);
    return "rgb(" + r + "," + g + "," + b + ")";
}
function getDataPie(dataList) {
    const xAxisData = []
    const seriesData = []
    const legendData = []
    const seriesObj = {}
    dataList.forEach(v => {
        const theAmountRecovered = v.theAmountRecovered || 0
        const theAmountInvested = v.theAmountInvested || 1
        if (Object.prototype.hasOwnProperty.call(seriesObj, v.investorName)) {
            seriesObj[v.investorName] += (theAmountRecovered / theAmountInvested * 100)
        } else {
            seriesObj[v.investorName] = (theAmountRecovered / theAmountInvested * 100)
        }
    })
    for (const key in seriesObj) {
        if (Object.prototype.hasOwnProperty.call(seriesObj, key)) {
            seriesData.push({ value: seriesObj[key], name: key })
        }
    }
    pieInfo.value = { xAxisData, seriesData, legendData }
}
function getCurTime() {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    return `${year}-${month}`
}
defineExpose({ getList })
</script>


<style lang="scss" scoped></style>