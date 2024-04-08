<template>
    <div class="app-container">
        <el-form :model="queryParams" inline ref="queryRef" label-width="90px">
            <el-form-item prop="" label="签章名称">
                <el-input style="width:240px;" placeholder="请输入签章名称" />
            </el-form-item>
            <el-form-item prop="" label="签章类型">
                <el-select style="width:240px;" placeholder="请选择签章类型">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item prop="" label="签章ID">
                <el-input style="width:240px;" placeholder="请输入签章ID" />
            </el-form-item>
            <el-form-item prop="" label="状态">
                <el-select style="width:240px;" placeholder="请选择状态">
                    <el-option />
                </el-select>
            </el-form-item>
        </el-form>
        <div class="text-center">
            <el-button>重置</el-button>
            <el-button type="primary">搜索</el-button>
        </div>
        <div class="operation-area">
            <el-button type="primary" @click="add()">添加签章</el-button>
            <el-button type="primary" @click="handleBatchDownload()"> 批量导出</el-button>
        </div>
        <div class="table-area">
            <el-table :data="dataList" ref="multipleTableRef" @selection-change="handleSelectionChange"
                v-loading="loading">
                <el-table-column type="selection" width="44px" align="right" />
                <el-table-column prop="" label="签章名称" />
                <el-table-column prop="" label="签章类型" />
                <el-table-column prop="" label="签章ID" />
                <el-table-column prop="" label="状态" />
                <el-table-column prop="" label="备注" />
                <el-table-column prop="" label="修改时间" />
                <el-table-column prop="" label="操作">
                    <template #default="{ row }">
                        <div>
                            <el-button type="text" @click="add(row)">修改</el-button>
                            <el-button type="text" @click="remove(row)">删除</el-button>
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
const dataList = ref([])
const ids = ref([])
const loading = ref(false)
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,

    }
})
const total = ref(0)
const { queryParams } = toRefs(data)

function getList() {
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
}

// 添加/修改
function add(row) {

}

// 删除
function remove(row) {

}

// 选择列表数据
function handleSelectionChange(selection) {

}

// 批量下载
function handleBatchDownload() {

}
</script>