<template>
    <el-dialog title="编辑" v-model="open" width="950px" append-to-body :before-close="cancel">
        <el-form :model="form" :inline="true" :rules="rules" ref="formRef" label-width="180px">
            <template v-if="!form.caseId">
                <el-form-item label="还款金额" prop="repaymentMoney">
                    <el-input v-model="form.repaymentMoney" v-inputMoney placeholder="请输入还款金额" style="width: 240px" />
                </el-form-item>
                <el-form-item label="交易时间" prop="repaymentTime">
                    <el-date-picker v-model="form.repaymentTime" value-format="YYYY-MM-DD" type="date" placeholder="请选择交易时间"
                        style="width: 240px" />
                </el-form-item>
                <el-form-item label="转账人账号" prop="bankCardNumber">
                    <el-input v-model="form.bankCardNumber" placeholder="请输入转账人账号" clearable style="width: 240px" />
                </el-form-item>
                <el-form-item label="转账人姓名" prop="transferorName">
                    <el-input v-model="form.transferorName" placeholder="请输入转账人姓名" clearable style="width: 240px" />
                </el-form-item>
                <el-form-item label="交易流水号" prop="orderNo">
                    <el-input v-model="form.orderNo" placeholder="请输入交易流水号" clearable style="width: 240px" />
                </el-form-item>
            </template>
            <div>
                <el-form-item label="备注" prop="remark" style="width: 850px">
                    <el-input type="textarea" v-model="form.remark" placeholder="请输入" show-word-limit maxlength="255"
                        :rows="3" />
                </el-form-item>
            </div>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button type="primary" :loading="loading" @click="submit">确定</el-button>
                <el-button @click="cancel">取 消</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
import { getBillDetails, editBill, } from "@/api/finance/belong";
const { proxy } = getCurrentInstance();
const props = defineProps({
    getList: { type: Function, default: () => { } }
})
const open = ref(false)
const loading = ref(false)
const data = reactive({
    form: {},
    rules: {},
});
const { form, rules } = toRefs(data);
//提交
function submit() {
    loading.value = true;
    editBill(form.value).then(() => {
        proxy.$modal.msgSuccess("保存成功！");
        props.getList && props.getList();
        cancel();
    }).finally(() => loading.value = false);
}
function openDialog(data) {
    getBillDetails({id:data.billId}).then((res) => {
        form.value = res.data;
        open.value = true;
    });
}
//取消
function cancel() {
    proxy.resetForm("formRef");
    form.value = {};
    open.value = false;
    loading.value = false;
}
defineExpose({ openDialog })
</script>

<style></style>