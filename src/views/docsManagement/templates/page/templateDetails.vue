<template>
    <el-dialog title="预览" v-model="open" width="650px" :before-close="cancel">
        <div class="case-pdf">
            <previewPdf v-if="pdfSrc && pdfSrc.length > 0" :pdfSrc="pdfSrc" :total="total"/>
        </div>
        <template #footer>
            <div class="dialog-footer" style="text-align:center">
                <el-button type="primary"  @click="cancel">确定</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup name="TemplateDetails">
import { ref } from 'vue';
import previewPdf from "@/components/PreviewPdf/previewPdf.vue";

const open = ref(false);
const pdfSrc = ref(undefined);
const total = ref(undefined);

//打开弹窗 - 接收行数据对象
function opendialog(row) {
    pdfSrc.value = row.previewUrl;
    total.value = row.previewPages;
    open.value = true; 
}

//关闭弹窗
function cancel() {
    open.value = false;
    pdfSrc.value = undefined;
    total.value = undefined;
}

defineExpose({
  opendialog
});

</script>

<style scoped>
.case-pdf{
    width: 100%;
    height: 550px;
    overflow: auto;
    overflow-x: hidden;
}
</style>