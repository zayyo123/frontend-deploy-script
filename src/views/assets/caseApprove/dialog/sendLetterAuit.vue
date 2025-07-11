<template>
    <el-dialog :title="`预览(发函批次号 - 发函人名称)`" v-model="open" width="850px" append-to-body :before-close="cancel">
        <div class="preview-area">
            {{ fileInfo.fileUrl }}
        </div>
        <template #footer>
            <div class="text-center">
                <el-button :loading="loading" @click="handleStep(-1)">上一个</el-button>
                <el-button type="primary" plain :loading="loading" @click="nextStepAuit(0)">通过，预览下一个</el-button>
                <el-button type="success" plain :loading="loading" @click="nextStepAuit(1)">不通过，预览下一个</el-button>
                <el-button :loading="loading" @click="handleStep(1)">下一个</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script setup>
import { getAuitListApi } from '@/api/approval/sendLetter';


const props = defineProps({ getList: Function, default: () => { } });
//全局配置
const { proxy } = getCurrentInstance();
const loading = ref(false);
const open = ref(false);
const previewIndex = ref(0)
const dataList = ref([
    { fileUrl: 111111, id: 1 },
    { fileUrl: 222222, id: 2 },
    { fileUrl: 333333, id: 3 },
    { fileUrl: 444444, id: 4 },
    { fileUrl: 555555, id: 5 },
])

//打开窗口
function openDialog(data) {
    open.value = true
    getAuitListApi(data).then(res => {
        console.log(111111111, res);

    })
}

//审核
function nextStepAuit(status) {
    if (previewIndex.value == dataList.value.length - 1) {
        previewIndex.value = dataList.value.length - 1
        return false
    }

    previewIndex.value += 1
    nextTick(() => {
        dataList.value[previewIndex.value].status = status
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
    height: 65vh;
    overflow: auto;
}
</style>