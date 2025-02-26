<template>
    <el-dialog title="编辑" v-model="open" append-to-body width="650px" :before-close="cancel">
        <el-form ref="formRef" label-width="100px" :model="form" :rules="rules">
            <el-form-item prop="stutas" label="状态">
                <el-radio-group v-model="form.stutas">
                    <el-radio :label="0">启用</el-radio>
                    <el-radio :label="1">禁用</el-radio>
                </el-radio-group>
            </el-form-item>
            <el-form-item prop="label" label="备注">
                <el-input v-model="form.label" type="textarea" show-word-limit maxlength="300" style="width:80%"
                    placeholder="请输入备注" />
            </el-form-item>
        </el-form>
        <template #footer>
            <div>
                <el-button :loading="loading" @click="cancel">取消</el-button>
                <el-button :loading="loading" @click="sumbit">确认</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script setup>
const data = reactive({
    form: { stutas: 0 },
    rules: {
        modelName: [{ required: true, messgae: '请输入模型名称', trigger: 'blur' }],
        label: [{ required: true, messgae: '请输入标签', trigger: 'blur' }],
        email: [{ required: true, messgae: '请输入预警邮箱', trigger: 'blur' }],
        stutas: [{ required: true, messgae: '请选择状态', trigger: 'blur' }],
    }
})
const loading = ref(false)
const open = ref(false)
const { form, rules } = toRefs(data)
function sumbit() {

}

function openDialog(data) {
    open.value = true
}
function cancel() {
    open.value = false
}

defineExpose({ openDialog })
</script>