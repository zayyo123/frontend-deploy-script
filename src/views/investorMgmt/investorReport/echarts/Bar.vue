<template>
    <div class="echart-container">
        <div v-if="title" class="title">{{ title }}</div>
        <div :id="id" class="echart-main"></div>
    </div>
</template>

<script setup>
import * as echarts from 'echarts';
import { setNumberToFixed } from '@/utils/common.js';
const props = defineProps({
    title: { type: String, default: '' },
    id: { type: String, default: 'bar-main' },
    dataInfo: { type: Object, default: {} },
    intervalPercent: { type: Number, default: 0.8 },
    fileName: { type: String, default: 'principal' }
})
const myChart = ref(null)
onMounted(() => {
    var chartDom = document.getElementById(props.id);
    myChart.value = echarts.init(chartDom);
    const { xAxisData = [], seriesData = [], maxValue = 999, legendData = [], minValue = 0 } = props.dataInfo
    const interval = parseInt(((maxValue - minValue) / props.intervalPercent) / 10)
    const grid = {
        left: 100,
        right: 100,
        top: 50,
        bottom: 80
    };
    var option = {
        tooltip: {},
        legend: {
            data: legendData,
        },
        grid,
        yAxis: {
            type: 'value',
            min: minValue,
            max: parseInt(maxValue / 0.9),
            interval: interval < 3 ? 1 : interval,
            axisLabel: {
                formatter: (val) => setNumberToFixed(val)
            },
        },
        xAxis: {
            type: 'category',
            data: xAxisData,
            axisLabel: {
                show: true, // 是否显示刻度标签，默认显示
                rotate: -60, // 刻度标签旋转的角度，在类目轴的类目标签显示不下的时候可以通过旋转防止标签之间重叠；旋转的角度从-90度到90度
            },
        },
        series: seriesData
    };

    option && myChart.value.setOption(option);
})


window.onresize = function () {
    myChart.value && myChart.value.resize();
};
</script>

<style lang="scss" scoped>
.echart-main {
    height: 500px;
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