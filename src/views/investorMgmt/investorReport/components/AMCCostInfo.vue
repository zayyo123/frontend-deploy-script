<template>
    <div>
        <el-table v-loading="loading" :data="dataList">
            <el-table-column align="center" prop="" label="日期" />
            <el-table-column align="center" prop="" label="资产包名称" />
            <el-table-column align="center" prop="" label="当月AMC管理费结算金额(单位：元)" />
            <el-table-column align="center" prop="" label="管理费点值%" />
            <el-table-column align="center" prop="" label="当月AMC资金收益结算金额(单位：元)" />
            <el-table-column align="center" prop="" label="资金收益点值%" />
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>
</template>

<script setup>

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