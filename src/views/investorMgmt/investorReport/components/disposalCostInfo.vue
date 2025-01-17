<template>
    <div>
        <el-table v-loading="loading" :data="dataList" :max-height="`${isDownload ? 'auto' : '350px'}`">
            <el-table-column align="center" prop="date" label="日期" />
            <el-table-column align="center" prop="packageName" label="资产包名称" />
            <el-table-column align="center" prop="theAmountCredited" label="实际入账金额(单位：元)">
                <template #default="{ row }">
                    <div>
                        <span v-if="!isEdit">{{ setNumberToFixed(row.theAmountCredited || 0) }}</span>
                        <InputNum v-else v-model="row.theAmountCredited" clearable placeholder="请输入实际入账金额(单位：元)"
                            style="width:90%;" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="settlementAmount" label="处置费用结算金额(单位：元)">
                <template #default="{ row }">
                    <div>
                        <span v-if="!isEdit">
                            {{ row.settlementAmount != null ? setNumberToFixed(row.settlementAmount || 0) : '' }}
                        </span>
                        <InputNum v-else v-model="row.settlementAmount" clearable placeholder="请输入处置费用结算金额(单位：元)"
                            style="width:90%;" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="settlementAmountRate" label="处置费点值%">
                <template #default="{ row }">
                    <div>
                        <span v-if="!isEdit">
                            {{ row.settlementAmountRate != null ? `${(row.settlementAmountRate || 0).toFixed(3)}%` : ''
                            }}
                        </span>
                        <span v-else>
                            <InputNum v-model="row.settlementAmountRate" clearable placeholder="请输入处置费点值(%)"
                                style="width:90%;" decimals="3" />&nbsp;%
                        </span>
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="officialFees" label="官费(单位：元)">
                <template #default="{ row }">
                    <div>
                        <span v-if="!isEdit">
                            {{ row.officialFees != null ? setNumberToFixed(row.officialFees || 0) : '' }}
                        </span>
                        <InputNum v-else v-model="row.officialFees" clearable placeholder="请输入官费(单位：元)"
                            style="width:90%;" />
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <div class="text-right mt10 mb10" v-if="!isDownload">
            <el-button type="primary" v-if="isEdit" v-loading="loading" @click="submit">确认</el-button>
            <el-button type="primary" v-loading="loading" @click="isEdit = !isEdit">
                {{ `${isEdit ? '取消' : '修改'}` }} </el-button>
        </div>
        <!-- <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" /> -->
        <Bar :dataInfo="barInfo" :key="barInfo" title="处置费用表" id="disposalCostInfo-bar" />
    </div>
</template>

<script setup>
import { selectDisposalCostsApi, updateDisposalCostsApi } from '@/api/investorMgmt/investorReport';
import Bar from '../echarts/Bar';
import { setNumberToFixed } from '@/utils/common';
const { proxy } = getCurrentInstance()
const props = defineProps({
    queryParams: { type: Object, default: {} },
    isDownload: { type: Boolean, default: false }
})
const rangFiles = ["date"];
const dataList = ref([])
const barInfo = ref({})
const isEdit = ref(false)
const loading = ref(false)
// 确定修改
function submit() {
    const reqForm = { disposalCostsDtoList: dataList.value, ...props.queryParams }
    if (!reqForm.packageNameList || reqForm.packageNameList.length != 1) {
        proxy.$modal.msgWarning('请选择一个资产包！')
        return false
    }

    loading.value = true
    updateDisposalCostsApi(reqForm).then(res => {
        proxy.$modal.msgSuccess('操作成功！')
        getList()
        isEdit.value = false
    }).finally(() => loading.value = false)
}
function inputRestrict(val, formObj, filedName, len = 2, regType = 0) {
    const regTypeInfo = { 0: /[^(0-9.)]/g, 1: /[^0-9]/g }
    formObj[filedName] = val.replace(regTypeInfo[regType], '')
    const decimalsIndex = val.indexOf('.')
    if (decimalsIndex > -1) {
        const decimals = val.slice(decimalsIndex)
        if (decimals.length > 3) {
            formObj[filedName] = (+val).toFixed(len)
        }
    }
}
getList()
function getList() {
    const reqForm = proxy.addFieldsRange(props.queryParams, rangFiles)
    loading.value = true
    selectDisposalCostsApi(reqForm).then(res => {
        dataList.value = res.data.disposalCostsDtoList.rows
        getDataBar(res.data.disposalCostsDtoMonthList)
    }).finally(() => loading.value = false)
}
// 获取柱状图数据
function getDataBar(dataList) {
    const xAxisData = []
    const seriesData = []
    const legendData = ['处置费用结算金额', '官费']
    const label = { show: true, position: 'top' }
    const seriesObj = {
        '处置费用结算金额': {
            name: '处置费用结算金额',
            type: 'bar',
            label,
            itemStyle: { color: '#bcddff' },
            data: []
        },
        '官费': {
            name: '官费',
            type: 'bar',
            label,
            itemStyle: { color: '#72b7ff' },
            data: []
        },
    }
    let maxValue = 0
    dataList.forEach(v => {
        xAxisData.push(v.date)
        const settlementAmount = v.settlementAmount || 0
        const officialFees = v.officialFees || 0
        maxValue = Math.max(maxValue, settlementAmount, officialFees)
        seriesObj['处置费用结算金额'].data.push(settlementAmount)
        seriesObj['官费'].data.push(officialFees)
    })
    for (const key in seriesObj) {
        if (Object.prototype.hasOwnProperty.call(seriesObj, key)) {
            seriesData.push(seriesObj[key])
        }
    }
    barInfo.value = { xAxisData, seriesData, maxValue, legendData }
}
defineExpose({ getList })
</script>


<style lang="scss" scoped></style>