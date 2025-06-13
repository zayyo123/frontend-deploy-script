<template>
    <el-dialog :title="title" v-model="open" append-to-body width="650px" :before-close="cancel">
        <el-form :model="form" :rules="rules" ref="formRef" label-width="auto">
            <el-form-item label="投资人" prop="investorId">
                <el-select v-model="form.investorId" clearable filterable :reserve-keyword="false" placeholder="请选择投资人"
                    style="width: 90%" @change="getAssetBatchNumsByIdFun">
                    <el-option v-for="v in asstesOptions" :key="v.userId" :label="v.userName" :value="v.userId" />
                </el-select>
            </el-form-item>
            <el-form-item label="资产批次号" prop="batchNosList">
                <el-select v-model="form.batchNosList" placeholder="请输入或选择批次号" multiple clearable filterable
                    collapse-tags collapse-tags-tooltip :reserve-keyword="false" @focus="getBatchList"
                    style="width: 90%">
                    <el-option v-for="item in batchsOptions" :key="item" :label="item" :value="item" />
                </el-select>
            </el-form-item>
            <el-form-item label="月份" prop="month">
                <div style="width: 90%">
                    <el-date-picker style="width: 100%;" v-model="form.month" value-format="YYYY-MM-DD"
                        type="monthrange" range-separator="-" start-placeholder="开始月份" end-placeholder="结束月份" />
                </div>
            </el-form-item>
            <el-form-item label="回款目标" prop="repaymentTarget">
                <InputNum v-model="form.repaymentTarget" placeholder="请输入回款目标" style="width: 90%" />&nbsp;元
            </el-form-item>
            <el-form-item label="处置费点值" prop="disposalFeeRate">
                <InputNum v-model="form.disposalFeeRate" placeholder="请输入处置费点值" style="width: 90%" />&nbsp;%
            </el-form-item>
            <el-form-item label="其他费用1" prop="otherFeeOne">
                <InputNum v-model="form.otherFeeOne" placeholder="请输入其他费用1" style="width: 90%" />&nbsp;%
            </el-form-item>
            <el-form-item label="其他费用2" prop="otherFeeTwo">
                <InputNum v-model="form.otherFeeTwo" placeholder="请输入其他费用2" style="width: 90%" />%
            </el-form-item>
        </el-form>
        <template #footer>
            <div>
                <el-button :loading="loading" @click="cancel">取消</el-button>
                <el-button :loading="loading" @click="submit" type="primary">确认</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
import { getBatchNums } from '@/api/assets/casemanage';
import { updateInvestmentCostApi, addInvestmentCostApi, getInvestmentCostByIdApi } from "@/api/investorMgmt/investmentCost.js";
import { getInvestorConfigApi } from '@/api/options';
import { getAssetBatchNumsByIdApi } from '@/api/investorMgmt/investorMgmtindex';
const props = defineProps({
    getList: { type: Function, default: () => { } }
})
const { proxy } = getCurrentInstance();
const open = ref(false)
const loading = ref(false)
const data = reactive({
    form: {},
    rules: {
        investorId: [{ required: true, message: '请选择转让方', trigger: 'blur' }],
        batchNosList: [{ required: true, message: '请输入或选择批次号', trigger: 'blur' }],
        month: [{ required: true, message: '请选择月份', trigger: 'blur' }],
        repaymentTarget: [{ required: true, message: '请输入回款目标', trigger: 'blur' }],
        disposalFeeRate: [{ required: true, message: '请输入处置费点值', trigger: 'blur' }],
    },
})
const asstesOptions = ref([])
const batchsOptions = ref([])
const title = ref("添加")
const { form, rules } = toRefs(data)
function submit() {
    proxy.$refs['formRef'].validate(valid => {
        if (valid) {
            const reqForm = JSON.parse(JSON.stringify(form.value))
            reqForm.startMonth = reqForm.month[0]
            reqForm.endMonth = reqForm.month[1]
            const reqApi = reqForm.id ? updateInvestmentCostApi : addInvestmentCostApi
            loading.value = true
            reqApi(reqForm).then(() => {
                cancel()
                props.getList()
                proxy.$modal.msgSuccess('操作成功！')
            }).finally(() => loading.value = false)
        }
    })
}
function openDialog(data) {
    title.value = data.title
    if (data.row) {
        form.value = data.row || {}

        getData(data.row)
    }
    open.value = true
}
function cancel() {
    open.value = false
    form.value = {}
}

function getData(row) {
    const reqForm = { id: row.id }
    getInvestmentCostByIdApi(reqForm).then(res => {
        form.value = res.data
        const investorInfo = asstesOptions.value.find(v => v.userId == res.data.investorId) || {}
        form.value.investorId = investorInfo.userId
        form.value.month = [res.data.startMonth, res.data.endMonth]
    })
}

//获取资产批次号
function getAssetBatchNumsByIdFun(userId) {
    delete form.value.batchNosList
    if(!userId){
        batchsOptions.value=[]
        return false
    }
    nextTick(() => {
        getAssetBatchNumsByIdApi({ userId }).then((res) => {
            batchsOptions.value = res.data.assetBatchNumsList;
        });
    })
}
//获取转让方列表
function getAssetOwnerList() {
    getInvestorConfigApi().then((res) => {
        asstesOptions.value = res.data;
    });
}
getAssetOwnerList();
defineExpose({ openDialog })
</script>

<style lang="scss" scoped></style>