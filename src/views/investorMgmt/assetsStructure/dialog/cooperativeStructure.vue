<template>
    <el-dialog title="编辑合作结构" v-model="open" width="750px" :before-close="cancel" append-to-body>
        <div class="area-list">
            <div class="title">优先级回款</div>
            <div class="content mt20">
                <span class="content-label">优先级回款类型</span>
                <el-radio-group>
                    <el-radio label="先息后本" name="先息后本">先息后本</el-radio>
                    <el-radio label="本金" name="本金">本金</el-radio>
                </el-radio-group>
            </div>
            <div class="info-list">
                <div class="info-item">
                    <div class="content">
                        <div class="content-label"> 资方名称</div>
                        <el-select placeholder="请选择资方" style="width: 240px;">
                            <el-option />
                        </el-select>
                    </div>
                    <div class="content">
                        <div class="content-label">年化利息</div>
                        <el-input placeholder="请输入年化利息" style="width: 240px;" />
                    </div>
                    <!-- <el-button type="primary">新增资方</el-button>
                <el-button type="danger">删除</el-button> -->
                </div>
            </div>
        </div>
        <div class="area-list">
            <div class="title">劣后级回款</div>
            <div class="content mt20">
                <span class="content-label">劣后级回款类型</span>
                <el-radio-group>
                    <el-radio label="先息后本" name="先息后本">先息后本</el-radio>
                    <el-radio label="本金" name="本金">本金</el-radio>
                </el-radio-group>
            </div>
            <div class="info-list">
                <div class="info-item">
                    <div class="content">
                        <div class="content-label"> 资方名称</div>
                        <el-select placeholder="请选择资方" style="width: 240px;">
                            <el-option />
                        </el-select>
                    </div>
                </div>
            </div>
        </div>
        <div class="area-list">
            <div class="title">超额分润</div>
            <div class="info-list mt20">
                <div class="info-item">
                    <div class="content">
                        <div class="content-label"> 资方名称</div>
                        <el-select placeholder="请选择资方" style="width: 240px;">
                            <el-option />
                        </el-select>
                    </div>
                    <div class="content">
                        <div class="content-label">比例</div>
                        <el-input placeholder="请输入比例" />
                    </div>
                </div>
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
const open = ref(true)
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
.area-list {
    margin-bottom: 20px;

    .title {
        font-weight: bold;
        padding-bottom: 10px;
        border-bottom: 1px solid #999;
    }

    .info-item {
        display: flex;

        &>div {
            flex: 1;
            display: flex;
        }
    }

    .content {
        display: flex;
        align-items: center;

        .content-label {
            width: 100px;
            font-weight: bold;
            margin-right: 20px;
            text-align: right;
        }
    }
}
</style>