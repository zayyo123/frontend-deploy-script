<template>
    <el-dialog title="编辑资方比例" v-model="open" width="750px" :before-close="cancel" append-to-body>
        <div class="info-list">
            <div class="info-item">
                <div class="info-item-content">
                    <div class="info-item-content-label">资方名称</div>
                    <el-select placeholder="请选择资方" style="width:240px">
                        <el-option />
                    </el-select>
                </div>
                <div class="info-item-content">
                    <div class="info-item-content-label">比例</div>
                    <el-input placeholder="请输入比例" style="width:240px" />
                </div>
                <!-- <el-button type="primary">新增资方</el-button>
                <el-button type="danger">删除</el-button> -->
            </div>
        </div>
        <template #footer>
            <div class="text-center">
                <el-button @click="cancel">取消</el-button>
                <el-button @click="cancel" type="primary">保存</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
const open = ref(false)
const data = reactive({
    form: {},
    rules: {}
})
const { form, rules } = toRefs(data)
function openDialog(data) {
    open.value = true
}
function cancel() {
    form.value = {}
    open.value = false
}
defineExpose({ openDialog })
</script>

<style lang="scss" scoped>
.info-list {
    .info-item {
        display: flex;

        .info-item-content {
            display: flex;
            align-items: center;

            .info-item-content-label {
                width: 100px;
                text-align: right;
                font-weight: bold;
                margin-right: 10px;
            }
        }
    }
}
</style>