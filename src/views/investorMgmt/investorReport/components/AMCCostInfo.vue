<template>
    <div>
        <el-table v-loading="loading" :data="dataList" max-height="350px">
            <el-table-column align="center" prop="date" label="日期" />
            <el-table-column align="center" prop="packageName" label="资产包名称" />
            <el-table-column align="center" prop="managementFee" label="当月AMC管理费结算金额(单位：元)">
                <template #default="{ row }">
                    <div>
                        <el-input v-model="row.managementFee" style="width:80%;" type="number"
                            placeholder="请输入当月AMC管理费结算金额" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="managementFeeRate" label="管理费点值%">
                <template #default="{ row }">
                    <div>
                        <el-input v-model="row.managementFeeRate" style="width:80%;" type="number"
                            placeholder="请输入管理费点值" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="earningsFromFunds" label="当月AMC资金收益结算金额(单位：元)" />
            <el-table-column align="center" prop="earningsFromFundsRate" label="资金收益点值%">
                <template #default="{ row }">
                    <div>
                        <el-input v-model="row.earningsFromFundsRate" style="width:80%;" type="number"
                            placeholder="请输入资金收益点值" />
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <div class="text-right mt10 mb10">
            <el-button type="primary" v-loading="loading" @click="edit">修改</el-button>
        </div>
        <!-- <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" /> -->
    </div>
</template>

<script setup>
import { selectAmcRelatedExpensesApi, updateAmcRelatedExpensesApi } from '@/api/investorMgmt/investorReport';
const { proxy } = getCurrentInstance()
const props = defineProps({
    queryParams: { type: Object, default: {} }
})
const rangFiles = ["date"];
const loading = ref(false)
const dataList = ref([])
const total = ref(0)
// 确定修改
function edit() {
    const reqForm = { ...JSON.parse(JSON.stringify(props.queryParams)), relatedExpensesDtoList: dataList.value }
    if (!reqForm.batchNums) {
        proxy.$modal.msgWarning('请选择批次号！')
        return false
    }
    loading.value = true
    updateAmcRelatedExpensesApi(reqForm).then(res => {
        proxy.$modal.msgSuccess('操作成功！')
        getList()
    }).finally(() => loading.value = false)
}
getList()
function getList() {
    const reqForm = proxy.addFieldsRange(props.queryParams, rangFiles)
    loading.value = true
    selectAmcRelatedExpensesApi(reqForm).then(res => {
        dataList.value = res.rows
        total.value = res.total
    }).finally(() => loading.value = false)
}
defineExpose({ getList })
</script>

<style lang="scss" scoped></style>