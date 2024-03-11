<template>
    <el-dialog title="审核不通过" v-model="open" width="550px" append-to-body :before-close="cancel">
        <el-form :model="form" ref="formRef" label-width="100px">
            <el-form-item label="审核原因" prop="reason">
                <el-input v-model="form.reason" type="textarea" maxlength="300" show-word-limit placeholder="请输入审核原因" />
            </el-form-item>
        </el-form>
        <template #footer>
            <div>
                <el-button :loading="loading" type="primary" @click="submit">确定审核</el-button>
                <el-button :loading="loading" @click="cancel">取消</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script setup>
import { settleNotPass } from '@/api/assets/caseApprove/clearanceCertificate';
// 全局变量
const { proxy } = getCurrentInstance()
const props = defineProps({ getList: { type: Function } })
const open = ref(false)
const loading = ref(false)
const data = reactive({
    form: {
        ids: undefined,
        reason: undefined,
    }
})
const { form } = toRefs(data)

// 提交
function submit() {
    loading.value = true
    const reqForm = JSON.parse(JSON.stringify(form.value))
    settleNotPass(reqForm).then(res => {
        if (res.code == 200) {
            props.getList()
            proxy.$modal.msgSuccess('操作成功')
            cancel()
        }
    }).finally(() => loading.value = false)
}

// 打开
function opendialog(data) {
    open.value = true
    form.value.ids = data.ids
    form.value.allQuery = data.allQuery
}
// 关闭
function cancel() {
    proxy.resetForm('formRef')
    open.value = false
    form.value = {
        ids: undefined,
        reason: undefined,
    }
}

defineExpose({ opendialog })
</script>
<style lang="scss" scoped></style>