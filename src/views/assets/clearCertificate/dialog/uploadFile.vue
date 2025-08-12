<template>
    <el-dialog title="导入结清证明" v-model="open" append-to-body :before-close="cancel" width="650px">
        <el-form :model="form" :rules="rules" label-width="120px">
            <el-form-item label="上传结清证明" prop="">
                <FileUpload drag autoUpload v-model:fileList="fileList" fileSize="5" :limit="10" :fileType="fileType">
                    <template #drag-tip-msg>
                        <div class="tip-msg">
                            注意：1.单个PDF文件需小于5M.
                            <div class="sub-msg">
                                2.上传文件仅支持ZIP、PDF格式.<br />
                                3.结清证明需要以姓名+合同号命名，来与案件匹配.<br />
                                4.批量上传时可将以多个结清证明打包成zip的压缩包格式上传.<br />
                                5.单次支持上传文件数≤10个</div>
                        </div>
                    </template>
                </FileUpload>
            </el-form-item>
        </el-form>
        <template #footer>
            <div>
                <el-button :loading="loading" @click="cancel">取消</el-button>
                <el-button :loading="loading" @click="submit">确定</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script setup>
const data = reactive({
    form: {},
    rules: {
        proof: [{ required: true, message: '请上传结清证明', trigger: 'blur' }],
    }
})
const fileType = ref(['zip', 'pdf'])
const open = ref(false)
const fileList = ref([])
const { form, ruels } = toRefs(data)
function openDialog(data) {
    open.value = true
}

function cancel() {
    open.value = false
    form.value = {}
}
defineExpose({ openDialog })
</script>
<style lang="scss" scoped>
.tip-msg {
    padding: 0 40px;

    .sub-msg {
        padding-left: 43px;
    }
}
</style>