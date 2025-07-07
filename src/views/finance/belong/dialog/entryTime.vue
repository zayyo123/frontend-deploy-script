<template>
    <el-dialog title="修正入账时间" v-model="open" width="550px" append-to-body :before-close="cancel">
        <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
            <el-form-item label="入账时间" prop="entryTime">
                <el-date-picker v-model="form.entryTime" value-format="YYYY-MM-DD" type="date" placeholder="请选择入账时间" />
            </el-form-item>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button type="primary" :loading="loading" @click="submit">确定</el-button>
                <el-button @click="cancel" :loading="loading">取 消</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
import { updateCorrectionApi } from "@/api/finance/belong";
const { proxy } = getCurrentInstance();
const props = defineProps({
    getList: { type: Function, default: () => { } }
})
const open = ref(false);
const loading = ref(false);
const data = reactive({
    form: {},
    rules: {},
});
const { form, rules } = toRefs(data);

//提交
function submit() {
    loading.value = true;
    updateCorrectionApi(form.value).then(() => {
        cancel();
        props.getList();
        proxy.$modal.msgSuccess("保存成功！");
    }).finally(() => loading.value = false);
}
function openDialog(data) {
    open.value = true
    form.value = JSON.parse(JSON.stringify(data.row))
    form.value.id = data.billId
    form.value.ids = [data.billId]
    form.value.allQuery = false
}

//取消
function cancel() {
    proxy.resetForm("formRef");
    form.value = {};
    open.value = false;
}
defineExpose({ openDialog })
</script>