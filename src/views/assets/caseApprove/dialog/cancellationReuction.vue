<template>
    <el-dialog title="作废减免" append-to-body width="500px" v-model="open" :before-close="cancel">
        <el-form :model="form" :rules="rules" label-width="100px" ref="formRef">
            <el-form-item label="请填写作废原因" prop="cancellationReason">
                <el-input placeholder="请输入请填写作废原因" v-model="form.cancellationReason" show-word-limit type="textarea"
                    rows="5" maxlength="300" />
            </el-form-item>
        </el-form>
        <template>
            <div class="text-right">
                <el-button @click="cancel">取消</el-button>
                <el-button type="primary" @click="submit">确认</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script setup>

const { proxy } = getCurrentInstance()
const open = ref(false)
const data = reactive({
    form: {},
    rules: {
        cancellationReason: [{ required: true, message: '请输入作废原因！', trigger: 'blur' }]
    }
})
const { form, rules } = toRefs(data)
function submit() {

}

// 打开
function openDialog(data) {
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