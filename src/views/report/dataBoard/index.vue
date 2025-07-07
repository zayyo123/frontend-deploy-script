<template>
    <div class="app-container dataBoard-container">
        <TotalBoard />
        <AccumulativePayment />
        <div>
            <HeaderTitle title="处置回款统计">
                <template #default>
                    <el-radio-group v-model="radioActive">
                        <el-radio-button v-for="v in radioList" :label="v.prop" :value="v.prop">
                            {{ v.label }}
                        </el-radio-button>
                    </el-radio-group>
                </template>
            </HeaderTitle>
            <div class="echarts-list">
                <Bar idName="dispose-bar-mian" height="500" />
                <Pie idName="dispose-pie-mian" height="500" />
            </div>
        </div>
        <div>
            <HeaderTitle title="回收曲线" />
            <Line idName="recycle-line-main" height="500" />
        </div>
    </div>
</template>
<script setup name="DataBoard">
import Bar from './echarts/bar'
import Pie from './echarts/pie'
import Line from './echarts/line'
import TotalBoard from './boardCom/totalBoard'
import HeaderTitle from './components/headerTitle'
import AccumulativePayment from './boardCom/accumulativePayment'
const form = ref({})
const radioActive = ref('0')
const radioList = ref([
    { label: '累计', prop: '0' },
    { label: '本年', prop: '1' },
    { label: '本月', prop: '2' },
])
</script>
<style lang="scss" scoped>
.echarts-list {
    display: flex;

    &>div {
        flex: 1;
    }
}
</style>