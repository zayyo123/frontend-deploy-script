<template>
    <div class="echart-container">
        <div class="title">{{ title }}</div>
        <div :id="id" class="echart-main"></div>
    </div>
</template>

<script setup>

import * as echarts from 'echarts';
const props = defineProps({
    title: { type: String, default: '回款曲线' },
    id: { type: String, default: 'line-main' },
    dataList: { type: Array, default: [] },
    interval: { type: Number, default: 10 },
    intervalPercent: { type: Number, default: 0.8 },
    gridHeight: { type: Number, default: 500 },
})
const myChart = ref(null)
onMounted(() => {
    var chartDom = document.getElementById(props.id);
    var myChart = echarts.init(chartDom);
    const { xAxisData, serieData, legendData, maxValue } = getData()
    var option = {
        legend: {
            data: legendData
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '1%',
            height: props.gridHeight,
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: xAxisData,
        },
        yAxis: {
            type: 'value',
            min: 0,
            max: parseInt(maxValue / props.intervalPercent),
            interval: parseInt((maxValue / props.intervalPercent) / props.interval),
        },
        series: serieData
    };

    option && myChart.setOption(option);
})


function getData() {
    const xAxisData = []
    const serieData = []
    const legendData = []
    const serieObj = {}
    let maxValue = 0
    props.dataList?.forEach((v1, i) => {
        xAxisData.push(v1.month)
        v1.payoutCurve?.forEach(v2 => {
            if (maxValue < v2.payoutMoney) {
                maxValue = v2.payoutMoney
            }
            if (serieObj.hasOwnProperty(v2.batchNum)) {
                serieObj[v2.batchNum].data.push(v2.payoutMoney)
            } else {
                serieObj[v2.batchNum] = {
                    name: v2.batchNum,
                    type: 'line',
                    smooth: true,
                    data: []
                }
                serieObj[v2.batchNum].data = [v2.payoutMoney]
            }
        })
    })
    for (const key in serieObj) {
        if (Object.prototype.hasOwnProperty.call(serieObj, key)) {
            serieData.push(serieObj[key])
            legendData.push(key)
        }
    }

    return { xAxisData, serieData, legendData, maxValue }
}

window.onresize = function () {
    myChart.value && myChart.value.resize();
};
</script>
<style lang="scss" scoped>
.echart-container {
    .echart-main {
        height: 700px;
    }
}
</style>