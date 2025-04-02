<template>
    <el-dialog :title="title" append-to-body width="650px" :before-close="cancel">
        <el-form :model="form" :rules="rules" ref="formRef" label-width="auto">
            <el-form-item label="投资人" prop="">
                <el-select v-model="form.ownerId" clearable filterable :reserve-keyword="false" placeholder="请选择转让方"
                    style="width: 90%">
                    <el-option v-for="asstes in asstesList" :key="asstes.id" :label="asstes.name" :value="asstes.id" />
                </el-select>
            </el-form-item>
            <el-form-item label="资产批次号" prop="">
                <el-select v-model="form.batchNum" placeholder="请输入或选择批次号" clearable filterable :reserve-keyword="false"
                    @focus="getBatchList" style="width: 90%">
                    <el-option v-for="item in batchsOptions" :key="item.info" :label="item.info" :value="item.info" />
                </el-select>
            </el-form-item>
            <el-form-item label="月份" prop="">
                <el-date-picker style="width:90%" v-model="form.month" value-format="YYYY-MM-DD" type="month"
                    placeholder="请选择月份" />
            </el-form-item>
            <el-form-item label="回款目标" prop="">
                <InputNum v-model="form.month" placeholder="请输入回款目标" />元
            </el-form-item>
            <el-form-item label="处置费点值" prop="">
                <InputNum v-model="form.month" placeholder="请输入处置费点值" />%
            </el-form-item>
            <el-form-item label="其他费用1" prop="">
                <InputNum v-model="form.month" placeholder="请输入其他费用1" />%
            </el-form-item>
            <el-form-item label="其他费用2" prop="">
                <InputNum v-model="form.month" placeholder="请输入其他费用2" />%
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
import { assetOwnerList } from "@/api/assets/assetside";
const { proxy } = getCurrentInstance();
const open = ref(false)
const loading = ref(false)
const data = reactive({
    form: {},
    rules: {},
})
const batchsOptions = ref([])
const title = ref("添加")
const { form, rules } = toRefs(data)
function submit() {
    proxy.$refs['formRef'].validate(valid => {
        if (valid) {

        }
    })
}
function openDialog(data) {
    title.value = data.title
    form.value = data.row
}
function cancel() {
    open.value = false
    form.value = {}
}
//获取资产批次号
function getBatchList() {
    getBatchNums().then((res) => {
        batchsOptions.value = res.data;
    });
}
//获取转让方列表
function getAssetOwnerList() {
    assetOwnerList().then((res) => {
        asstesList.value = res.data;
    });
}
getAssetOwnerList();
defineExpose({ openDialog })
</script>

<style lang="scss" scoped></style>