<template>
    <el-dialog title="编辑备注" v-model="open" append-to-body :before-close="cancel" width="650px">
        <el-form :model="form" :rules="rules" label-width="120px">
            <el-form-item label="备注" prop="remarks">
                <el-input v-model="form.remarks" placeholder="请输入备注" :maxlength="300" :rows="5" type="textarea" />
            </el-form-item>
        </el-form>
        <template #footer>
            <div>
                <el-button :loading="loading" @click="cancel">取消</el-button>
                <el-button :loading="loading" @click="submit">确定</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script setup>
const data = reactive({
    form: {},
    rules: {
        proof: [{ required: true, message: '请上传结清证明', trigger: 'blur' }],
    }
})
const open = ref(false)
const { form, ruels } = toRefs(data)
function openDialog(data) {
    open.value = true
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