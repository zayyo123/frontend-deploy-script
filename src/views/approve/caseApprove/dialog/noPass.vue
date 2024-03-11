<template>
    <el-dialog title="不通过" append-to-body width="500px" v-model="open" @before-close="cancel">
        <el-form :model="form" label-width="100px" ref="formRef">
            <el-form-item label="审核原因" prop="reason">
                <el-input placeholder="请输入审核原因" v-model="form.reason" type="textarea" rows="5" maxlength="300" />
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
    form: {
        reason: undefined
    }
})
const { form } = toRefs(data)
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
    form.value = {
        reason: undefined
    }
}

defineExpose({ openDialog })
</script>