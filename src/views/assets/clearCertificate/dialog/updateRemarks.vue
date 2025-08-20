<template>
    <el-dialog title="编辑备注" v-model="open" append-to-body :before-close="cancel" width="650px">
        <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
            <el-form-item label="备注" prop="remark">
                <el-input v-model="form.remark" placeholder="请输入备注" :maxlength="300" :rows="5" type="textarea" />
            </el-form-item>
        </el-form>
        <template #footer>
            <div>
                <el-button :loading="loading" @click="cancel">取消</el-button>
                <el-button :loading="loading" @click="submit" type="primary">确定</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script setup>
import { updateClearCertificateRemarkApi, } from '@/api/assets/clearCertificate.js'
const props = defineProps({
    getList: { type: Function, default: () => { } }
})
const { proxy } = getCurrentInstance()
const data = reactive({
    form: {},
    rules: {
        proof: [{ required: true, message: '请上传结清证明', trigger: 'blur' }],
    }
})
const loading = ref(false)
const open = ref(false)
const { form, rules } = toRefs(data)
function submit() {
    proxy.$refs['formRef'].validate(valid => {
        if (valid) {
            const reqForm = JSON.parse(JSON.stringify(form.value))
            loading.value = true
            updateClearCertificateRemarkApi(reqForm).then(res => {
                if (res.code == 200) {
                    cancel()
                    props.getList && props.getList()
                }
            }).finally(() => loading.value = false)
        }
    })
}
function openDialog(data) {
    open.value = true
    form.value = data
}

function cancel() {
    open.value = false
    form.value = {}
}
defineExpose({ openDialog })
</script>
<style lang="scss" scoped>
.tip-msg {
    padding: 0 40px;

    .sub-msg {
        padding-left: 43px;
    }
}
</style>