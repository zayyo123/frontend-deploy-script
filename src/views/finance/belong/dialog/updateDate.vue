<template>
    <el-dialog :title="title" v-model="open" width="550px" append-to-body :before-close="cancel">
        <el-form :model="form" :rules="rules" ref="formRef" label-width="auto">
            <el-form-item label="请选择需要修改的时间" prop="date">
                <el-date-picker v-model="form.date" value-format="YYYY-MM-DD" type="date" placeholder="请选择需要修改的时间"
                    style="width: 240px" />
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
import { financialUpdateBelongTimeApi, } from "@/api/finance/belong";
const { proxy } = getCurrentInstance();
const props = defineProps({
    query: { type: Object, default: {} },
    getList: { type: Function, default: () => { } }
})
const titleInfo = { belongTime: '绑定归属时间', lockTime: '绑定锁定时间' }
const title = ref('绑定归属时间')
const fileName = ref(null)
const open = ref(false)
const loading = ref(false)
const data = reactive({
    form: {},
    rules: {},
});
const { form, rules } = toRefs(data);
//提交
function submit() {
    proxy.$refs['formRef'].validate(valid => {
        if (valid) {
            loading.value = true;
            let reqForm = JSON.parse(JSON.stringify(props.query))
            if (!reqForm.allQuery) {
                reqForm.ids = reqForm.originalIds
            }
            reqForm[fileName.value] = form.value.date
            financialUpdateBelongTimeApi(reqForm).then(() => {
                proxy.$modal.msgSuccess("保存成功！");
                props.getList && props.getList();
                cancel();
            }).finally(() => loading.value = false)
        }
    })
}
function openDialog(data) {
    open.value = true;
    fileName.value = data.fileName
    title.value = titleInfo[data.fileName]
}
//取消
function cancel() {
    proxy.resetForm("formRef");
    form.value = {};
    open.value = false;
    loading.value = false;
    fileName.value = null
    title.value = null
}
defineExpose({ openDialog })
</script>

<style></style>