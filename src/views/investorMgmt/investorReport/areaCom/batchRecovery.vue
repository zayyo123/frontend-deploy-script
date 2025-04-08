<template>
    <div class="mb20">
        <div class="title two-sided-layout">
            <h3>批次回收率情况 <span>注：数据实时更新，每天23:00保存一份当天数据，每月底保存一份当月数据</span></h3>
            <el-button type="primary" :loading="loading" @click="handleDownload('全局导出')">全局导出</el-button>
        </div>
        <el-form inline label-width="100px" ref="queryRef" :model="queryParams">
            <el-form-item label="日期" prop="date">
                <el-date-picker style="width:240px" v-model="queryParams.date" value-format="YYYY-MM-DD"
                    type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" />
            </el-form-item>
            <el-form-item label="投资人" prop="investorIds">
                <el-select v-model="queryParams.investorIds" v-loading="selectLoading" @change="handleChangeInvestor"
                    clearable multiple collapse-tags placeholder="请输入或选择投资人" filterable style="width: 240px">
                    <el-option v-for="item in investorOption" :key="item.userId" :label="item.userName"
                        :value="item.userId" />
                </el-select>
            </el-form-item>
            <el-form-item label="资产包名称" prop="packageNameList">
                <el-select v-model="queryParams.packageNameList" clearable multiple collapse-tags
                    v-loading="selectLoading" @focus="getEntrustingCaseBatchNumFun()" placeholder="请输入或选择资产包名称"
                    filterable style="width: 240px">
                    <el-option v-for="item in packageNameOption" :key="item.packageName" :label="item.packageName"
                        :value="item.packageName" />
                </el-select>
            </el-form-item>
            <el-form-item>
                <el-button :loading="loading" @click="antiShake(resetQuery)">重置</el-button>
                <el-button :loading="loading" type="success" @click="antiShake(handleQuery)">搜索</el-button>
                <el-button :loading="loading" type="primary" @click="handleDownload('导出', '批次回收率情况')">导出</el-button>
            </el-form-item>
        </el-form>
        <BatchRecoveryTable :queryParams="queryParams" ref="BatchRecoveryTableRef" />
    </div>
</template>


<script setup>
import BatchRecoveryTable from '../components/batchRecoveryTable'
import { getBatchByInvestIdsApi } from '@/api/options';

const props = defineProps({
    backOption: { type: Array, default: [] },
    investorOption: { type: Array, default: [] },
    batchNumOption: { type: Array, default: [] },
    handleDownload: { type: Function, default: () => { } }
})
const { proxy } = getCurrentInstance()
const loading = ref(false)
const selectLoading = ref(false)
const queryParams = ref({})
const packageNameOption = ref([])
// 重置
function resetQuery() {
    queryParams.value = {}
    nextTick(() => {
        proxy.$refs['BatchRecoveryTableRef'].getList()
    })
}
// 搜索
function handleQuery() {
    queryParams.value.pageNum = 1
    nextTick(() => {
        proxy.$refs['BatchRecoveryTableRef'].getList()
    })
}

// 选择投资人
function handleChangeInvestor() {
    queryParams.value.packageNameList = undefined
}

function getEntrustingCaseBatchNumFun() {
    const reqForm = {}
    if (queryParams.value.investorIds && queryParams.value.investorIds.length > 0) {
        reqForm.investorIds = String(queryParams.value.investorIds)
        reqForm.investId = String(queryParams.value.investorIds)
    }
    selectLoading.value = true
    packageNameOption.value = []
    getBatchByInvestIdsApi(reqForm).then((res) => {
        packageNameOption.value = res.data;
    }).finally(() => selectLoading.value = false);
}
</script>

<style lang="scss" scoped>
.title {
    position: relative;
    padding: 10px 20px 10px 30px;
    margin-bottom: 20px;
    background-color: #f9f9f9;

    h3 {
        display: flex;
        font-size: 24px;
        font-weight: bold;
        align-items: center;
        color: #027db4;

        span {
            font-size: 12px;
            font-weight: normal;
            margin-left: 10px;
            color: #666;
        }
    }

    &::before {
        position: absolute;
        content: '';
        width: 14px;
        height: 14px;
        left: 10px;
        border-radius: 50%;
        background-color: #027db4;
    }
}
</style>