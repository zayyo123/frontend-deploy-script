<template>
    <el-dialog title="提示" append-to-body width="760px" v-model="open" :before-close="cancel">
        <el-form :model="form" :rules="rules" label-width="auto" ref="formRef" :inline="true">
            <el-form-item label="案件ID：">
                <el-input placeholder="请输入案件ID" v-model="form.reasonInvalidation" type="text" disabled/>
            </el-form-item>
            <el-form-item label="合同号：">
                <el-input placeholder="请输入合同号" v-model="form.reasonInvalidation" type="text" disabled/>
            </el-form-item>
            <el-form-item label="姓名：">
                <el-input placeholder="请输入姓名" v-model="form.reasonInvalidation" type="text" disabled/>
            </el-form-item>
            <el-form-item label="总还款金额：">
                <el-input placeholder="请输入总还款金额" v-model="form.reasonInvalidation" type="text" disabled/>
            </el-form-item>
            <el-form-item label="减免金额：">
                <el-input placeholder="请输入减免金额" v-model="form.reasonInvalidation" type="text" disabled/>
            </el-form-item>
            <el-form-item label="委托金额：">
                <el-input placeholder="请输入委托金额" v-model="form.reasonInvalidation" type="text" disabled/>
            </el-form-item>
            <el-form-item label="债权本金：">
                <el-input placeholder="请输入债权本金" v-model="form.reasonInvalidation" type="text" disabled/>
            </el-form-item>
        </el-form>
        <el-divider />
        <h3>还款历史</h3>
        <el-table :data="tableData" height="250" style="width: 100%">
            <el-table-column type="index" :index="index" label="序号" width="80" align="center" />
            <el-table-column prop="date" label="还款日期" width="180" align="center" />
            <el-table-column prop="name" label="还款金额" width="180" align="center" />
            <el-table-column prop="method" label="还款方式" align="center" />
            <el-table-column prop="status" label="审批状态" align="center" />
        </el-table>
        <template #footer>
            <div class="text-right">
                <!-- <el-button :loading="loading" @click="cancel">取消</el-button> -->
                <el-button :loading="loading" type="primary" @click="submit">确认无误并关联</el-button>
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
    },
    tableData:[
        {
            date: '2016-05-03',
            name: '8888',
            method: '银联还款',
            status: '审核中',
        },
        {
            date: '2016-05-02',
            name: '8888',
            method: '银联还款',
            status: '审核中',
        },
        {
            date: '2016-05-04',
            name: '8888',
            method: '银联还款',
            status: '审核中',
        },
        {
            date: '2016-05-01',
            name: '8888',
            method: '银联还款',
            status: '审核中',
        },
        {
            date: '2016-05-08',
            name: '8888',
            method: '银联还款',
            status: '审核中',
        },
        {
            date: '2016-05-06',
            name: '8888',
            method: '银联还款',
            status: '审核中',
        },
        {
            date: '2016-05-07',
            name: '8888',
            method: '银联还款',
            status: '审核中',
        },
    ]
})
const { form, rules, tableData   } = toRefs(data)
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

<style scoped>
.text-right{
    text-align: center;
}


h3{
    margin-bottom: 8px;
    font-size: 18px;
}
</style>