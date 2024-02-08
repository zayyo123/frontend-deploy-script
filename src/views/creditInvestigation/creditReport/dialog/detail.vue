<template>
    <el-dialog v-model="open" title="查看详情" width="50vw" append-to-body :before-close="cancel">
        <div class="content">
            <div>
                <div class="label">调用接口：</div>
                <div class="value">{{ form.reqUrl }}</div>
            </div>
            <div class="pl_2">
                <div class="label">请求地址：</div>
                <div class="value">{{ form.reqPath }}</div>
            </div>
            <div class="params">
                <div class="label">请求参数：</div>
                <div class="value">{{ form.reqData }}</div>
            </div>
            <div class="params">
                <div class="label">返回参数：</div>
                <div class="value">{{ form.pushData }}</div>
            </div>
            <div>
                <div class="label">报送状态：</div>
                <div class="value">{{ { '-1': '失败', 1: '成功' }[form.status] }}</div>
            </div>
            <div>
                <div class="label">报送时间：</div>
                <div class="value">{{ formatTime(form.reqTime) }}</div>
            </div>
        </div>
        <template #footer>
            <div class="text-right">
                <el-button @click="cancel">关闭</el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script setup>
import { formatTime } from '@/utils/common';
import { getCreditInvestigationInfo } from '@/api/creditInvestigation/creditReport';
const form = ref({})
const open = ref(false)
function openDialog(data) {
    open.value = true
    getDetail(data.id)
}
function cancel() {
    open.value = false
    form.value = {}
}
// 获取详情
function getDetail(id) {
    getCreditInvestigationInfo({ id }).then(res => {
        form.value = res.data
    })
}
defineExpose({ openDialog })
</script>
<style lang="scss" scoped>
.content {
    display: flex;
    flex-wrap: wrap;

    &>div {
        display: flex;
        width: 49%;
        margin-bottom: 40px;

        .label {
            width: 86px;
        }
        .value{
            flex: 1;
        }
    }

    .params {
        width: 100%;
    }

    .pl_2 {
        padding-left: 2%;
    }
}
</style>