<template>
  <div class="app-container">
    <el-table :data="dataTable">
      <el-table-column label="ID" prop="" key="" align="center" />
      <el-table-column label="一级阶段名称" prop="" key="" align="center" />
      <el-table-column label="二级阶段名称" prop="" key="" align="center" />
      <el-table-column label="排序" prop="" key="" align="center" />
      <el-table-column label="创建时间" prop="" key="" align="center" />
      <el-table-column label="状态" prop="" key="" align="center" />
      <el-table-column label="操作" prop="" key="" align="center">
        <template #default="{ row }">
          <el-button
            type="text"
            @click="handleSet(row)"
            v-if="checkPermi(['system:stage:lawsuit:setForm'])"
            >设置表单</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList()"
    />
  </div>
</template>

<script setup>
const { proxy } = getCurrentInstance();

import { checkPermi } from "@/utils/permission";

const dataTable = ref([]);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});
const total = ref(0);
const loading = ref(false);

const getList = () => {};

const handleSet = () => {};
</script>

<style lang="scss" scoped></style>
