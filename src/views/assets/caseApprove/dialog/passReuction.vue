<template>
    <el-dialog title="通过" append-to-body width="450px" v-model="open" :before-close="cancel">
        <div class="tip-msg"> <el-icon color="#e6a23c">
                <QuestionFilled />
            </el-icon>该操作将通过选中的申请，是否继续？</div>
        <el-form :model="form" :rules="rules" label-width="100px" ref="formRef">
            <el-form-item v-if="form.ids && form.ids.length == 1" label="减免时效" prop="reliefValidity">
                <el-date-picker v-model="form.reliefValidity" value-format="YYYY-MM-DD" type="date"
                    placeholder="请选择减免时效" style="width: 80%" />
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
import { reductionPass, } from "@/api/assets/caseApprove/reduction";
const props = defineProps({
    getList: { type: Function }
})
const { proxy } = getCurrentInstance()
const open = ref(false)
const loading = ref(false)
const caseInfo = ref(null)
const data = reactive({
    form: {},
    rules: {
        // reliefValidity: [{ required: true, message: '请选择减免时效！', trigger: 'blur' }]
    }
})
const { form, rules } = toRefs(data)
function submit() {
    let content = null
    if (caseInfo.value && form.value.reliefValidity) {
        const backCaseDate = +new Date(caseInfo.value.returnCaseDate)
        const reliefValidityDate = +new Date(form.value.reliefValidity)
        const lastDate = +new Date(caseInfo.value.lastRepaymentDate)
        if (backCaseDate < reliefValidityDate) {
            content = `减免时效晚于退案时间，案件到期退案后减免失败，请及时留案`
        }
        if (caseInfo.value.lastRepaymentDate && reliefValidityDate < lastDate) {
            content = `减免时效早于分期最后一期日期，可能减免提前失效，是否继续？`
        }
        if (content) {
            proxy.$modal.confirm(content).then(() => {
                submitApi()
            })
            return false
        }
    }
    submitApi()
}

// 提交调用的接口
function submitApi() {
    proxy.$refs['formRef'].validate((valid) => {
        if (valid) {
            loading.value = true
            reductionPass(form.value).then((res) => {
                cancel()
                props.getList && props.getList()
                proxy.$modal.msgSuccess('操作成功！')
            }).finally(() => loading.value = false);
        }
    })
}

// 打开
function openDialog(data, row) {
    form.value = data
    open.value = true
    caseInfo.value = row
    form.value.reliefValidity = row?.reliefValidity || null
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
    text-align: center;
    margin-bottom: 20px;
}
</style>