<template>
    <div class="app-container">
        <el-form :model="queryParams" inline ref="queryRef" label-width="100px">
            <el-form-item prop="liaison" label="联系人">
                <el-input v-model="queryParams.liaison" style="width:240px" placeholder="请输入联系人" />
            </el-form-item>
            <el-form-item prop="contactInformation" label="跟进方式">
                <el-select v-model="queryParams.contactInformation" multiple style="width:240px;" placeholder="请选择跟进方式">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item prop="contactTime" label="跟进时间">
                <el-date-picker v-model="queryParams.contactTime" value-format="YYYY-MM-DD" type="daterange" clearable
                    unlink-panels range-separator="-" start-placeholder="开始时间" end-placeholder="结束时间"
                    style="width: 240px" />
            </el-form-item>
            <el-form-item prop="createBy" label="跟进人">
                <el-select v-model="queryParams.createBy" style="width:240px;" placeholder="请选择">
                    <el-option />
                </el-select>
            </el-form-item>
        </el-form>
        <div class="text-center">
            <el-button :loading="loading" icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
            <el-button :loading="loading" type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
        </div>
        <div class="operation-area">
            <el-button :loading="loading" class="mb10" type="primary" @click="handleDownload()">导出</el-button>
            <!-- <SelectedAll :dataList="dataList" :selectedArr="selectedArr"/> -->
        </div>
        <div class="table-area">
            <el-table :data="dataList" ref="multipleTableRef" v-loading="loading">
                <el-table-column align="center" prop="contactTime" label="跟进时间" width="220" />
                <el-table-column align="center" prop="liaison" label="联系人" width="150" />
                <el-table-column align="center" prop="contactInformation" label="跟进方式" width="110" />
                <el-table-column align="center" prop="contactStateContent" label="跟进状态机沟通内容" />
                <el-table-column align="center" prop="batchNum" label="跟进人" width="150" />
            </el-table>
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize" @pagination="getList" />
        </div>
    </div>
</template>
<script setup name="agingDetails">
import { checkPermi } from "@/utils/permission";
import { agingDetailList } from '@/api/agingManage/agingDetails'

const rangFields = ["contactTime"]; //范围字段
const { proxy } = getCurrentInstance()
const tabs = ref([
    { code: '0', info: '近1年' },
    { code: '1', info: '近2年' },
    { code: '2', info: '近3年' },
    { code: 'all', info: '全部' },
])
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        liaison: undefined,
        contactInformation: undefined,
        contactTime: undefined,
        createBy: undefined,
    },
    dataList: [],
    total: 0,
    loading: false
})
const { queryParams, dataList, total, loading, } = toRefs(data)
function getList() {
    loading.value = true
    const reqForm = proxy.addFieldsRange(queryParams.value, rangFields)
    agingDetailList(reqForm).then(res => {
        if (res.code == 200) {
            dataList.value = res.rows
            total.value = res.total
        }
    }).finally(() => loading.value = false)
}

// 导出
function handleDownload() {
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
    }
    getList()
}
function handleQuery() {
    getList()
}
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