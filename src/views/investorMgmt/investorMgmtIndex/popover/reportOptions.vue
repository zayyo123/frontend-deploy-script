<template>
    <el-popover placement="right" ref="popoverRef" :popper-class="`reportInfo-popover-${index}`"
        width="300" trigger="click">
        <template #reference>
            <span @click.stop style="cursor: pointer; display: inline-flex;">
                <el-icon class="report-icon">
                    <Operation />
                </el-icon>
            </span>
        </template>
        <div>
            <div class="custom-header">
                <span>勾选展示</span>
                <span class="count-text">{{ tempSelectedArr.length }}/{{ dataList.length }}</span>
            </div>
            <div class="checkbox-container">
                <el-checkbox-group v-model="tempSelectedArr">
                    <el-row :gutter="24">
                        <el-col :span="24" v-for="v in dataList" :key="v">
                            <el-checkbox :label="v.prop" :value="v.prop">
                                {{ v.label }}
                            </el-checkbox>
                        </el-col>
                    </el-row>
                </el-checkbox-group>
            </div>
            <div class="button-group">
                <el-button size="small" @click="handleCancel">取消</el-button>
                <el-button size="small" type="primary" @click="handleConfirm">确认</el-button>
            </div>
        </div>
    </el-popover>
</template>

<script setup>
const { proxy } = getCurrentInstance()
const emits = defineEmits(['update:selectedArr'])
const props = defineProps({
    index: { type: [String, Number], default: 0 },
    dataList: { type: Array, default: [] },
    selectedArr: { type: Array, default: [] },
})
const popoverRef = ref(null)
const tempSelectedArr = ref([...props.selectedArr])

// 监听 props 变化，同步到临时数组
watch(() => props.selectedArr, (newVal) => {
    tempSelectedArr.value = [...newVal]
}, { deep: true })

function handleConfirm() {
    emits('update:selectedArr', tempSelectedArr.value)
    popoverRef.value.hide()
}

function handleCancel() {
    tempSelectedArr.value = [...props.selectedArr]
    popoverRef.value.hide()
}
</script>

<style lang="scss" scoped>
.report-icon {
    color: #409eff;
}

.custom-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    margin: -12px -12px 12px -12px;
    background-color: #f5f7fa;
    font-weight: 500;
    font-size: 14px;
    color: #303133;
}

.count-text {
    font-size: 13px;
    color: #909399;
    font-weight: normal;
}

.checkbox-container {
    max-height: 400px;
    overflow-y: auto;
    overflow-x: hidden;
}

.button-group {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid #ebeef5;
}
</style>