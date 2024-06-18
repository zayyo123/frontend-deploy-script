<template>
  <div class="app-container">
    <el-table :data="dataTable" v-loading="loading">
      <el-table-column label="法院名称" prop="" key="" align="center" />
      <el-table-column label="辖区" prop="" key="" align="center" />
      <el-table-column label="地址" prop="" key="" align="center" />
      <el-table-column label="关联文书" prop="" key="" align="center" />
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script setup>
const { proxy } = getCurrentInstance();

const dataTable = ref([]);
const total = ref(0);
const loading = ref(false);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

const getList = () => {};
</script>

<style lang="scss" scoped></style>
