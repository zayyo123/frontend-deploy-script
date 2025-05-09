<template>
    <el-dialog title="减免详情" v-model="open" :before-close="cancel" width="850px" append-to-body>
        <div class="reduction-area">
            <el-form :model="form" label-width="150px">
                <el-form-item label="减免方案" prop="recordType">
                    {{ reductionWayEnum[form.recordType] }}
                </el-form-item>
                <el-form-item label="减免应还金额" prop="amountAfterDeduction">
                    {{ numFilter(form.amountAfterDeduction) }}元
                </el-form-item>
                <el-form-item label="委托金额" prop="yhDebtAmount">
                    {{ numFilter(form.yhDebtAmount) }}元
                </el-form-item>
                <el-form-item label="减免金额" prop="amountDeduction">
                    {{ numFilter(form.amountDeduction) }}元
                </el-form-item>
                <el-form-item label="减免申请原因" prop="reliefReason">
                    {{ form.reliefReason }}
                </el-form-item>
                <el-form-item label="减免时效" prop="reliefValidity">
                    {{ form.reliefValidity }}
                </el-form-item>
                <el-form-item label="备注" prop="reason">
                    {{ form.reason }}
                </el-form-item>
            </el-form>
            <el-table :data="dataList" height="200px">
                <el-table-column label="还款期数" prop="hkPeriodsNumber" align="center" />
                <el-table-column label="应还日期" prop="yhDate" align="center" />
                <el-table-column label="应还总额" prop="jhYhMoney" :formatter="row => numFilter(row.jhYhMoney)"
                    align="center" />
            </el-table>
        </div>

    </el-dialog>
</template>

<script setup>
import { reductionWayEnum } from "@/utils/enum";
import { getReductionByIdApi } from "@/api/approval/reduction";
const open = ref(false)
const loading = ref(false)
const form = ref({})
const dataList = ref([])
function openDialog(data) {
    loading.value = true
    getReductionByIdApi(data).then(res => {
        const planVoList = res.data.planVoList || []
        const jhYhMoneySum = planVoList.reduce((sum, v) => sum += v.jhYhMoney, 0)
        dataList.value = [...planVoList, { hkPeriodsNumber: `总计${planVoList.length}期`, jhYhMoney: jhYhMoneySum, yhDate: '--' }]
        form.value = res.data
        open.value = true
    }).finally(() => loading.value = false)
}
function cancel() {
    open.value = false
    loading.value = false
    form.value = {}
}
defineExpose({ openDialog })
</script>

<style lang="scss" scoped>
.reduction-area {
    max-height: 65vh;
    padding: 0 20px;
    overflow: auto;
}
</style>