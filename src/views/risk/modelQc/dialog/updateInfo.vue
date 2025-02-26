<template>
    <el-dialog :title="title" v-model="open" append-to-body width="650px" :before-close="cancel">
        <el-form ref="formRef" label-width="100px" :model="form" :rules="rules">
            <el-form-item prop="modelName" label="模型名称">
                <el-input v-model="form.modelName" style="width:80%" show-word-limit maxlength="20"
                    placeholder="请输入模型名称" />
            </el-form-item>
            <el-form-item prop="label" label="标签">
                <el-input v-model="form.label" type="textarea" show-word-limit maxlength="500" style="width:80%"
                    placeholder="请输入标签" />
                <span style="color:red;">注：如标签和邮箱需输入多个，请使用英文逗号分隔；</span>
            </el-form-item>
            <el-form-item prop="email" label="预警邮箱">
                <el-input v-model="form.email" style="width:80%" placeholder="请输入预警邮箱" />
            </el-form-item>
            <el-form-item prop="stutas" label="状态">
                <el-radio-group v-model="form.stutas">
                    <el-radio :label="0">启用</el-radio>
                    <el-radio :label="1">禁用</el-radio>
                </el-radio-group>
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
    form: {
        stutas: 0,
    },
    rules: {
        modelName: [{ required: true, messgae: '请输入模型名称', trigger: 'blur' }],
        label: [{ required: true, messgae: '请输入标签', trigger: 'blur' }],
        email: [{ required: true, messgae: '请输入预警邮箱', trigger: 'blur' }],
        stutas: [{ required: true, messgae: '请选择状态', trigger: 'change' }],
    }
})
const title = ref('')
const open = ref(false)
const loading = ref(false)
const { form, rules } = toRefs(data)
function sumbit() {
    cancel()
}

function openDialog(data) {
    open.value = true
    form.value = data.row ? data.row : {}
    title.value = data.title
}
function cancel() {
    form.value = {}
    open.value = false
}

defineExpose({ openDialog })
</script>