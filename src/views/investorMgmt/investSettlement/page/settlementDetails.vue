<template>
    <div class="app-container">
        <div class="title">投资结算详情(xxx资产管理有限公司)</div>
        <div class="total-info">总计：170万元</div>
        <el-table v-loading="loading" :data="dataList">
            <el-table-column label="资产包批次名称" align="center" prop="packageName" />
            <el-table-column label="回收总金额（万元）" align="center" prop="clientMoney" />
            <el-table-column label="结算本金（万元）" align="center" prop="clientResidualPrincipal" />
            <el-table-column label="结算利息（万元）" align="center" prop="syYhPrincipal" />
            <el-table-column label="结算金额（万元）" align="center" prop="remainingDue" />
            <el-table-column label="结算月份" align="center" prop="returnCaseDate" />
            <el-table-column label="生成日期" align="center" prop="entrustingCaseDate" />
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>
</template>

<script setup>
import { caseManageList } from "@/api/assets/casemanage.js";
const total = ref(0)
const loading = ref(false)
const dataList = ref([])
const queryParams = ref({
    pageNum: 1,
    pageSize: 10,
})
getList()
function getList() {
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
    caseManageList(reqForm).then((res) => {
        dataList.value = res.rows;
        total.value = res.total;
    }).finally(() => loading.value = false);
}
</script>

<style lang="scss" scoped>
.title {
    font-weight: bold;
}

.total-info {
    margin: 10px 0 20px;
}
</style>