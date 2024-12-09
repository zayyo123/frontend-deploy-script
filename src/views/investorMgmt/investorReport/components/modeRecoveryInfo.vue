<template>
    <div>
        <el-table v-loading="loading" :data="dataList">
            <el-table-column align="center" prop="" label="日期" />
            <el-table-column align="center" prop="" label="当月实际入账金额(单位：元)" />
            <el-table-column align="center" prop="" label="催收调解回款额(单位：元)" />
            <el-table-column align="center" prop="" label="催收调解回款额占比%" />
            <el-table-column align="center" prop="" label="诉讼回款额(单位：元)" />
            <el-table-column align="center" prop="" label="诉讼回款额占比%" />
            <el-table-column align="center" prop="" label="仲裁回款额(单位：元)" />
            <el-table-column align="center" prop="" label="仲裁回款额占比%" />
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        <div class="two-sided-layout">
            <Bar />
            <Line />
        </div>
    </div>
</template>

<script setup>
import Bar from '../echarts/Bar';
import Line from '../echarts/Line';
const props = defineProps({
    queryParams: {
        type: Object, default: {
            pageNum: 1,
            pageSize: 10
        }
    }
})
const dataList = ref([])
const total = ref(0)
function getList() {

}
</script>

<style lang="scss" scoped></style>