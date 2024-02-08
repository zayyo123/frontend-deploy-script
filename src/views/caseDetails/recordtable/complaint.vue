<template>
    <el-table v-loading="loading" :data="dataList">
        <el-table-column label="登记时间" prop="complaintDate" align="center"  />
        <el-table-column label="登记人" prop="registrant" align="center" />
        <el-table-column label="投诉内容" prop="complaintContent" align="center" />
    </el-table>
</template>

<script setup>
    const props = defineProps({
        loading: {
            type: Boolean,
            default: false
        },
        dataList: {
            type: Array,
            default: []
        }
    })
</script>

<style scoped>
   
</style>