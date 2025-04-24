<template>
    <el-popover placement="bottom" :width="500" trigger="click">
        <template #reference>
            <slot></slot>
        </template>
        <el-table :data="gridData">
            <el-table-column width="190" v-if="isSequence" label="审批顺序">
                <template #default="{ $index }">{{ $index + 1 }}</template>
            </el-table-column>
            <el-table-column width="160" prop="approveTime" label="处理时间" />
            <el-table-column width="100" prop="approve0bjectName" label="处理人" show-overflow-tooltip />
            <el-table-column width="100" prop="approveStart" :formatter="row => handleStutasNewEnum[row.approveStart]"
                label="处理状态" />
            <el-table-column min-width="100" prop="refuseReason" :formatter="reasonFor" label="原因" />
        </el-table>
    </el-popover>
</template>

<script setup>
import { handleStutasNewEnum } from '@/utils/enum';

const props = defineProps({
    gridData: { type: Array, default: [] },
    isSequence: { type: Boolean, default: false }
})
//原因
function reasonFor(row) {
    return row.refuseReason ? row.refuseReason : `--`;
}
</script>

<style lang="scss" scoped></style>