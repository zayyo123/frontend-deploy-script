<template>
    <el-dialog :title="exType == 0 ? '查看模板' : '编辑模板'" v-model="open" width="950px" :before-close="cancel" append-to-body>
        <el-form :model="form" :rules="rules" ref="formRef" label-width="78px">
            <el-form-item label="模板名称" prop="templateName" style="width:450px">
                <el-input v-model="form.templateName" placeholder="请输入模板名称" disabled="true" show-word-limit />
            </el-form-item>
            <el-form-item label="基本信息" prop="headers">
                <el-checkbox-group v-model="form.headers" @change="handleHeadChange">
                    <el-row>
                        <el-col :span="6" v-for="item in headerArr" :key="item.field">
                            <el-checkbox :label="item.label" :checked="item.choose"
                                :disabled="exType == 0 ? true : item.def">{{ item.label }}</el-checkbox>
                        </el-col>
                    </el-row>
                </el-checkbox-group>
            </el-form-item>
            <el-form-item label="债权信息" prop="loans">
                <el-checkbox v-model="checkAllLoans" :indeterminate="isIndeterminateLoans"
                    @change="handleCheckAllLoansChange" :disabled="exType == 0">全选</el-checkbox>
                <el-checkbox-group v-model="form.loans" @change="handleLoansChange">
                    <el-row>
                        <el-col :span="6" v-for="item in loansArr" :key="item.field">
                            <el-checkbox :label="item.label" :checked="item.choose"
                                :disabled="exType == 0 ? true : item.def">{{ item.label }}</el-checkbox>
                        </el-col>
                    </el-row>
                </el-checkbox-group>
            </el-form-item>
            <el-form-item label="其他信息" prop="others">
                <el-checkbox v-model="checkAllOthers" :indeterminate="isIndeterminateOthers"
                    @change="handleCheckAllOthersChange" :disabled="exType == 0">全选</el-checkbox>
                <el-checkbox-group v-model="form.others" @change="handleOthersChange">
                    <el-row>
                        <el-col :span="6" v-for="item in othersArr" :key="item.field">
                            <el-checkbox :label="item.label" :checked="item.choose"
                                :disabled="exType == 0 ? true : item.def">{{ item.label }}</el-checkbox>
                        </el-col>
                    </el-row>
                </el-checkbox-group>
            </el-form-item>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button @click="cancel">取 消</el-button>
                <el-button type="primary" :loading="loading" v-if="exType !== 0" @click="submit">保存</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
import { selectText, updateText } from '@/api/assessment/assessment'
const { proxy } = getCurrentInstance();
const emit = defineEmits(['getTree']);
//导出类型
const exType = ref(0);
const open = ref(false);
const appraiserId = ref(0);
const checkAllHeaders = ref(false);
const checkAllLoans = ref(false);
const checkAllOthers = ref(false);
const isIndeterminateHeaders = ref(false);
const isIndeterminateLoans = ref(false);
const isIndeterminateOthers = ref(false);
//单选框数据
const headerArr = ref([]);
const loansArr = ref([]);
const othersArr = ref([]);
const loading = ref(false);
//表单数据
const data = reactive({
    form: {
        templateName: undefined,
        headers: [],
        loans: [],
        others: [],
    },
    rules: {
        headers: [{ required: true, message: '请勾选导出字段', trigger: 'blur' }],
        loans: [{ required: false, message: '请勾选导出字段', trigger: 'blur' }],
        others: [{ required: false, message: '请勾选导出字段', trigger: 'blur' }],
        templateName: [{ required: true, message: '请输入模板名称', trigger: 'blur' }],
    },
})
const { form, rules } = toRefs(data);

const batchs = ref([]);

//打开弹窗
async function opendialog(type, opera, name) {
    reset();
    exType.value = opera;
    form.value.templateName = name;
    appraiserId.value = type;
    let req = {
        templateType: type
    };
    // //复选框字段
    await selectText(req).then(res => {
        headerArr.value = res.data.baseInfo.columns;
        loansArr.value = res.data.caseInfo.columns;
        othersArr.value = res.data.liaisonInfo.columns;
        const loansCheckedNum = res.data.caseInfo.columns.filter(item => item.choose).length
        const othersCheckedNum = res.data.liaisonInfo.columns.filter(item => item.choose).length
        checkAllLoans.value = loansCheckedNum > 0 && loansCheckedNum == res.data.caseInfo.columns.length
        isIndeterminateLoans.value = loansCheckedNum > 0 && loansCheckedNum < res.data.caseInfo.columns.length
        checkAllOthers.value = othersCheckedNum > 0 && othersCheckedNum == res.data.liaisonInfo.columns.length
        isIndeterminateOthers.value = othersCheckedNum > 0 && othersCheckedNum < res.data.liaisonInfo.columns.length
        //获取选中的信息
        let checkBoxArr = [res.data.baseInfo.columns, res.data.caseInfo.columns, res.data.liaisonInfo.columns];
        checkBoxArr.forEach((item, index) => {
            item.forEach((items) => {
                if (items.choose) {
                    if (index == 0) {
                        form.value.headers.push(items.label)
                    } else if (index == 1) {
                        form.value.loans.push(items.label)
                    } else {
                        form.value.others.push(items.label)
                    }
                }
            });
        })
    })
    open.value = true;
}

//全选
function handleCheckAllHeadersChange(val) {
    form.value.headers = val ? headerArr.value : []
    isIndeterminateHeaders.value = false
}

//全选
function handleCheckAllLoansChange(val) {
    form.value.loans = val ? loansArr.value.map((item) => item.label) : []
    isIndeterminateLoans.value = false
}

//全选
function handleCheckAllOthersChange(val) {
    form.value.others = val ? othersArr.value.map((item) => item.label) : []
    isIndeterminateOthers.value = false
}

//复选框勾选
function handleHeadChange(value) {
    const checkedCount = value.length;
    checkAllHeaders.value = checkedCount === headerArr.value.length;
    isIndeterminateHeaders.value = checkedCount > 0 && checkedCount < headerArr.value.length
}

//复选框勾选
function handleLoansChange(value) {
    const checkedCount = value.length;
    checkAllLoans.value = checkedCount === loansArr.value.length;
    isIndeterminateLoans.value = checkedCount > 0 && checkedCount < loansArr.value.length
}

//复选框勾选
function handleOthersChange(value) {
    const checkedCount = value.length;
    checkAllOthers.value = checkedCount === othersArr.value.length;
    isIndeterminateOthers.value = checkedCount > 0 && checkedCount < othersArr.value.length
}

//提交导出
function submit() {
    proxy.$refs['formRef'].validate(valid => {
        if (valid) {
            loansArr.value.forEach((item, index) => {
                if (form.value.loans.includes(item.label)) {
                    item.choose = true
                } else {
                    item.choose = false
                }
            });
            othersArr.value.forEach((item, index) => {
                if (form.value.others.includes(item.label)) {
                    item.choose = true
                } else {
                    item.choose = false
                }
            })
            loading.value = true;
            let req = {
                templateName: form.value.templateName,
                type: appraiserId.value,
                baseInfo: headerArr.value,
                caseInfo: loansArr.value,
                liaisonInfo: othersArr.value
            }
            updateText(req).then((res) => {
                loading.value = false;
                emit('getTree');
                cancel();
            })
                .catch(() => {
                    loading.value = false;
                });

        }
    })
}

//重置
function reset() {
    proxy.resetForm('formRef');
    form.value = {
        headers: [],
        loans: [],
        others: [],
    }
    checkAllHeaders.value = false;
    checkAllLoans.value = false;
    checkAllOthers.value = false;
    isIndeterminateHeaders.value = false;
    isIndeterminateLoans.value = false;
    isIndeterminateOthers.value = false;
}

//取消
function cancel() {
    reset()
    open.value = false
}

defineExpose({
    opendialog
})
</script>

<style lang="scss" scoped>
:deep(.el-form-item__content) {
    display: block;
}
</style>