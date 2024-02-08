<template>
    <el-table v-loading="loading" :data="dataList">
        <el-table-column label="便签时间" prop="noteDate" align="center"  />
        <el-table-column label="记录人" prop="registrant" align="center" />
        <el-table-column label="便签内容" prop="noteContent" align="center"  />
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