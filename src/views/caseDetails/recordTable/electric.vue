<template>
    <div>
        <el-table :data="dataList" v-loading="loading">
            <el-table-column prop="" label="记录时间" />
            <el-table-column prop="" label="调诉阶段" />
            <el-table-column prop="" label="电调状态" />
            <el-table-column prop="" label="沟通内容" />
            <el-table-column prop="" label="承诺还款信息" />
            <el-table-column prop="" label="材料信息">
                <template #default>
                    <div>

                    </div>
                </template>
            </el-table-column>
            <el-table-column prop="" label="机构" />
            <el-table-column prop="" label="操作人员" />
        </el-table>
    </div>
</template>
<script setup>
const props = defineProps({
    dataList: { type: Array, default: [] },
    loading: { type: Boolean, default: false },
    handlePreview: { type: Function, default: () => { } },
    handleDownload: { type: Function, default: () => { } },
})
</script>
