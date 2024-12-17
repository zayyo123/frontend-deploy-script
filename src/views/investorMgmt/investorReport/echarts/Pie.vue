<template>
    <div class="echart-container">
        <div v-if="title" class="title">{{ title }}</div>
        <div :id="id" class="echart-main"></div>
    </div>
</template>

<script setup>
import * as echarts from 'echarts';
import { formatAmountWithComma } from '@/utils/common.js';
const props = defineProps({
    title: { type: String, default: '' },
    id: { type: String, default: 'pie-main' },
    dataInfo: { type: Object, default: {} },
    trigger: { type: Boolean, default: false },
    fileName: { type: String, default: 'principal' },
    yAxisUnit: { type: String, default: '' },
})
const myChart = ref(null)
onMounted(() => {
    var chartDom = document.getElementById(props.id);
    myChart.value = echarts.init(chartDom);
    const { seriesData } = props.dataInfo
    var option = {
        tooltip: {
            trigger: 'item',
            formatter: (row) => `${row.data.name}：${row.data.value.toFixed(2)}${props.yAxisUnit}`
        },
        legend: {
            top: '40',
        },
        series: [
            {
                type: 'pie',
                radius: '50%',
                data: seriesData,
                label: {
                    alignTo: 'edge',
                    formatter: (row) => {
                        return `${Number(formatAmountWithComma(row.value)).toFixed(2)}%`
                    },
                    edgeDistance: 2,
                },
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }
        ]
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
