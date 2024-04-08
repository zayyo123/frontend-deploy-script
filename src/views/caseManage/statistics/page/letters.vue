<template>
    <div class="app-container">
        <el-form :model="queryParams" inline ref="queryRef" label-width="90px">
            <el-form-item prop="" label="函件单号">
                <el-input style="width:240px;" placeholder="请输入函件单号" />
            </el-form-item>
            <el-form-item prop="" label="快递单号">
                <el-input style="width:240px;" placeholder="请输入快递单号" />
            </el-form-item>
            <el-form-item prop="" label="审核状态">
                <el-select style="width:240px;" placeholder="请选择审核状态">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item prop="" v-if="isWrit != 'writ'" label="短信发送状态">
                <el-select style="width:240px;" placeholder="请选择短信发送状态">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item prop="" label="寄送方式">
                <el-select style="width:240px;" placeholder="请选择寄送方式">
                    <el-option />
                </el-select>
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
                <el-table-column prop="" label="函件单号" />
                <el-table-column prop="" label="审核状态" />
                <el-table-column prop="" label="模板名称" />
                <el-table-column prop="" label="短信发送状态" v-if="isWrit != 'writ'" />
                <el-table-column prop="" label="寄送方式" />
                <el-table-column prop="" label="物流跟踪" />
                <el-table-column prop="" label="快递单号" />
                <el-table-column prop="" label="收件地址" />
                <el-table-column prop="" label="访问次数" />
                <el-table-column prop="" label="最后处理人" />
                <el-table-column prop="" label="最后处理时间" />
                <el-table-column label="操作">
                    <template #default="{ row }">
                        <div>
                            <el-button type="text" @click="handlePreview(row)">预览</el-button>
                            <el-button type="text" @click="handleFile(row)">签章文件</el-button>
                            <el-button type="text" @click="handleVisit(row)">文件访问地址</el-button>
                        </div>
                    </template>
                </el-table-column>
            </el-table>
        </div>
    </div>
</template>
<script setup name="letters">
const isWrit = ref('writ')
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
function resetQuery() {

}
function handleQuery() {

}
// 选择列表数据
function handleSelectionChange(selection) {

}
// 批量导出
function handleDownload(row) {

}
// 预览
function handlePreview(row) {

}
// 签章文件
function handleFile(row) {

}
// 文件访问地址
function handleVisit(row) {

}
</script>