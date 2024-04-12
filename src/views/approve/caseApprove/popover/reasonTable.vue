<template>
    <el-popover :placement="placement" :width="width" :trigger="trigger">
        <el-table :data="gridData">
            <el-table-column show-overflow-tooltip label="处理时间" prop="examineTime" key="examineTime" width="160px" />
            <el-table-column show-overflow-tooltip label="处理人" prop="examineBy" key="examineBy" width="100px" />
            <el-table-column show-overflow-tooltip label="处理状态" prop="approveStart" key="approveStart" width="100px"
                :formatter="statusFor" />
            <el-table-column show-overflow-tooltip label="原因" prop="reason" key="reason" width="100px"
                :formatter="(row) => row.reason || '--'" />
        </el-table>
        <template #reference>
            <slot name="referenceTip" />
        </template>
    </el-popover>
</template>
<script setup>
const props = defineProps({
    placement: { type: String, default: 'bottom' },
    trigger: { type: String, default: 'click' },
    width: { type: Number, default: 450 },
    gridData: { type: Array, default: [] }
})

function statusFor(row) {
    const obj = { 0: '通过', 1: '未通过', 2: '待审核' }
    return obj[row.examineState]
}
</script>