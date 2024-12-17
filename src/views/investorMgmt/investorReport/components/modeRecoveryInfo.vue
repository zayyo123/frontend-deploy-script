<template>
    <div>
        <el-table v-loading="loading" :data="dataList" :max-height="`${isDownload ? 'auto' : '350px'}`">
            <el-table-column align="center" prop="date" label="日期" />
            <el-table-column align="center" prop="theAmountCredited" label="当月实际入账金额(单位：元)" />
            <el-table-column align="center" prop="collectionAndMediation" label="催收调解回款额(单位：元)" />
            <el-table-column align="center" prop="collectionAndMediationRate" label="催收调解回款额占比%" />
            <el-table-column align="center" prop="lawsuitRecovered" label="诉讼回款额(单位：元)" />
            <el-table-column align="center" prop="lawsuitRecoveredRate" label="诉讼回款额占比%" />
            <el-table-column align="center" prop="arbitrationProceeds" label="仲裁回款额(单位：元)" />
            <el-table-column align="center" prop="arbitrationProceedsRate" label="仲裁回款额占比%" />
        </el-table>
        <div class="tip-msg">催收调解回款额占比＝催收调解回款/当月实际入账金额 诉讼回款额占比=诉讼回款额/当月实际入账金额 仲裁回款额占比=仲裁回款额/当月实际入账金额</div>
        <!-- <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" /> -->
        <div class="two-sided-layout">
            <Bar style="width:50%;" title="各处置方式回款额" :dataInfo="barInfo" :key="barInfo" id="modeRecoveryInfo-bar" />
            <Pie style="width:50%;" title="当前月处置方式回款额占比" yAxisUnit="%" :dataInfo="pieInfo" :key="pieInfo"
                id="modeRecoveryInfo-pie" />
        </div>
    </div>
</template>

<script setup>
import { selectVariousDisposalApi } from '@/api/investorMgmt/investorReport';
import Bar from '../echarts/Bar';
import Pie from '../echarts/Pie';
const { proxy } = getCurrentInstance()
const props = defineProps({
    queryParams: { type: Object, default: {} },
    isDownload: { type: Boolean, default: false }
})
const barInfo = ref({})
const pieInfo = ref({})
const rangFiles = ["date"];
const dataList = ref([])
const loading = ref(false)
getList()
function getList() {
    const reqForm = proxy.addFieldsRange(props.queryParams, rangFiles)
    loading.value = true
    selectVariousDisposalApi(reqForm).then(res => {
        dataList.value = res.data.methodsDtoList
        getDataBar(res.data.monthList)
        getDataPie(res.data.methodsDtoList)
    }).finally(() => loading.value = false)
}

function getDataPie(dataList) {
    const xAxisData = []
    const seriesData = []
    const legendData = ['催收调解回款额', '诉讼回款额', '仲裁回款额']
    const seriesObj = {
        '催收调解回款额': 0,
        '诉讼回款额': 0,
        '仲裁回款额': 0,
    }
    dataList.forEach(v => {
        seriesObj['催收调解回款额'] = v.collectionAndMediation || 0
        seriesObj['诉讼回款额'] = v.lawsuitRecovered || 0
        seriesObj['仲裁回款额'] = v.lawsuitRecoveredRate || 0
    })
    for (const key in seriesObj) {
        if (Object.prototype.hasOwnProperty.call(seriesObj, key)) {
            seriesData.push({ value: seriesObj[key], name: key })
        }
    }
    pieInfo.value = { xAxisData, seriesData, legendData }
}

// 获取柱状图数据
function getDataBar(dataList) {
    const xAxisData = []
    const seriesData = []
    const legendData = ['催收调解回款额', '诉讼回款额', '仲裁回款额']
    const seriesObj = {
        '催收调解回款额': {
            name: '催收调解回款额',
            type: 'bar',
            itemStyle: { color: '#bcddff' },
            data: []
        },
        '诉讼回款额': {
            name: '诉讼回款额',
            type: 'bar',
            itemStyle: { color: '#72b7ff' },
            data: []
        },
        '仲裁回款额': {
            name: '仲裁回款额',
            type: 'bar',
            itemStyle: { color: '#facd91' },
            data: []
        },
    }
    let maxValue = 0
    dataList.forEach((v ,i)=> {
        xAxisData.push(v.date)
        seriesObj['催收调解回款额'].data.push(v.collectionAndMediation || 0)
        seriesObj['诉讼回款额'].data.push(v.lawsuitRecovered || 0)
        seriesObj['仲裁回款额'].data.push(v.lawsuitRecoveredRate || 0)
    })
    for (const key in seriesObj) {
        if (Object.prototype.hasOwnProperty.call(seriesObj, key)) {
            seriesData.push(seriesObj[key])
        }
    }
    console.log('dataList-->', dataList);
    console.log('xAxisData-->', xAxisData);
    console.log('seriesData-->', seriesData);

    barInfo.value = { xAxisData, seriesData, maxValue, legendData }
}
defineExpose({ getList })
</script>


<style lang="scss" scoped>
.tip-msg {
    margin-top: 10px;
    color: #666;
    font-size: 14px;
    text-align: right;
}
</style>