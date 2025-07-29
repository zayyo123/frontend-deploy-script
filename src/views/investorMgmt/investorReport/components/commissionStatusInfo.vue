<template>
    <div>
        <el-table v-loading="loading" :data="dataList" :max-height="`${isDownload ? 'auto' : '350px'}`">
            <el-table-column label="资产批次号" align="center" prop="assetBatchNumber" />
            <el-table-column label="资产包名称" align="center" prop="assetPackageName" :formatter="row=>row.assetPackageName||'--'" />
            <el-table-column label="债权方" align="center" prop="creditorParty" width="120" />
            <el-table-column prop="totalAssetPackageClaimsAmount">
                <template #header>
                    <div class="text-center">资产包总债权金额<br />(单位：元)</div>
                </template>
                <template #default="{ row }">
                    <div class="text-center">{{ setNumberToFixed(row.totalAssetPackageClaimsAmount) }} </div>
                </template>
            </el-table-column>
            <el-table-column prop="remainingClaimsAmount" width="120">
                <template #header>
                    <div class="text-center">剩余债权金额<br />(单位：元)</div>
                </template>
                <template #default="{ row }">
                    <div class="text-center">{{ setNumberToFixed(row.remainingClaimsAmount) }} </div>
                </template>
            </el-table-column>
            <el-table-column prop="totalClaimsPrincipal" width="100">
                <template #header>
                    <div class="text-center">总债权本金<br />(单位：元)</div>
                </template>
                <template #default="{ row }">
                    <div class="text-center">{{ setNumberToFixed(row.totalClaimsPrincipal) }} </div>
                </template>
            </el-table-column>
            <el-table-column prop="remainingClaimsPrincipal" width="120">
                <template #header>
                    <div class="text-center">剩余债权本金<br />(单位：元)</div>
                </template>
                <template #default="{ row }">
                    <div class="text-center">{{ setNumberToFixed(row.remainingClaimsPrincipal) }} </div>
                </template>
            </el-table-column>
            <el-table-column label="总笔数" align="center" prop="totalCount" width="100" />
            <el-table-column label="已结清笔数" align="center" prop="settledCount" width="100" />
            <el-table-column label="当月可委案笔数" align="center" prop="availableCommissionCountThisMonth" width="120">
                <template #header>
                    <div class="text-center">当月可委案笔数<br />(资产包总笔数-已结清-已停催)</div>
                </template>
            </el-table-column>
            <el-table-column prop="commissionRatioThisMonth">
                <template #header>
                    <div class="text-center">当月委案比例<br />(当月委案笔数/当月可委案笔数)</div>
                </template>
                <template #default="{ row }">
                    <div class="text-center">{{ (row.commissionRatioThisMonth ? +row.commissionRatioThisMonth :
                        0).toFixed(3) }}% </div>
                </template>
            </el-table-column>
            <el-table-column label="当月已委案笔数" align="center" prop="commissionedCountThisMonth" />
            <el-table-column prop="commissionedPrincipalThisMonth" width="120">
                <template #header>
                    <div class="text-center">当月委案本金<br />(债权本金)</div>
                </template>
                <template #default="{ row }">
                    <div class="text-center">{{ setNumberToFixed(row.commissionedPrincipalThisMonth) }} </div>
                </template>
            </el-table-column>
        </el-table>
    </div>
</template>

<script setup>
import { setNumberToFixed } from '@/utils/common';
import { getAssetReportDtoRespApi } from '@/api/investorMgmt/investorReport';
const { proxy } = getCurrentInstance()
const props = defineProps({
    queryParams: { type: Object, default: {} },
    isDownload: { type: Boolean, default: false }
})
const rangFiles = ["date"];
const total = ref(0)
const dataList = ref([])
const loading = ref(false)
getList()
function getList() {
    const reqForm = proxy.addFieldsRange(props.queryParams, rangFiles)
    loading.value = true
    getAssetReportDtoRespApi(reqForm).then(res => {
        dataList.value = res.data.assetManageList
        total.value = res.data.total
    }).finally(() => loading.value = false)
}
defineExpose({ getList })
</script>

<style lang="scss" scoped></style>