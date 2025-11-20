<template>
    <div class="app-container">
        <el-form :model="queryParams" inline ref="formRef" label-width="auto">
            <el-form-item label="姓名" prop="name">
                <el-input v-model="queryParams.name" placeholder="请输入姓名" style="width: 240px;" />
            </el-form-item>
            <el-form-item label="合同号" prop="contractNo">
                <el-input v-model="queryParams.contractNo" placeholder="请输入合同号" style="width: 240px;" />
            </el-form-item>
            <el-form-item label="批次号" prop="batchNum">
                <el-select v-model="batchNumList" placeholder="请输入或选择批次号" clearable multiple filterable
                    :reserve-keyword="false" collapse-tags @visible-change="getBatchNumOptions" @change="handleBatchNumChange" style="width: 320px;">
                    <el-option v-for="item in batchNumOptions" :key="item.info" :label="item.info" :value="item.info" />
                </el-select>
            </el-form-item>
            <el-form-item>
                <el-button type="primary" @click="antiShake(handleQuery)">搜索 </el-button>
                <el-button @click="antiShake(resetQuery)">重置</el-button>
            </el-form-item>
        </el-form>
        <div class="mt10 mb10">
            <el-button plain :loading="loading" v-hasPermi="['assets:clearCertificate:upload']" type="primary"
                @click="handleOpenDialog('UploadFileRef')">上传</el-button>
            <el-button plain :loading="loading" :disabled="!selectArr.length" type="success"
                v-hasPermi="['assets:clearCertificate:download']" @click="handleDownloadPdf()">下载</el-button>
            <el-button plain :loading="loading" :disabled="!selectArr.length" type="success"
                v-hasPermi="['assets:clearCertificate:export']" @click="handleDownloadList()">导出明细</el-button>
        </div>
        <el-table v-loading="loading" :data="dataList" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="44px" align="right" />
            <el-table-column label="姓名" prop="clientName" align="center" min-width="120" />
            <el-table-column label="合同号" prop="contractNo" align="center" min-width="120" />
            <el-table-column label="资产方" prop="ownerName" align="center" min-width="120" />
            <el-table-column label="批次号" prop="batchNum" align="center" min-width="120" />
            <el-table-column label="上传人" prop="createBy" align="center" min-width="120" />
            <el-table-column label="上传时间" prop="createTime" align="center" width="160" />
            <el-table-column label="结清时间" prop="settlementTime" align="center" width="160" />
            <el-table-column label="结清金额" prop="settlementAmount" align="center" width="120" />
            <el-table-column label="备注" prop="remark" align="center" min-width="120" show-overflow-tooltip>
                <template #default="{ row }">
                    <div>
                        <el-button v-hasPermi="['assets:clearCertificate:updateRemark']" type="text" icon="MoreFilled"
                            @click="handleOpenDialog('UpdateRemarksRef', row)" />
                        <div>{{ row.remark || '--' }}</div>
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" width="120" label="操作">
                <template #default="{ row }">
                    <el-button type="text" v-hasPermi="['assets:clearCertificate:download']"
                        @click="handleDownloadPdf(row)">下载</el-button>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        <UploadFile ref="UploadFileRef" :get-list="getList" />
        <UpdateRemarks ref="UpdateRemarksRef" :get-list="getList" />
    </div>
</template>
<script setup name="ClearCertificate">
import { formatDate } from '@/utils'
import UpdateRemarks from './dialog/updateRemarks.vue'
import UploadFile from './dialog/uploadFile.vue'
import { getClearCertificateListApi, } from '@/api/assets/clearCertificate.js'
import { getBatchNums } from '@/api/assets/casemanage';
const { proxy } = getCurrentInstance()
const total = ref(0)
const dataList = ref([])
const selectArr = ref([])
const loading = ref(false)
const batchNumList = ref([])
const batchNumOptions = ref([])
const queryParams = ref({
    pageNum: 1,
    pageSize: 10,
})
getList()
function getList() {
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
    // 处理批次号参数，将数组转为逗号拼接的字符串
    if (batchNumList.value && batchNumList.value.length > 0) {
        reqForm.batchNum = batchNumList.value.join(',')
    }
    loading.value = true
    getClearCertificateListApi(reqForm).then(res => {
        total.value = res.total
        dataList.value = res.rows
    }).finally(() => loading.value = false)
}

// 选择列表的数据
function handleSelectionChange(selection) {
    selectArr.value = selection
}

// 打开弹窗
function handleOpenDialog(refName, row) {
    proxy.$refs[refName].openDialog(row)
}

// 下载
function handleDownloadPdf(row) {
    if (row) {
        exportFile(row.filePath, `${row.project}_${row.name}`)
        return false
    }
    const time = formatDate(new Date())
    const date = time.split(' ')[0]
    const reqForm = selectArr.value.map(v => v.id)
    const reqPath = `/caseManage/settlement/download`
    const fileName = `${date}_${selectArr.value.length}_001.zip`
    proxy.downloadforjson(reqPath, reqForm, fileName)
}
function exportFile(data, fileName) {
    // 地址不存在时，禁止操作
    if (!data) return;
    loading.value = true
    proxy.$modal.notify('正在下载中...')
    // 下载文件并保存到本地
    const callback = (data) => {
        // 创建a标签，使用 html5 download 属性下载，
        const link = document.createElement('a');
        // 创建url对象
        const objectUrl = window.URL.createObjectURL(new Blob([data]));
        link.style.display = 'none';
        link.href = objectUrl;
        // 自定义文件名称， fileName
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        // 适当释放url
        window.URL.revokeObjectURL(objectUrl);
    };
    // 把接口返回的url地址转换为 blob
    const xhr = new XMLHttpRequest();
    xhr.open('get', data, true);
    xhr.responseType = 'blob';
    xhr.onload = () => {
        // 返回文件流，进行下载处理
        callback(xhr.response);
        proxy.$modal.msgSuccess('操作成功！')
        loading.value = false
    };
    xhr.send(); // 不要忘记发送
};

// 导出明细
function handleDownloadList() {
    const reqForm = { ids: selectArr.value.map(v => v.id) }
    const reqPath = `/caseManage/settlement/export`
    const fileName = `导出明细_${+new Date()}.xlsx`
    proxy.downloadforjson(reqPath, reqForm, fileName)
}

function handleQuery() {
    queryParams.value.pageNum = 1
    nextTick(() => getList())
}

function resetQuery() {
    queryParams.value = { pageNum: 1, pageSize: 10 }
    batchNumList.value = []
    nextTick(() => getList())
}

// 获取批次号选项
function getBatchNumOptions(visible) {
    if (visible && batchNumOptions.value.length === 0) {
        getBatchNums().then(res => {
            batchNumOptions.value = res.data || []
        }).catch(() => {
            batchNumOptions.value = []
        })
    }
}

// 处理批次号选择变化
function handleBatchNumChange() {
    queryParams.value.pageNum = 1
}
</script>