<template>
    <el-dialog title="导入结清证明" v-model="open" append-to-body :before-close="cancel" width="650px">
        <el-form :model="form" ref="formRef" :rules="rules" label-width="120px" v-if="curStep == 0">
            <el-form-item label="上传结清证明" prop="uploadParam">
                <FileUpload drag autoUpload v-model:fileList="fileList" :fileSize="300" :limit="10" :fileType="fileType"
                    uploadFileUrl="/file/uploadFiles">
                    <template #drag-tip-msg>
                        <div class="tip-msg">
                            注意：1.单个文件需小于300MB.
                            <div class="sub-msg">
                                2.上传文件仅支持ZIP、PDF格式.<br />
                                3.结清证明需要以姓名+下划线+合同号命名，来与案件匹配，例如：赵六_1234567.<br />
                                4.批量上传时可将以多个结清证明打包成zip的压缩包格式上传.<br />
                                5.单次支持上传文件数≤10个</div>
                        </div>
                    </template>
                </FileUpload>
            </el-form-item>
        </el-form>
        <div v-if="curStep == 1" class="text-center">
            <el-button type="success" class="icon-success" size="large" link icon="SuccessFilled" />
            <div>结清证明上传已完成，可至导入日志中查看导入结果！</div>
        </div>
        <template #footer>
            <div>
                <el-button :loading="loading" v-if="curStep == 1" @click="cancel">关闭</el-button>
                <el-button :loading="loading" v-if="curStep == 0" @click="cancel">取消</el-button>
                <el-button :loading="loading" v-if="curStep == 0" @click="submit" type="primary">确定</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script setup>
import { uploadClearCertificateApi, } from '@/api/assets/clearCertificate.js'
const props = defineProps({
    getList: { type: Function, default: () => { } }
})
const { proxy } = getCurrentInstance()
const data = reactive({
    form: {},
    rules: {
        uploadParam: [{ required: true, message: '请上传结清证明', trigger: 'blur' }],
    }
})
const curStep = ref(0)
const loading = ref(false)
const fileType = ref(['zip', 'pdf'])
const open = ref(false)
const fileList = ref([])
const { form, rules } = toRefs(data)

function submit() {
    form.value.uploadParam = fileList.value.map(v => v.response.data[0])
    nextTick(() => {
        proxy.$refs['formRef'].validate(valid => {
            if (valid) {
                const reqForm = JSON.parse(JSON.stringify(form.value))
                loading.value = true
                uploadClearCertificateApi(reqForm).then(res => {
                    if (res.code == 200) {
                        curStep.value = 1
                    }
                }).finally(() => loading.value = false)
            }
        })
    })

}
function openDialog(data) {
    open.value = true
}

function cancel() {
    open.value = false
    loading.value = false
    form.value = {}
    curStep.value = 0
    fileList.value = []
    props.getList && props.getList()
}
defineExpose({ openDialog })
</script>
<style lang="scss" scoped>
.tip-msg {
    color: #999;
    padding: 0 20px;
    text-align: left;

    .sub-msg {
        padding-left: 43px;
    }
}

.icon-success {
    font-size: 44px;
    margin-bottom: 20px;
}
</style>