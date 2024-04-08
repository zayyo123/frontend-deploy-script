<template>
    <div class="app-container">
        <el-form :model="queryParams" inline ref="queryRef" label-width="90px">
            <el-form-item prop="" label="案件ID">
                <el-input style="width:240px;" placeholder="请输入案件ID" />
            </el-form-item>
            <el-form-item prop="" label="调诉阶段">
                <el-select style="width:240px;" placeholder="请选择调诉阶段">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item prop="" label="保全阶段">
                <el-select style="width:240px;" placeholder="请选择保全阶段">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item>
                <el-button @click="antiShake(resetQuery)">重置</el-button>
                <el-button type="primary" @click="antiShake(handleQuery)">搜索</el-button>
            </el-form-item>
        </el-form>
        <div class="operation-area">
            <el-button type="primary" @click="handleBatchDownload()">批量导出</el-button>
        </div>
        <div class="table-area">
            <el-table :data="dataList" ref="multipleTableRef" @selection-change="handleSelectionChange"
                v-loading="loading">
                <el-table-column type="selection" width="44px" align="right" />
                <el-table-column prop="" label="案件ID" />
                <el-table-column prop="" label="案件状态" />
                <el-table-column prop="" label="借款人" />
                <el-table-column prop="" label="调诉阶段" />
                <el-table-column prop="" label="保全阶段" />
                <el-table-column prop="" label="保全内容">
                    <template #default="{ row }">
                        <div>
                            {{ row }}
                        </div>
                    </template>
                </el-table-column>
                <el-table-column prop="" label="机构" />
                <el-table-column prop="" label="最近一次操作员" />
                <el-table-column prop="" label="最近一次操作时间" />
            </el-table>
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize" @pagination="getList" />
        </div>
    </div>
</template>
<script setup>
const tableData = reactive({
    ids: [],
    total: 0,
    dataList: [],
})
const loading = ref(false)
const data = reactive({
    queryParams: {
        pageNum: 1,
        pagrSize: 10
    }
})
const { queryParams } = toRefs(data)
const { total, dataList, ids } = toRefs(tableData)
function getList() {
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
}

// 选择列表数据
function handleSelectionChange(selection) {

}
// 批量导出
function handleBatchDownload() {

}
function handleQuery() {
    getList()
}
function resetQuery() {
    getList()
}
</script>