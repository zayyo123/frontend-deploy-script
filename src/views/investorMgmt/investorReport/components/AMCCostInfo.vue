<template>
    <div>
        <el-table v-loading="loading" :data="dataList" :max-height="`${isDownload ? 'auto' : '350px'}`">
            <el-table-column align="center" prop="date" label="日期" />
            <el-table-column align="center" prop="packageName" label="资产包名称"  :formatter="row=>row.packageName||'--'" />
            <el-table-column align="center" prop="managementFee" label="当月AMC管理费结算金额(单位：元)">
                <template #default="{ row }">
                    <div>
                        <span v-if="!isEdit">{{ setNumberToFixed(row.managementFee || 0) }}</span>
                        <el-input clearable @input="val => inputRestrict(val, row, 'managementFee')" v-if="isEdit"
                            v-model="row.managementFee" style="width:80%;" placeholder="请输入当月AMC管理费结算金额(单位：元)" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="managementFeeRate" label="管理费点值%">
                <template #default="{ row }">
                    <div>
                        <span v-if="!isEdit">
                            {{ row.managementFeeRate != null ? `${(row.managementFeeRate || 0).toFixed(3)}%` : '' }}
                        </span>
                        <span v-if="isEdit">
                            <el-input clearable @input="val => inputRestrict(val, row, 'managementFeeRate', 3)"
                                v-model="row.managementFeeRate" style="width:80%;" placeholder="请输入管理费点值(%)" />&nbsp;%
                        </span>
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="earningsFromFunds" label="当月AMC资金收益结算金额(单位：元)">
                <template #default="{ row }">
                    <div>{{ setNumberToFixed(row.earningsFromFunds || 0) }} </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="earningsFromFundsRate" label="资金收益点值%">
                <template #default="{ row }">
                    <div>
                        <span v-if="!isEdit">
                            {{ row.earningsFromFundsRate != null ? `${(row.earningsFromFundsRate || 0).toFixed(3)}%` :
                                '' }}
                        </span>
                        <span v-if="isEdit">
                            <el-input clearable @input="val => inputRestrict(val, row, 'earningsFromFundsRate', 3)"
                                v-model="row.earningsFromFundsRate" style="width:80%;"
                                placeholder="请输入资金收益点值（%）" />&nbsp;%
                        </span>
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <div class="tip-msg">AMC资金收益结算金额：（投资金额-已回收金额）*资金收益点值</div>
        <div class="text-right mt10 mb10" v-if="!isDownload">
            <el-button type="primary" v-if="isEdit" v-loading="loading" @click="submit">确认</el-button>
            <el-button type="primary" v-loading="loading" @click="updateCancel('取消')">
                {{ `${isEdit ? '取消' : '修改'}` }} </el-button>
        </div>
    </div>
</template>

<script setup>
import { setNumberToFixed } from '@/utils/common';
import { selectAmcRelatedExpensesApi, updateAmcRelatedExpensesApi } from '@/api/investorMgmt/investorReport';
const { proxy } = getCurrentInstance()
const props = defineProps({
    queryParams: { type: Object, default: {} },
    isDownload: { type: Boolean, default: false }
})
const rangFiles = ["date"];
const loading = ref(false)
const dataList = ref([])
const total = ref(0)
// 是否编辑
const isEdit = ref(false)
// 确定修改
function submit() {
    const reqForm = { relatedExpensesDtoList: dataList.value, relatedExpensesDtoList: dataList.value, ...props.queryParams }
    if (!reqForm.packageNameList || reqForm.packageNameList.length != 1) {
        proxy.$modal.msgWarning('请选择一个资产包！')
        return false
    }

    loading.value = true
    updateAmcRelatedExpensesApi(reqForm).then(res => {
        proxy.$modal.msgSuccess('操作成功！')
        getList()
        isEdit.value = false
    }).finally(() => loading.value = false)
}

function updateCancel(type) {
    isEdit.value = !isEdit.value
    if (type == '取消') {
        getList()
    }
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
function inputRestrict(val, formObj, filedName, len = 2) {
    formObj[filedName] = val.replace(/[^(0-9.)]/g, '')
    const decimalsIndex = val.indexOf('.')
    if (decimalsIndex > -1) {
        const decimals = val.slice(decimalsIndex)
        if (decimals.length > 3) {
            formObj[filedName] = (+val).toFixed(len)
        }
    }
}
defineExpose({ getList })
</script>

<style lang="scss" scoped>
.tip-msg {
    margin-top: 10px;
    color: #666;
    font-size: 14px;
    text-align: right;
}
</style>