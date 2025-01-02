<template>
    <el-dialog :title="title" width="550px" @close="cancel" v-model="open">
        <el-form :model="form" :rules="rules" ref="formRef" label-position="right" label-width="150px">
            <el-form-item label="结佣日" prop="settlementDay">
                <el-input v-model="form.settlementDay" placeholder="请输入结佣日" style="width: 320px" />
                &nbsp;&nbsp;日
            </el-form-item>
            <el-form-item label="备注" prop="remarks">
                <el-input type="textarea" v-model="form.remarks" :rows="5" placeholder="请输入内容" :maxlength="300"
                    show-word-limit />
            </el-form-item>
        </el-form>
        <template #footer>
            <div class="dialog-footer text-center">
                <el-button type="primary" :loading="loading" @click="submitForm"> 提交 </el-button>
                <el-button :loading="loading" @click="cancel">取 消</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
import { updateTeam, getTeamById, } from "@/api/finance/rateSetting";
const props = defineProps({ getList: { type: Function } })
const { proxy } = getCurrentInstance();
const open = ref(false)
const loading = ref(false)
const title = ref(null)
const data = reactive({
    rules: {
        settlementDay: [
            { required: true, message: "请输入结佣日", trigger: "blur" },
            {
                pattern: /^[1-9]$|^[1-2][0-8]$|^(19)$/,
                message: "请输入 1 ~ 28",
                trigger: "blur",
            },
        ],
    },
    form: {}
});
const { rules, form } = toRefs(data);
// 添加/修改转让方提交按钮
function submitForm() {
    proxy.$refs["formRef"].validate((valid) => {
        if (valid) {
            loading.value = true;
            const req = JSON.parse(JSON.stringify(form.value));
            updateTeam(req).then(() => {
                proxy.$modal.msgSuccess("设置成功！");
            }).finally(() => {
                loading.value = false;
                props.getList && props.getList();
                cancel();
            });
        }
    });
}

function openDialog(data) {
    title.value = data.title;
    open.value = true;
    form.value.teamIdList = data.teamIdList || []
    if (data.id) {
        getTeamByIdFun(data.id)
    }
}
function getTeamByIdFun(id) {
    getTeamById({ id }).then((res) => {
        form.value.settlementDay = res.data.settlementDay;
        form.value.remarks = res.data.remarks;
    });
}

//重置表单
function reset() {
    proxy.resetForm("formRef");
    form.value = {};
}

//取消按钮
function cancel() {
    open.value = false;
    loading.value = false;
    reset();
}

defineExpose({ openDialog })
</script>

<style lang="scss" scoped></style>