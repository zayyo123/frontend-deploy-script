<template>
    <div>
        <!-- <div> {{ getCurTime() }}</div> -->
        <el-table v-loading="loading" :data="dataList" :max-height="`${isDownload ? 'auto' : '350px'}`">
            <el-table-column align="center" prop="date" label="日期" />
            <el-table-column align="center" prop="theAmountRecovered" label="当月实际入账金额(单位：元)">
                <template #default="{ row }">
                    <div>
                        <span v-if="!row.isFundsDto || !isEdit">
                            {{ row.theAmountRecovered != null ? setNumberToFixed(row.theAmountRecovered || 0) : '' }}
                        </span>
                        <InputNum v-if="row.isFundsDto && isEdit" v-model="row.theAmountRecovered" clearable
                            placeholder="请输入当月实际入账金额(单位：元)" style="width:90%;"
                            @change="val => handleChangeInput(val, 'theAmountRecovered')" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="theAmountCredited" label="当月实际结算金额(单位：元)">
                <template #default="{ row }">
                    <div>
                        <span v-if="!row.isFundsDto || !isEdit">
                            {{ row.theAmountCredited != null ? setNumberToFixed(row.theAmountCredited || 0) : '' }}
                        </span>
                        <InputNum v-if="row.isFundsDto && isEdit" v-model="row.theAmountCredited" clearable
                            placeholder="请输入当月实际结算金额(单位：元)" style="width:90%;"
                            @change="val => handleChangeInput(val, 'theAmountCredited')" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="unaccountedAmount" label="当月未归属金额(单位：元)">
                <template #default="{ row }">
                    <div>
                        <span v-if="!row.isFundsDto || !isEdit">
                            {{ row.unaccountedAmount != null ? setNumberToFixed(row.unaccountedAmount || 0) : '' }}
                        </span>
                        <InputNum v-if="row.isFundsDto && isEdit" v-model="row.unaccountedAmount" clearable
                            placeholder="请输入当月未归属金额(单位：元)" @change="val => handleChangeInput(val, 'officialFees')"
                            style="width:90%;" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="principalRecoveryRate" label="本金回收率%">
                <template #default="{ row }">
                    <div>
                        <span>
                            {{ (row.principalRecoveryRate || 0).toFixed(3) }}%
                        </span>
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <div class="text-right mt10 mb10" v-if="!isDownload">
            <el-button type="primary" v-if="isEdit" v-loading="loading" @click="submit">确认</el-button>
            <el-button type="primary" v-loading="loading" @click="updateCancel('取消')">
                {{ `${isEdit ? '取消' : '修改'}` }} </el-button>
        </div>
        <div class="two-sided-layout">
            <Bar title="" style="width: 50%;" :dataInfo="barInfo" :key="barInfo" />
            <Line title="" style="width: 50%;" id="disposalReturnInfo-line" :boundaryGap="false" :dataInfo="lineInfo"
                :key="lineInfo" />
        </div>
    </div>
</template>

<script setup>
import * as echarts from 'echarts';
import { selectDisposalRecoveredApi, updateDisposalRecoveredApi } from '@/api/investorMgmt/investorReport';
import Bar from '../echarts/Bar';
import Line from '../echarts/Line';
import { setNumberToFixed } from '@/utils/common';
const { proxy } = getCurrentInstance()
const props = defineProps({
    queryParams: { type: Object, default: {} },
    isDownload: { type: Boolean, default: false }
})
const rangFiles = ["date"];
const dataList = ref([])
const loading = ref(false)
const isEdit = ref(false)
const barInfo = ref({})
const lineInfo = ref({})
const fundsDtoInfo = ref({}) // 过渡期数据

// 确定修改
function submit() {
    const reqForm = { fundsDto: { ...JSON.parse(JSON.stringify(fundsDtoInfo.value)), date: '过渡期' }, ...props.queryParams }
    if (!reqForm.packageNameList || reqForm.packageNameList.length != 1) {
        proxy.$modal.msgWarning('请选择一个资产包！')
        return false
    }
    reqForm.fundsDto.principalRecoveryRate = ((+reqForm.fundsDto.theAmountRecovered || 0) / (+reqForm.fundsDto.residualPrincipal || 1)).toFixed(2)
    updateDisposalRecoveredApi(reqForm).then(res => {
        proxy.$modal.msgSuccess('操作成功！')
        getList()
        isEdit.value = false
    })
}
// 获取数据
function handleChangeInput(val, filedName) {
    fundsDtoInfo.value[filedName] = val
}

function updateCancel(type) {
    isEdit.value = !isEdit.value
    if (type == '取消') {
        getList()
    }
}
getList()
function getList() {
    const reqForm = proxy.addFieldsRange(props.queryParams, rangFiles)
    loading.value = true
    selectDisposalRecoveredApi(reqForm).then(res => {
        let theAmountRecovered = 0
        let theAmountCredited = 0
        let unaccountedAmount = 0
        let principalRecoveryRate = 0
        res.data.fundsDtoList.forEach((v) => {
            theAmountRecovered += v.theAmountRecovered || 0
            theAmountCredited += v.theAmountCredited || 0
            unaccountedAmount += v.unaccountedAmount || 0
            principalRecoveryRate += v.principalRecoveryRate || 0
            if (v.date == '过渡期') {
                v.isFundsDto = true
                fundsDtoInfo.value = v
            }
        })
        const totalInfo = { date: '合计', theAmountRecovered, theAmountCredited, unaccountedAmount, principalRecoveryRate }
        dataList.value = [...res.data.fundsDtoList, totalInfo]
        getDataBar(res.data.fundsDtoList)
        getDataLine(res.data.fundsDtoList)
    }).finally(() => loading.value = false)
}

function getDataLine(dataList) {
    const investorReturnsDtoList = [
        { "date": "2025-04-08", "amountOfRefund": 3232 },
        { "date": "2025-04-09", "amountOfRefund": 5413 },
        { "date": "2025-04-10", "amountOfRefund": 5526 },
        { "date": "2025-04-04", "amountOfRefund": 5546 },
        { "date": "2025-04-02", "amountOfRefund": 5246 },
        { "date": "2025-04-01", "amountOfRefund": 5146 },
    ]
    const serieObj = {
        type: 'line',
        smooth: true,
        label: {
            show: true,
            position: 'top'
        },
        itemStyle: {
            color: 'rgb(255, 181, 11)'
        },
        areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgb(254, 183, 21)' },
                { offset: 1, color: 'rgb(254, 252, 246)' }
            ])
        },
        data: []
    }
    const xAxisData = []
    let maxValue = 0
    investorReturnsDtoList.forEach(v => {
        if (maxValue < v.amountOfRefund) {
            maxValue = v.amountOfRefund
        }
        xAxisData.push(v.date)
        serieObj.data.push(v.amountOfRefund)
    })
    lineInfo.value = { xAxisData, maxValue, serieData: [serieObj] }
}
// 获取柱状图数据
function getDataBar(dataList) {
    const newDataList = dataList.filter(v => v.date != '过渡期')
    const xAxisData = []
    const seriesData = []
    const legendData = ['当月实际回收', '当月实际入账', '当月未入账']
    const label = { show: true, position: ['45%', -35] }
    const seriesObj = {
        '当月实际回收': {
            name: '当月实际回收',
            type: 'bar',
            itemStyle: { color: '#bcddff' },
            label,
            data: []
        },
        '当月实际入账': {
            name: '当月实际入账',
            type: 'bar',
            itemStyle: { color: '#72b7ff' },
            label: { ...label, position: ['45%', -20] },
            data: []
        },
        '当月未入账': {
            name: '当月未入账',
            type: 'bar',
            itemStyle: { color: '#facd91' },
            label: { ...label, position: ['45%', -5] },
            data: []
        },
    }
    let maxValue = 0
    let minValue = 0
    newDataList.forEach(v => {
        const theAmountRecovered = v.theAmountRecovered || 0
        const theAmountCredited = v.theAmountCredited || 0
        const unaccountedAmount = v.unaccountedAmount || 0
        maxValue = Math.max(maxValue, theAmountRecovered, theAmountCredited, unaccountedAmount);
        minValue = Math.min(minValue, theAmountRecovered, theAmountCredited, unaccountedAmount);
        xAxisData.push(v.date)
        seriesObj['当月实际回收'].data.push(theAmountRecovered)
        seriesObj['当月实际入账'].data.push(theAmountCredited)
        seriesObj['当月未入账'].data.push(unaccountedAmount)
    })
    for (const key in seriesObj) {
        if (Object.prototype.hasOwnProperty.call(seriesObj, key)) {
            seriesData.push(seriesObj[key])
        }
    }
    barInfo.value = { xAxisData, seriesData, maxValue, legendData, minValue }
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