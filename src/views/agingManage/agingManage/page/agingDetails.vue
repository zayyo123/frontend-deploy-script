<template>
    <div class="app-container">
        <el-form :model="queryParams" inline ref="queryRef" label-width="100px">
            <el-form-item prop="liaison" label="联系人">
                <el-input v-model="queryParams.liaison" style="width:260px" placeholder="请输入联系人" />
            </el-form-item>
            <el-form-item prop="contactInformation" label="跟进方式">
                <el-select v-model="queryParams.contactInformation" collapse-tags-tooltip collapse-tags multiple
                    clearable filterable style="width:260px;" placeholder="请选择跟进方式">
                    <el-option v-for="item in followOption" :key="item" :label="item" :value="item" />
                </el-select>
            </el-form-item>
            <el-form-item prop="contactTime" label="跟进时间">
                <el-date-picker v-model="queryParams.contactTime" value-format="YYYY-MM-DD" type="daterange" clearable
                    unlink-panels range-separator="-" start-placeholder="开始时间" end-placeholder="结束时间"
                    style="width: 260px" />
            </el-form-item>
            <el-form-item prop="createBy" label="跟进人">
                <el-input v-model="queryParams.createBy" style="width:260px" placeholder="请输入跟进人" />
            </el-form-item>
        </el-form>
        <div class="text-center">
            <el-button :loading="loading" icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
            <el-button :loading="loading" type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
        </div>
        <div class="operation-area">
            <el-button :loading="loading" :disabled="dataList.length == 0" class="mb10" type="primary"
                @click="handleDownload()">导出</el-button>
        </div>
        <div class="table-area">
            <el-table :data="dataList" ref="multipleTableRef" v-loading="loading">
                <el-table-column align="center" prop="createTime" label="跟进时间" />
                <el-table-column align="center" prop="liaison" label="联系人" />
                <el-table-column align="center" prop="contactInformation" label="跟进方式" />
                <el-table-column align="center" prop="contactStateContent" label="跟进状态机沟通内容" />
                <el-table-column align="center" prop="createBy" label="跟进人" />
            </el-table>
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize" @pagination="getList" />
        </div>
    </div>
</template>
<script setup name="agingDetails">
import { agingDetailList } from '@/api/agingManage/agingDetails'
import { followOptionApi } from '@/api/option';

const rangFields = ["contactTime"]; //范围字段
const { proxy } = getCurrentInstance()
const route = useRoute()
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        liaison: undefined,
        contactInformation: undefined,
        contactTime: undefined,
        createBy: undefined,
        caseId: route.query.caseId
    },
    dataList: [],
    total: 0,
    loading: false
})
const option = reactive({
    followOption: []
})
const { queryParams, dataList, total, loading, } = toRefs(data)
const { followOption } = toRefs(option)
getList()
function getList() {
    loading.value = true
    const reqForm = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields)))
    reqForm.contactInformation = reqForm.contactInformation ? String(reqForm.contactInformation) : ''
    agingDetailList(reqForm).then(res => {
        if (res.code == 200) {
            dataList.value = res.rows
            total.value = res.total
        }
    }).finally(() => loading.value = false)
}

// 导出
function handleDownload() {
    const reqForm = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields)))
    reqForm.contactInformation = reqForm.contactInformation ? String(reqForm.contactInformation) : ''
    delete reqForm.pageNum
    delete reqForm.pageSize
    proxy.downloadforjson('/caseManage/time/exportTimeDetail', reqForm, `时效详情列表_${+new Date()}.xlsx`)
}
function resetQuery() {
    proxy.resetForm('queryRef')
    queryParams.value = {
        pageNum: 1,
        pageSize: 10,
        liaison: undefined,
        contactInformation: undefined,
        contactTime: undefined,
        createBy: undefined,
        caseId: route.query.caseId
    }
    getList()
}
getFollowOption()
function getFollowOption() {
    followOptionApi().then(res => {
        followOption.value = res.data
    })
}
function handleQuery() {
    queryParams.value.pageNum = 1
    getList()
}
watch(() => route.query.caseId, () => {
    resetQuery()
}, { immediate: true, deep: true })
</script>
<style lang="scss" scoped>
.input-list {
    display: flex;

    .input-item {
        width: 108px;
    }

    .transverse-line {
        margin: 0 10px;
    }
}
</style>