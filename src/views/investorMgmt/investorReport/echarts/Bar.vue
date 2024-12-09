<template>
    <div class="echart-container">
        <div class="title">{{ title }}</div>
        <div :id="id" class="echart-main"></div>
    </div>
</template>

<script setup>
import * as echarts from 'echarts';
import { formatAmountWithComma } from '@/utils/common.js';
const props = defineProps({
    title: { type: String, default: '年龄分布' },
    id: { type: String, default: 'bar-main' },
    dataList: { type: Array, default: [] },
    fileName: { type: String, default: 'principal' }
})
const myChart = ref(null)
onMounted(() => {
    var chartDom = document.getElementById(props.id);
    myChart.value = echarts.init(chartDom);
    const { xAxisData, seriesData1, seriesData2, maxValue, totalData } = getData()

    const grid = {
        left: 100,
        right: 100,
        top: 50,
        bottom: 50
    };
    var option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'shadow'
            }
        },
        legend: {
            selectedMode: false
        },
        grid,
        yAxis: [
            {
                type: 'value',
                min: 0,
                max: parseInt(maxValue / 0.9),
                interval: parseInt((maxValue / 0.9) / 10),
            },
        ],
        xAxis: {
            type: 'category',
            data: xAxisData
        },
        series: [
            {
                name: 'M',
                type: 'bar',
                itemStyle: { color: '#1890FF' },
                stack: 'total', // 设置stack标识相同的柱子将会重叠
                data: seriesData1
            },
            {
                name: 'F',
                type: 'bar',
                itemStyle: { color: '#55C5F0' },
                stack: 'total', // 同样设置stack标识，使其与第一个系列重叠
                data: seriesData2,
                label: {
                    show: true,
                    position: 'top',
                    formatter: row => formatAmountWithComma(parseInt(totalData[row.dataIndex] * 100) / 100)
                },
            }
        ]
    };

    option && myChart.value.setOption(option);
})

function getData() {
    const xAxisData = []
    const seriesData1 = []
    const seriesData2 = []
    const totalData = []
    let maxValue = 0
    props.dataList.forEach(v => {
        xAxisData.push(v.abscissa)
        seriesData1.push(v[`${props.fileName}Man`])
        seriesData2.push(v[`${props.fileName}Woman`])
        const sum = v[`${props.fileName}Man`] + v[`${props.fileName}Woman`]
        totalData.push(sum)
        if (sum > maxValue) {
            maxValue = sum
        }
    })

    return { xAxisData, seriesData1, seriesData2, maxValue, totalData }
}

window.onresize = function () {
    myChart.value && myChart.value.resize();
};
</script>

<style lang="scss" scoped></style>