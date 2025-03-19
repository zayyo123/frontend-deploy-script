<template>
    <el-popover placement="bottom" :width="500" trigger="click">
        <template #reference>
            <slot></slot>
        </template>
        <el-table :data="gridData">
            <el-table-column width="160" property="approveTime" label="处理时间" />
            <el-table-column width="100" property="approve0bjectName" label="处理人" show-overflow-tooltip />
            <el-table-column width="100" property="approveStart" :formatter="row => handleStutasNewEnum[row.approveStart]"
                label="处理状态" />
            <el-table-column min-width="100" property="refuseReason" :formatter="reasonFor" label="原因" />
        </el-table>
    </el-popover>
</template>

<script setup>
import { handleStutasNewEnum } from '@/utils/enum';

const props = defineProps({
    gridData: { type: Array, default: [] }
})
//原因
function reasonFor(row) {
    return row.refuseReason ? row.refuseReason : `--`;
}
</script>

<style lang="scss" scoped></style>