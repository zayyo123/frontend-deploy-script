<template>
    <!-- <div class="mb20">
        <div class="title two-sided-layout">
            <h3>委案情况报表 <span>注：数据实时更新，每天23:00保存一份当天数据，每月底保存一份当月数据</span></h3>
        </div>
        <el-form inline label-width="100px" ref="queryRef" :model="queryParams">
            <el-form-item label="日期" prop="date">
                <el-date-picker style="width:320px" v-model="queryParams.date" value-format="YYYY-MM-DD"
                    type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" />
            </el-form-item>
            <el-form-item label="批次号" prop="batchNums">
                <el-select v-model="queryParams.batchNums" clearable multiple collapse-tags placeholder="请输入或选择批次号"
                    filterable style="width: 320px">
                    <el-option v-for="item in batchNumOption" :key="item.batchNum" :label="item.batchNum"
                        :value="item.batchNum" />
                </el-select>
            </el-form-item>
            <el-form-item label="转让方" prop="entrustingPartyId">
                <el-select v-model="queryParams.entrustingPartyId" placeholder="请输入或选择转让方" clearable filterable
                    :reserve-keyword="false" @focus="getOwnerOptionsFun" style="width: 320px">
                    <el-option v-for="item in ownerOptions" :key="item.code" :label="item.info" :value="item.code" />
                </el-select>
            </el-form-item>
            <el-form-item label="资产包名称" prop="packageNameList">
                <el-select v-model="queryParams.packageNameList" clearable multiple collapse-tags
                    placeholder="请输入或选择资产包名称" filterable style="width: 320px">
                    <el-option v-for="item in batchNumOption" :key="item.packageName" :label="item.packageName"
                        :value="item.packageName" />
                </el-select>
            </el-form-item>
            <el-form-item>
                <el-button :loading="loading" @click="antiShake(resetQuery)">重置</el-button>
                <el-button :loading="loading" type="success" @click="antiShake(handleQuery)">搜索</el-button>
                <el-button :loading="loading" type="primary" @click="handleDownload('导出', '委案情况报表')">导出</el-button>
            </el-form-item>
        </el-form>
        <CommissionStatusInfo :queryParams="queryParams" ref="CommissionStatusInfoRef" />
    </div> -->
</template>

<script setup>
import { getOwners } from "@/api/assets/casemanage.js";
// import CommissionStatusInfo from '../components/commissionStatusInfo';
const props = defineProps({
    backOption: { type: Array, default: [] },
    investorOption: { type: Array, default: [] },
    batchNumOption: { type: Array, default: [] },
    handleDownload: { type: Function, default: () => { } }
})
const { proxy } = getCurrentInstance()
const loading = ref(false)
const queryParams = ref({})
const ownerOptions = ref([]);
// 重置
function resetQuery() {
    queryParams.value = {}
    nextTick(() => {
        proxy.$refs['CommissionStatusInfoRef'].getList()
    })
}
// 搜索
function handleQuery() {
    queryParams.value.pageNum = 1
    nextTick(() => {
        proxy.$refs['CommissionStatusInfoRef'].getList()
    })
}
//获取转让方
function getOwnerOptionsFun() {
    getOwners().then((res) => {
        ownerOptions.value = res.data;
    });
}
defineExpose({ handleQuery, queryParams: queryParams.value})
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