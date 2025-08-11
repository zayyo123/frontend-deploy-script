<template>
    <el-dialog title="提示" append-to-body width="760px" v-model="open" :before-close="cancel">
        <el-form :model="form" label-width="auto" ref="formRef" :inline="true">
            <el-form-item label="案件ID:">
                <el-input placeholder="请输入案件ID" v-model="form.caseId" type="text" disabled/>
            </el-form-item>
            <el-form-item :label="labelText">
                <el-input placeholder="请输入借据号" v-model="form.contractNo" type="text" disabled/>
            </el-form-item>
            <el-form-item label="姓名:">
                <el-input placeholder="请输入姓名" v-model="form.clientName" type="text" disabled/>
            </el-form-item>
            <el-form-item label="总还款金额:">
                <el-input placeholder="请输入总还款金额" v-model="form.repaymentMoney" type="text" disabled/>
            </el-form-item>
            <el-form-item label="减免金额:">
                <el-input placeholder="请输入减免金额" v-model="form.amountDeduction" type="text" disabled/>
            </el-form-item>
            <el-form-item label="委托金额:">
                <el-input placeholder="请输入委托金额" v-model="form.entrustMoney" type="text" disabled/>
            </el-form-item>
            <el-form-item label="债权本金:">
                <el-input placeholder="请输入债权本金" v-model="form.residualPrincipal" type="text" disabled/>
            </el-form-item>
        </el-form>
        <el-divider />
        <h3>还款历史</h3>
        <el-table :data="tableData" height="250" style="width: 100%">
            <el-table-column type="index" :index="index" label="序号" width="80" align="center" />
            <el-table-column prop="repaymentDate" label="还款日期" width="180" align="center" />
            <el-table-column prop="repaymentMoney" label="还款金额" width="180" align="center" />
            <el-table-column prop="repaymentMode" label="还款方式" align="center" />
            <el-table-column prop="examineState" label="审批状态" align="center" />
        </el-table>
        <template #footer>
            <div class="text-right">
                <el-button :loading="loading" type="primary" @click="submit">确认无误并关联</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script setup>
import { getRepaymentSelectCaseDataApi } from '@/api/approval/associatedPrompt'
import { relevanceNotBelong } from "@/api/assets/caseApprove/payment";
const props = defineProps({
    getList: { type: Function, default: () => { } }
})

const { proxy } = getCurrentInstance()
const open = ref(false)
const loading = ref(false)
const data = reactive({
    form:{},
    caseData:{},
    tableData:[]
})

const emit = defineEmits(['closeAndRefresh']);

const { form, caseData, tableData   } = toRefs(data)

const labelText = ref('借据号:');

// TODO 应V5.62版本要求，此处labelText暂不写死‘借据号’，后续需调整
watch(
  () => form.value.entrustingPartyName,
  (newVal) => {
    labelText.value = containsZYorGY(newVal) ? '借据号:' : '借据号:';
  },
  { immediate: true }
);

function containsZYorGY(v) {
  if (!v) return false;
  const hasZY = v.includes('中银') || (v.includes('中') && v.includes('银'));
  const hasGY = v.includes('广银') || (v.includes('广') && v.includes('银'));
  return hasZY || hasGY;
}

function submit() {
    relevanceNotBelong(caseData.value).then((res) => {
        proxy.$modal.msgSuccess("关联成功！");
        emit('closeAndRefresh');
        open.value = false;
    })
}

const getRepaymentData = (caseId) => {
    getRepaymentSelectCaseDataApi({ caseId }).then(res => {
        if(res.code === 200){
            form.value = res.data
            tableData.value = res.data.recordList
        }
    })
}

// 打开
function openDialog(data) {
    const caseId = data.caseId
    caseData.value = data
    getRepaymentData(caseId)
    open.value = true
}

// 关闭
function cancel() {
    open.value = false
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

.el-table{
    margin-top: 15px;
    padding: 0 14px;
}

.el-form-item{
    width: calc(48% - 14px);
    margin-right: 0;
}

.el-form-item:nth-child(even) {
    margin-left: 42px; 
}

.el-divider{
    margin-bottom: 35px;
}
</style>