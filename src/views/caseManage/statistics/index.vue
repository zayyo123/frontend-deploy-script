<template>
    <div class="app-container">
        <el-form :model="queryParams" inline ref="queryRef" label-width="90px">
            <el-form-item prop="" label="企业名称">
                <el-input style="width:240px;" placeholder="请输入企业名称" />
            </el-form-item>
            <el-form-item prop="" label="批次号">
                <el-input style="width:240px;" placeholder="请输入批次号" />
            </el-form-item>
            <el-form-item>
                <el-button @click="antiShake(resetQuery)">重置</el-button>
                <el-button type="primary" @click="antiShake(handleQuery)">搜索</el-button>
            </el-form-item>
        </el-form>
        <div class="operation-area">
            <el-button type="success" @click="handleDownload()">导出</el-button>
        </div>
        <div class="table-area">
            <el-table :data="dataList" ref="multipleTableRef" @selection-change="handleSelectionChange"
                v-loading="loading">
                <el-table-column type="selection" width="44px" align="right" />
                <el-table-column prop="" label="企业名称" />
                <el-table-column prop="" label="批次号" />
                <el-table-column prop="" label="模板类型" />
                <el-table-column prop="" label="模板名称" />
                <el-table-column prop="" label="导入状态" />
                <el-table-column label="函件量">
                    <template #default="{ row }">
                        <div>
                            {{ row }}
                        </div>
                    </template>
                </el-table-column>
                <el-table-column prop="" label="发函人" />
                <el-table-column prop="" label="创建时间" />
                <el-table-column label="操作">
                    <template #default="{ row }">
                        <div>
                            <el-button type="primary" @click="handleDownload(row)">源文件下载</el-button>
                        </div>
                    </template>
                </el-table-column>
            </el-table>
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize" @pagination="getList" />
        </div>
    </div>
</template>
<script setup>
const props = defineProps({
    listApi: { type: Function },
    downloadUrl: { type: String },
})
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
function handleDownload(row) {

}
function handleQuery() {
    getList()
}
function resetQuery() {
    getList()
}
</script>