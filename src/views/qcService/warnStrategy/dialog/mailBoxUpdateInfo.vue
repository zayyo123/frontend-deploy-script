<template>
    <el-dialog :title="title" v-model="open" append-to-body width="550" :before-close="cancel">
        <el-form inline ref="formRef" label-width="auto" :model="form" :rules="rules">
            <el-form-item prop="emailName" label="邮箱名称">
                <el-input v-model="form.emailName" style="width:320px;" placeholder="请输入邮箱名称" />
            </el-form-item>
            <el-form-item prop="emailAccount" label="邮箱账号">
                <el-input v-model="form.emailAccount" style="width:320px;" placeholder="请输入邮箱账号" />
            </el-form-item>
            <el-form-item prop="password" label="服务密码">
                <el-input v-model="form.password" style="width:320px;" placeholder="请输入服务密码" />
            </el-form-item>
            <el-form-item prop="domainName" label="域名">
                <el-input v-model="form.domainName" style="width:320px;" placeholder="请输入域名" />
            </el-form-item>
            <el-form-item prop="post" label="端口">
                <el-input v-model="form.post" style="width:320px;" placeholder="请输入端口" />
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
                <el-button :loading="loading" @click="submit" type="primary"> 确认</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
import { addEmailWarnStrategyApi, editEmailWarnStrategyApi } from '@/api/qcService/warnStrategy';
const props = defineProps({
    getList: { type: Function, default: () => { } }
})
const { proxy } = getCurrentInstance()
const open = ref(false)
const loading = ref(false)
const title = ref('添加')
const data = reactive({
    form: { stutas: 0 },
    rules: {
        emailName: [{ required: true, message: '请输入邮箱名称', trigger: 'blur' }],
        emailAccount: [{ required: true, message: '请输入邮箱账号', trigger: 'blur' }],
        password: [{ required: true, message: '请输入服务密码', trigger: 'blur' }],
        domainName: [{ required: true, message: '请输入域名', trigger: 'blur' }],
        post: [{ required: true, message: '请输入端口', trigger: 'blur' }],
        stutas: [{ required: true, message: '请选择状态', trigger: 'blur' }],
    },
})
const { form, rules } = toRefs(data)
function submit() {
    proxy.$refs['formRef'].validate(valid => {
        if (valid) {
            const reqForm = JSON.parse(JSON.stringify(form.value))
            const reqApi = reqForm.id ? editEmailWarnStrategyApi : addEmailWarnStrategyApi
            reqApi(reqForm).then(() => {
                cancel()
                props.getList && props.getList()
                proxy.$modal.msgSuccess('操作成功！')
            })
        }
    })
}

function openDialog(data) {
    open.value = true
    title.value = data.title
    form.value = data.row ? data.row : {}
}

function cancel() {
    open.value = false
}
defineExpose({ openDialog })
</script>
<style lang="scss" scoped></style>