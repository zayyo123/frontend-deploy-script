<template>
    <div class="app-container">
        <el-form inline>
            <el-form-item label="资产包名称" prop="packageName">
                <el-input v-model="queryParams.packageName" placeholder="请输入资产包名称" />
            </el-form-item>
            <el-form-item>
                <el-button type="primary" @click="antiShake(handleQuery)">搜索 </el-button>
                <el-button @click="antiShake(resetQuery)">重置</el-button>
            </el-form-item>
        </el-form>
        <el-table v-loading="loading" :data="dataList">
            <el-table-column label="资产包名称" align="center" prop="packageName" />
            <el-table-column label="投资金额（万）" align="center" prop="clientMoney" />
            <el-table-column label="资方占比" align="center">
                <template #default="{ row }">
                    <div>
                        {{ (row.syYhPrincipal / row.clientMoney).toFixed(2) * 100 }}%
                    </div>
                </template>
            </el-table-column>
            <el-table-column label="合作结构" align="center">
                <template #default="{ row }">
                    <div>
                        <el-button type="text" @click="handle(row)">查看</el-button>
                    </div>
                </template>
            </el-table-column>
            <el-table-column label="最近更新时间" align="center" prop="entrustingCaseDate" />
            <el-table-column label="操作" align="center" width="320">
                <template #default="{ row }">
                    <el-button type="text" @click="handleOpenDialog('AssetProportionRef', row)">编辑资方占比</el-button>
                    <el-button type="text" @click="handleOpenDialog('CooperativeStructureRef', row)">编辑合作结构</el-button>
                    <el-button type="text" @click="handle(row)">操作记录</el-button>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        <AssetProportion ref="AssetProportionRef" />
        <CooperativeStructure ref="CooperativeStructureRef" />
    </div>
</template>

<script setup>
import AssetProportion from './dialog/assetProportion';
import CooperativeStructure from './dialog/cooperativeStructure';
import { caseManageList } from "@/api/assets/casemanage.js";
const { proxy } = getCurrentInstance()
const total = ref(0)
const dataList = ref([])
const loading = ref(false)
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
function handleOpenDialog(refName, row) {
    proxy.$refs[refName].openDialog({ ...row })
}
</script>

<style lang="scss" scoped></style>