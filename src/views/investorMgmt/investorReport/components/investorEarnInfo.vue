<template>
    <div>
        <el-table v-loading="loading" :data="dataList" max-height="350px">
            <el-table-column align="center" prop="packageName" label="资产包名称" />
            <el-table-column align="center" prop="redemptionOrder" label="兑付顺序" />
            <el-table-column align="center" prop="investorName" label="投资方名称" />
            <el-table-column align="center" prop="theAmountRecovered" label="投资金额(单位：元)">
                <template #default="{ row }">
                    <div>
                        <el-input v-model="row.theAmountInvested" placeholder="请输入投资金额(单位：元)" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" label="已回收金额(单位：元)">
                <template #default="{ row }">
                    <div>
                        <el-input v-model="row.theAmountRecovered" placeholder="请输入已回收金额(单位：元)" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" label="已实现收益(单位：元)">
                <template #default="{ row }">
                    <div>
                        <el-input v-model="row.realizedGains" placeholder="请输入已实现收益(单位：元)" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" label="已收取管理费(单位：元)">
                <template #default="{ row }">
                    <div>
                        <el-input v-model="row.managementFee" placeholder="请输入已收取管理费(单位：元)" />
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        <div class="two-sided-layout">
            <Line />
            <Bar />
        </div>
    </div>
</template>

<script setup>
import { selectInvestorReturnsApi } from '@/api/investorMgmt/investorReport';
import Bar from '../echarts/Bar';
import Line from '../echarts/Line';
const { proxy } = getCurrentInstance()
const props = defineProps({
    queryParams: { type: Object, default: {} }
})
const rangFiles = ["date"];
const dataList = ref([])
const loading = ref(false)
const total = ref(0)
getList()
function getList() {
    const reqForm = proxy.addFieldsRange(props.queryParams, rangFiles)
    loading.value = true
    selectInvestorReturnsApi(reqForm).then(res => {
        dataList.value = res.data.aggregateDataList
    }).finally(() => loading.value = false)
}
defineExpose({ getList })
</script>


<style lang="scss" scoped></style>