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
    title: { type: String, default: '地区统计(金额)' },
    id: { type: String, default: 'pie-main' },
    dataList: { type: Array, default: [] },
    fileName: { type: String, default: 'principal' }
})
const myChart = ref(null)
onMounted(() => {
    var chartDom = document.getElementById(props.id);
    myChart.value = echarts.init(chartDom);
    var option = {
        legend: {
            top: '40',
        },
        series: [
            {
                type: 'pie',
                radius: '30%',
                left: 'center',
                width: '90%',
                label: {
                    alignTo: 'edge',
                    formatter: (row) => {
                        return `${row.name}：${formatAmountWithComma(row.value)}(${((row.data.percentage || 0) * 100).toFixed(2)}%)`
                    },
                    edgeDistance: 2,
                },
                data: getData(),
                emphasis: {
                    label: {
                        show: true,
                        fontSize: 16,
                        fontWeight: 'bold'
                    },
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 10,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }
        ]
    };
    option && myChart.value.setOption(option);
})

function getData() {
    return props.dataList?.map(v => ({ name: v.abscissa, value: v[props.fileName].toFixed(2), percentage: v[`${props.fileName}Percentage`] }))
}
window.onresize = function () {
    myChart.value && myChart.value.resize();
};
</script>
