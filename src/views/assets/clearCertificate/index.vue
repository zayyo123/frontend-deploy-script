<template>
    <div class="app-container">
        <el-form :model="queryParams" ref="formRef" label-width="120px">
            <el-form-item label="姓名" prop="name">
                <el-input v-model="queryParams.name" placeholder="请输入姓名" style="width: 240px;" />
            </el-form-item>
            <el-form-item label="合同号" prop="contractNo">
                <el-input v-model="queryParams.contractNo" placeholder="请输入合同号" style="width: 240px;" />
            </el-form-item>
            <el-form-item>
                <el-button type="primary" @click="antiShake(handleQuery)">搜索 </el-button>
                <el-button @click="antiShake(resetQuery)">重置</el-button>
            </el-form-item>
        </el-form>
        <div class="mt10 mb10">
            <el-button plain :loading="loading" type="primary" @click="handleOpenDialog('UploadFileRef')">上传</el-button>
            <el-button plain :loading="loading" :disabled="!selectArr.length" type="success"
                @click="handleDownloadPdf()">下载</el-button>
            <el-button plain :loading="loading" :disabled="!selectArr.length" type="success"
                @click="handleDownloadList()">导出明细</el-button>
        </div>
        <el-table v-loading="loading" :data="dataList">
            <el-table-column type="selection" width="44px" align="right" />
            <el-table-column label="姓名" prop="name" align="center" min-width="120" />
            <el-table-column label="合同号" prop="contractNo" align="center" min-width="120" />
            <el-table-column label="资产方" prop="assetSide" align="center" min-width="120" />
            <el-table-column label="上传人" prop="updateBy" align="center" min-width="120" />
            <el-table-column label="上传时间" prop="updateTime" align="center" width="160" />
            <el-table-column label="结清时间" prop="clearTime" align="center" width="160" />
            <el-table-column label="结清金额" prop="clearMoney" align="center" width="120" />
            <el-table-column label="备注" prop="remarks" align="center" min-width="120">
                <template #default="{ row }">
                    <div>
                        <el-button type="text" icon="MoreFilled" @click="handleOpenDialog('UpdateRemarksRef', row)" />
                        <div>{{ row.remarks || '--' }}</div>
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" width="120" label="操作">
                <template #default="{ row }">
                    <el-button type="text" @click="handleDownloadPdf(row)">下载</el-button>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        <UploadFile ref="UploadFileRef" />
        <UpdateRemarks ref="UpdateRemarksRef" />
    </div>
</template>
<script setup name="ClearCertificate">
import UpdateRemarks from './dialog/updateRemarks.vue'
import UploadFile from './dialog/uploadFile.vue'

const { proxy } = getCurrentInstance()
const total = ref(0)
const dataList = ref([])
const selectArr = ref([])
const loading = ref(false)
const queryParams = ref({
    pageNum: 1,
    pageSize: 10,
})
getList()
function getList() {
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
}

// 打开弹窗
function handleOpenDialog(refName, row) {
    proxy.$refs[refName].openDialog(row)
}

// 下载
function handleDownloadPdf() {

}

// 导出明细
function handleDownloadList() {

}

function handleQuery() {
    queryParams.value.pageNum = 1
    nextTick(() => getList())
}

function resetQuery() {
    queryParams.value = { pageNum: 1, pageSize: 10 }
    nextTick(() => getList())
}
</script>