<template>
    <div class="app-container">
        <el-form inline>
            <el-form-item label="角色名称" prop="roleName">
                <el-input v-model="queryParams.roleName" placeholder="请输入角色名称" />
            </el-form-item>
            <el-form-item>
                <el-button type="primary" @click="antiShake(handleQuery)">搜索 </el-button>
                <el-button @click="antiShake(resetQuery)">重置</el-button>
            </el-form-item>
        </el-form>
        <div class="mb20">
            <el-button type="primary">新建资产账号</el-button>
        </div>
        <el-table v-loading="loading" :data="dataList">
            <el-table-column label="资方名称" align="center" prop="outsourcingTeamName" />
            <el-table-column label="角色描述" align="center" prop="productName" />
            <el-table-column label="创建人" align="center" prop="clientName" />
            <el-table-column label="创建时间" align="center" prop="entrustingCaseDate" />
            <el-table-column label="状态" align="center" prop="followUpState" />
            <el-table-column align="center" label="操作">
                <template #default="{ row }">
                    <el-button type="text" @click="handle(row)">编辑</el-button>
                    <el-button type="text" @click="handle(row)">删除</el-button>
                    <el-button type="text" @click="handle(row)">设置权限</el-button>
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