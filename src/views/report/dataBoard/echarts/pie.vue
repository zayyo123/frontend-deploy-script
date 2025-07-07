<template>
    <div :id="idName" class="echarts-main" :style="`height:${height}px`">

    </div>
</template>

<script setup>
import * as echarts from 'echarts';
const props = defineProps({
    subtext: { type: String, default: '' },
    dataInfo: { type: Object, default: {} },
    idName: { type: String, default: 'pie-mian' },
    height: { type: [String, Number], default: '250' },
})
onMounted(() => {
    echartsSet()
})
function echartsSet() {

    var chartDom = document.getElementById(props.idName);
    if (!chartDom) return false
    var myChart = echarts.init(chartDom);
    var option;

    option = {
        title: {
            subtext: props.subtext
        },
        legend: {
            top: '5%',
            left: 'center'
        },
        series: [
            {
                name: 'Access From',
                type: 'pie',
                radius: ['40%', '70%'],
                avoidLabelOverlap: true,
                label: {
                    normal: {
                        show: true,
                        position: 'center', // 将标签位置设置为'center'，使其在扇区中间显示
                        formatter: '{b}\n{d}%', // {b}代表数据名，{d}%代表百分比
                        textStyle: {
                            fontSize: 18, // 设置字体大小
                            fontWeight: 'bold' // 设置字体粗细
                        }
                    }
                },
                data: [
                    { value: 1048, name: 'Search Engine' },
                    { value: 735, name: 'Direct' },
                    { value: 580, name: 'Email' },
                    { value: 484, name: 'Union Ads' },
                    { value: 300, name: 'Video Ads' }
                ]
            }
        ]
    };

    option && myChart.setOption(option);
}
</script>

<style lang="scss" scoped>
.echarts-main {
    width: 100%;
}
</style>