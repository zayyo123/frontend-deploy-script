<template>
    <el-dialog title="批量修正" v-model="open" width="650px" append-to-body :before-close="cancel">
        <el-form :model="form" :rules="rules" ref="formRef" label-width="140px">
            <el-form-item>
                <template #label>
                    <el-button type="text" :loading="loading" @click="handleDownload">下载批量修正模板</el-button>
                </template>
            </el-form-item>
            <el-form-item label="上传文件" prop="fileList">
                <FileUpload v-model:fileList="fileList" drag :fileType="fileType" multiple :limit="10"
                    uploadFileUrl="/file/upload">
                    <template #drag-tip-msg> 
                        <div class="drag-tip-msg">
                            注意：1.单个文件需小于10M.
                            <div>
                                2.上传文件仅支持{{ fileType.join('，') }}格式.<br />
                                3.单次支持上传文件数≤10个.<br />
                            </div>
                        </div>
                    </template>
                </FileUpload>
            </el-form-item>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button type="primary" :loading="loading" @click="submit">确定</el-button>
                <el-button @click="cancel" :loading="loading">取 消</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
import FileUpload from "@/components/FileUpload"
import { uploadFileListApi } from "@/api/finance/belong";
const { proxy } = getCurrentInstance();
const props = defineProps({
    getList: { type: Function, default: () => { } }
})
const fileType = ref(['zip', 'xlsx'])
const open = ref(false);
const loading = ref(false);
const data = reactive({
    form: {},
    rules: {
        fileList: [{ required: true, message: '请上传文件', trigger: 'blur' }]
    },
});
const queryForm = ref(null)
const { form, rules } = toRefs(data);
const fileList = ref([])
//提交
function submit() {
    form.value.fileList = fileList.value
    const uploadFileList = fileList.value.map(v => (v.response.data))
    nextTick(() => {
        proxy.$refs['formRef'].validate(valid => {
            if (valid) {
                loading.value = true;
                uploadFileListApi(uploadFileList).then(() => {
                    cancel();
                    props.getList();
                    proxy.$modal.msgSuccess("保存成功！");
                }).finally(() => loading.value = false);
            }
        })
    })
}
function openDialog(data) {
    open.value = true
    queryForm.value = data.queryForm
}

// 下载批量修正
function handleDownload() {
    proxy.downloadforjson('/caseManage/financial/bill/batchCorrection', queryForm.value, `模板格式.xlsx`)
}

//取消
function cancel() {
    proxy.resetForm("formRef");
    form.value = {};
    fileList.value = []
    open.value = false;
}
defineExpose({ openDialog })
</script>
<style lang="scss" scoped>
.drag-tip-msg {
    width: 450px;
    color: #999;

    div {
        width: 61%;
        text-align: left;
        margin-left: 39%;
    }
}
</style>