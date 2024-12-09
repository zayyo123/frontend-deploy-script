<template>
    <div class="mb20">
        <div class="title two-sided-layout">
            <h3>批次回收率情况 <span>注：数据每日23：00更新，每月底保存一份当月数据</span></h3>
            <el-button type="primary" :loading="loading" @click="handleAllDownload">全局导出</el-button>
        </div>
        <el-form inline label-width="100px" ref="queryRef" :model="queryParams">
            <el-form-item label="日期" prop="date">
                <el-select v-model="queryParams.date" style="width:240px" placeholder="请选择日期">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item label="投资人" prop="investorIds">
                <el-select v-model="queryParams.investorIds" style="width:240px" placeholder="请选择投资人">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item label="资产包名称" prop="packageNameList">
                <el-select v-model="queryParams.packageNameList" style="width:240px" placeholder="请选择资产包名称">
                    <el-option />
                </el-select>
            </el-form-item>
            <el-form-item>
                <el-button :loading="loading" @click="antiShake(resetQuery)">重置</el-button>
                <el-button :loading="loading" type="success" @click="antiShake(handleQuery)">搜索</el-button>
                <el-button :loading="loading" type="primary" @click="antiShake(handleDownload)">导出</el-button>
            </el-form-item>
        </el-form>
        <BatchRecoveryTable />
    </div>
</template>

<script setup>
import BatchRecoveryTable from '../components/batchRecoveryTable'
const loading = ref(false)
const queryParams = ref({})
function getList() {

}

// 全局导出
function handleAllDownload() {

}

// 导出
function handleDownload() {

}
// 重置
function resetQuery() {
    queryParams.value = {}
    getList()
}
// 搜索
function handleQuery() {
    queryParams.value.pageNum = 1
    getList()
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