<template>
    <el-dialog title="通过" append-to-body width="500px" v-model="open" :before-close="cancel">
        <!-- <el-form :model="form" :rules="rules" label-width="100px" ref="formRef">
            <el-form-item label="减免时效" prop="reliefValidity">
                <el-date-picker v-model="queryParams.reliefValidity" style="width: 240px" value-format="YYYY-MM-DD"
                    type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" />
            </el-form-item>
        </el-form> -->
        <div class="tip-msg">该操作将通过选中的申请，是否继续？</div>
        <template #footer>
            <div class="text-right">
                <el-button :loading="loading" @click="cancel">取消</el-button>
                <el-button :loading="loading" type="primary" @click="submit">确认</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script setup>
import { reductionPass, } from "@/api/assets/caseApprove/reduction";
const props = defineProps({
    getList: { type: Function }
})
const { proxy } = getCurrentInstance()
const open = ref(false)
const loading = ref(false)
const data = reactive({
    form: {},
    rules: {
        reliefValidity: [{ required: true, message: '请选择减免时效！', trigger: 'blur' }]
    }
})
const { form, rules } = toRefs(data)
function submit() {
    // proxy.$refs['formRef'].validate((valid) => {
        // if (valid) {
            loading.value = true
            reductionPass(form.value).then((res) => {
                cancel()
                props.getList && props.getList()
                proxy.$modal.msgSuccess('操作成功！')
            }).finally(() => loading.value = false);
        // }
    // })
}

// 打开
function openDialog(data) {
    form.value = data
    open.value = true
}

// 关闭
function cancel() {
    open.value = false
    proxy.resetForm('formRef')
    form.value = {}
}

defineExpose({ openDialog })
</script>
<style lang="scss" scoped>
.tip-msg {
    font-size: 14px;
    color: #999;
}
</style>