<template>
    <div class="app-container">
        <el-tabs v-model="activeName" type="card" class="demo-tabs">
            <el-tab-pane label="坐席模型" name="坐席模型" />
            <el-tab-pane label="客户模型" name="客户模型" />
        </el-tabs>
        <seatTab v-if="activeName == '坐席模型'" />
        <clientTab v-if="activeName == '客户模型'" />
    </div>
</template>

<script setup>
import seatTab from './tabPage/seatTab';
import clientTab from './tabPage/clientTab';
const activeName = ref('坐席模型')
</script>

<style lang="scss" scoped></style>