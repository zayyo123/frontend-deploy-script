<template>
    <div>
        <el-table v-loading="loading" :data="dataList" :max-height="`${isDownload ? 'auto' : '350px'}`">
            <el-table-column label="资产批次号" part="" />
            <el-table-column label="资产包名称" part="" />
            <el-table-column label="债权方" part="" />
            <el-table-column label="资产包总债权金额(单位：元)" part="">
                <template #default="{ row }">
                    <div>{{ setNumberToFixed(row) }} </div>
                </template>
            </el-table-column>
            <el-table-column label="剩余债权金额(单位：元)" part="">
                <template #default="{ row }">
                    <div>{{ setNumberToFixed(row) }} </div>
                </template>
            </el-table-column>
            <el-table-column label="总债权本金(单位：元)" part="">
                <template #default="{ row }">
                    <div>{{ setNumberToFixed(row) }} </div>
                </template>
            </el-table-column>
            <el-table-column label="剩余债权本金(单位：元)" part="">
                <template #default="{ row }">
                    <div>{{ setNumberToFixed(row) }} </div>
                </template>
            </el-table-column>
            <el-table-column label="总笔数" part="" />
            <el-table-column label="已结清笔数" part="" />
            <el-table-column label="当月可委案笔数(资产包总笔数-已结清-已停催)" part="" />
            <el-table-column label="当月委案比例(当月委案笔数/当月可委案笔数)" part="">
                <template #default="{ row }">
                    <div>{{ row }}% </div>
                </template>
            </el-table-column>
            <el-table-column label="当月已委案笔数" part="" />
            <el-table-column label="当月委案本金(债权本金)" part="">
                <template #default="{ row }">
                    <div>{{ setNumberToFixed(row) }} </div>
                </template>
            </el-table-column>
        </el-table>
    </div>
</template>

<script setup>
import { setNumberToFixed } from '@/utils/common';
import { getAssetReportDtoRespApi } from '@/api/investorMgmt/investorReport';
const props = defineProps({
    queryParams: { type: Object, default: {} },
    isDownload: { type: Boolean, default: false }
})
const loading = ref(false)
getList()
function getList() {
    getAssetReportDtoRespApi(props.queryParams).then(res => {
        console.log(1111111, res)
    })
}
defineExpose({ getList })
</script>

<style lang="scss" scoped></style>