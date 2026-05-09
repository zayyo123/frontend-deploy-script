<template>
    <el-dialog :title="`预览(${fileInfo.batchNum || ''}- ${fileInfo.createBy || ''})`" v-model="open" width="650px"
        append-to-body :before-close="cancel">
        <div class="preview-area">
            <PreviewPdf v-if="fileInfo.previewUrl && fileInfo.previewUrl" :pdfSrc="fileInfo.previewUrl"
                :total="fileInfo.previewPages || 1" />
        </div>
        <template #footer>
            <div class="text-center">
                <el-button :loading="loading" v-if="dataList.length > 1 && previewIndex != 0"
                    @click="handleStep(-1)">上一个</el-button>
                <el-button type="primary" plain :loading="loading" @click="nextStepAuit(0)">
                    {{ dataList.length == 1 ? "通过" : '通过，预览下一个' }}
                </el-button>
                <el-button type="success" plain :loading="loading" @click="nextStepAuit(1)">
                    {{ dataList.length == 1 ? "不通过" : '不通过，预览下一个' }}
                </el-button>
                <el-button :loading="loading" v-if="dataList.length > 1 && previewIndex != dataList.length - 1"
                    @click="handleStep(1)">下一个</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script setup>
import PreviewPdf from "@/components/PreviewPdf/previewPdf.vue"
import { getAuitListApi, getAuitApi } from '@/api/approval/sendLetter';
const props = defineProps({ getList: Function, default: () => { } });
//全局配置
const { proxy } = getCurrentInstance();
const loading = ref(false);
const open = ref(false);
const previewIndex = ref(0)
const dataList = ref([])

//打开窗口
function openDialog(data) {
    open.value = true
    getAuitListApi(data).then(res => {
        if (res.data && res.data.length) {
            loading.value = true
            dataList.value = res.data
            return false
        }
        proxy.$modal.msgWarning('当前函件没有审批的数据！')
    }).finally(() => loading.value = false)
}

//审核
function nextStepAuit(status) {
    if (dataList.value.length == 1) {
        const reqForm = {
            letterList: dataList.value.map(v => ({ id: v.id, passOrNo: status })),
        }
        loading.value = true
        getAuitApi(reqForm).then(res => {
            if (res.code == 200) {
                cancel()
                props.getList && props.getList()
                proxy.$modal.msgSuccess('操作成功！')
            }
        }).finally(() => loading.value = false)
        return false
    }

    if (previewIndex.value == dataList.value.length - 1) {
        previewIndex.value = dataList.value.length - 1
        return false
    }
    dataList.value[previewIndex.value].status = status
    nextTick(() => {
        previewIndex.value += 1
    })
}

// 步骤（上一步/下一步）
function handleStep(step) {
    if (previewIndex.value == 0 && step == -1) {
        previewIndex.value = 0
        return false
    }
    if (previewIndex.value == dataList.value.length - 1 && step == 1) {
        previewIndex.value = dataList.value.length - 1
        return false
    }
    previewIndex.value += step
    nextTick(() => {
        delete dataList.value[previewIndex.value].status
    })
}
//取消
function cancel() {
    open.value = false;
}

const fileInfo = computed(() => dataList.value[previewIndex.value] || {})
defineExpose({ openDialog });
</script>
<style lang="scss" scoped>
.preview-area {
    width: 100%;
    height: 60vh;
    padding: 0 10px;
    overflow-y: auto;
}

:deep(.el-dialog__body) {
    padding: 0 10px;
}
</style>