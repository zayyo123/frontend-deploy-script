<template>
    <div>
        <el-table v-loading="loading" :data="dataList" :max-height="`${isDownload ? 'auto' : '350px'}`">
            <el-table-column label="资产批次号" prop="assetBatchNumber" />
            <el-table-column label="资产包名称" prop="assetPackageName" />
            <el-table-column label="债权方" prop="creditorpropy" />
            <el-table-column label="资产包总债权金额(单位：元)" prop="totalAssetPackageClaimsAmount">
                <template #default="{ row }">
                    <div>{{ setNumberToFixed(row.totalAssetPackageClaimsAmount) }} </div>
                </template>
            </el-table-column>
            <el-table-column label="剩余债权金额(单位：元)" prop="remainingClaimsAmount">
                <template #default="{ row }">
                    <div>{{ setNumberToFixed(row.remainingClaimsAmount) }} </div>
                </template>
            </el-table-column>
            <el-table-column label="总债权本金(单位：元)" prop="totalClaimsPrincipal">
                <template #default="{ row }">
                    <div>{{ setNumberToFixed(row.totalClaimsPrincipal) }} </div>
                </template>
            </el-table-column>
            <el-table-column label="剩余债权本金(单位：元)" prop="remainingClaimsPrincipal">
                <template #default="{ row }">
                    <div>{{ setNumberToFixed(row.remainingClaimsPrincipal) }} </div>
                </template>
            </el-table-column>
            <el-table-column label="总笔数" prop="totalCount" />
            <el-table-column label="已结清笔数" prop="settledCount" />
            <el-table-column label="当月可委案笔数(资产包总笔数-已结清-已停催)" prop="availableCommissionCountThisMonth" />
            <el-table-column label="当月委案比例(当月委案笔数/当月可委案笔数)" prop="commissionRatioThisMonth">
                <template #default="{ row }">
                    <div>{{ (row.commissionRatioThisMonth ? +row.commissionRatioThisMonth : 0).toFixed(3) }}% </div>
                </template>
            </el-table-column>
            <el-table-column label="当月已委案笔数" prop="commissionedCountThisMonth" />
            <el-table-column label="当月委案本金(债权本金)" prop="commissionedPrincipalThisMonth">
                <template #default="{ row }">
                    <div>{{ setNumberToFixed(row.commissionedPrincipalThisMonth) }} </div>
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
        dataList.value = res.rows
        total.value = res.total
    }).finally(() => loading.value = false)
}
defineExpose({ getList })
</script>

<style lang="scss" scoped></style>