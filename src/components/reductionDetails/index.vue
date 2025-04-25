<template>
    <el-dialog title="减免详情" v-model="open" :before-close="cancel" width="850px" append-to-body>
        <div class="reduction-area">
            <el-form :model="form" label-width="150px">
                <el-form-item label="减免方案" prop="recordType">
                    {{ reductionWayEnum[form.recordType] }}
                </el-form-item>
                <el-form-item label="减免应还金额" prop="amountAfterDeduction">
                    {{ numFilter(form.amountAfterDeduction) }}
                </el-form-item>
                <el-form-item label="减免金额" prop="amountDeduction">
                    {{ numFilter(form.amountDeduction) }}
                </el-form-item>
                <el-form-item label="减免申请原因" prop="reliefReason">
                    {{ form.reliefReason }}
                </el-form-item>
                <el-form-item label="减免时效" prop="reliefValidity">
                    {{ form.reliefValidity }}
                </el-form-item>
            </el-form>
            <el-table :data="form.planVoList || []" height="200px">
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
function openDialog(data) {
    getReductionByIdApi(data).then(res => {
        form.value = res.data
        open.value = true
    })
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