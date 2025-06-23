<template>
    <el-dialog title="选择时间" v-model="open" width="550px" append-to-body :before-close="cancel">
        <el-form :model="form" :rules="rules" ref="formRef" label-width="auto">
            <el-form-item label="请选择需要修改的时间" prop="repaymentTime">
                <el-date-picker v-model="form.repaymentTime" value-format="YYYY-MM-DD" type="date"
                    placeholder="请选择需要修改的时间" style="width: 240px" />
            </el-form-item>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button :loading="loading" @click="submit" type="primary">确定</el-button>
                <el-button :loading="loading" @click="cancel">取 消</el-button>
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
    open.value = true;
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