<template>
    <div class="app-container">
        <el-form inline>
            <el-form-item label="资方名称" prop="assetName">
                <el-input v-model="queryParams.assetName" placeholder="请输入资方名称" />
            </el-form-item>
            <el-form-item label="结算月份" prop="assetName">
                <el-input v-model="queryParams.assetName" placeholder="请输入结算月份" />
            </el-form-item>
            <el-form-item>
                <el-button type="primary" @click="antiShake(handleQuery)">搜索 </el-button>
                <el-button @click="antiShake(resetQuery)">重置</el-button>
            </el-form-item>
        </el-form>
        <el-tabs class="mb8" v-model="activeTab" @tab-click="handleQuery">
            <el-tab-pane v-for="item in tabsOptions" :key="item.value" :label="item.label" :name="item.value" />
        </el-tabs>
        <el-table v-loading="loading" :data="dataList">
            <el-table-column label="资方名称" align="center" prop="outsourcingTeamName" />
            <el-table-column label="资产结算金额（万）" align="center" prop="clientMoney" />
            <el-table-column label="结算月份" align="center" prop="returnCaseDate" />
            <el-table-column label="结算明细" align="center">
                <template #default="{ row }">
                    <el-button type="text" @click="handle(row)">查看</el-button>
                </template>
            </el-table-column>
            <el-table-column label="状态" align="center" prop="followUpState" />
            <el-table-column label="生成日期" align="center" prop="entrustingCaseDate" />
            <el-table-column align="center" label="操作">
                <template #default="{ row }">
                    <el-button type="text" @click="handle(row)">发送对账单</el-button>
                    <el-button type="text" @click="handle(row)">结算</el-button>
                    <el-button type="text" @click="handle(row)">重新生成</el-button>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>
</template>

<script setup>
import { caseManageList } from "@/api/assets/casemanage.js";
const total = ref(0)
const dataList = ref([])
const loading = ref(false)
const queryParams = ref({
    pageNum: 1,
    pageSize: 10,
})
const activeTab = ref('all')
const tabsOptions = ref([
    { label: '全部', value: 'all' },
    { label: '待处理', value: '0' },
    { label: '待结算', value: '1' },
    { label: '已驳回', value: '2' },
    { label: '已结算', value: '3' },
])
getList()
function getList() {
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
    caseManageList(reqForm).then((res) => {
        dataList.value = res.rows;
        total.value = res.total;
    }).finally(() => loading.value = false);
}
//搜索
function handleQuery() {
    queryParams.value.pageNum = 1;
    getList();
}
function resetQuery() {
    queryParams.value = {
        pageNum: 1,
        pageSize: 10,
    }
    getList();
}
</script>

<style lang="scss" scoped></style>