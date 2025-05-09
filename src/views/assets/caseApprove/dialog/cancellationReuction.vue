<template>
    <el-dialog title="作废减免" append-to-body width="560px" v-model="open" :before-close="cancel">
        <el-form :model="form" :rules="rules" label-width="auto" ref="formRef">
            <el-form-item label="请填写作废原因" prop="reasonInvalidation">
                <el-input placeholder="请输入作废原因" v-model="form.reasonInvalidation" show-word-limit type="textarea"
                    rows="5" maxlength="50" />
            </el-form-item>
        </el-form>
        <template #footer>
            <div class="text-right">
                <el-button :loading="loading" @click="cancel">取消</el-button>
                <el-button :loading="loading" type="primary" @click="submit">确认</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script setup>
import { reductionInvalidatedApi } from '@/api/approval/reduction'
const props = defineProps({
    getList: { type: Function, default: () => { } }
})

const { proxy } = getCurrentInstance()
const open = ref(false)
const loading = ref(false)
const data = reactive({
    form: {},
    rules: {
        reasonInvalidation: [{ required: true, message: '请输入作废原因！', trigger: 'blur' }]
    }
})
const { form, rules } = toRefs(data)
function submit() {
    proxy.$refs["formRef"].validate(valid => {
        if (valid) {
            const reqForm = JSON.parse(JSON.stringify(form.value))
            reductionInvalidatedApi(reqForm).then(() => {
                cancel()
                props.getList && props.getList()
                proxy.$modal.msgSuccess('操作成功！')
            })
        }
    })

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