<template>
    <div class="echart-container">
        <div v-if="title" class="title">{{ title }}</div>
        <div :id="id" class="echart-main"></div>
    </div>
</template>

<script setup>

import * as echarts from 'echarts';
const props = defineProps({
    title: { type: String, default: '' },
    id: { type: String, default: 'line-main' },
    dataInfo: { type: Object, default: {} },
    interval: { type: Number, default: 10 },
    intervalPercent: { type: Number, default: 0.8 },
    gridHeight: { type: Number, default: 500 },
    yAxisUnit: { type: String, default: '' },
    trigger: { type: Boolean, default: false },
    boundaryGap: { type: Boolean, default: true },
    tooltipformatter:{ type: Function, default: null },
})

const myChart = ref(null)
onMounted(() => {
    var chartDom = document.getElementById(props.id);
    if (chartDom) {
        var myChart = echarts.init(chartDom);
        const { xAxisData, serieData, legendData, maxValue } = props.dataInfo
        const interval = parseInt(((maxValue || 1) / props.intervalPercent) / props.interval)

        var option = {
            tooltip: {
                trigger: props.trigger ? 'axis' : '',
                 formatter:props.tooltipformatter
            },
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
                boundaryGap: props.boundaryGap,
            },
            yAxis: {
                type: 'value',
                min: 0,
                max: parseInt(maxValue / props.intervalPercent),
                interval: interval < 3 ? 1 : interval,
                axisLabel: {
                    formatter: (value) => `${value.toFixed(2)} ${props.yAxisUnit}`
                }
            },
            series: serieData
        };

        option && myChart.setOption(option);
    }
})


window.onresize = function () {
    myChart.value && myChart.value.resize();
};
</script>
<style lang="scss" scoped>
.echart-container {
    .echart-main {
        height: 500px;
    }
}

.title {
    position: relative;
    font-size: 20px;
    color: #333;
    margin: 20px 20px 0;

    &::before {
        position: absolute;
        content: '';
        width: 12px;
        height: 12px;
        top: 50%;
        left: -15px;
        border-radius: 50%;
        transform: translateY(-50%);
        background-color: #666;
    }
}
</style>