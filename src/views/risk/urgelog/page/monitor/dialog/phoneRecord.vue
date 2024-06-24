<template>
  <el-dialog
    title="电话记录"
    v-model="open"
    width="1000px"
    :before-close="cancel"
    append-to-body
  >
    <el-table :data="dataTable">
      <el-table-column label="记录时间" prop="" key="" align="center" />
      <el-table-column label="联络人(关系)" prop="" key="" align="center" />
      <el-table-column label="联络方式" prop="" key="" align="center" />
      <el-table-column label="跟进状态" prop="" key="" align="center" />
      <el-table-column label="跟进记录" prop="" key="" align="center" />
      <el-table-column label="沟通内容" prop="" key="" align="center" />
      <el-table-column
        label="承诺还款信息/备注"
        :width="160"
        prop=""
        key=""
        align="center"
      />
      <el-table-column label="催收员" prop="" key="" align="center" />
      <el-table-column label="操作" prop="" key="" align="center" />
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <template #footer>
      <el-button @click="cancel">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
const { proxy } = getCurrentInstance();

const open = ref(false);

const dataTable = ref([]);

const total = ref(0);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

const openDialog = () => {
  open.value = true;
};

const cancel = () => {
  open.value = false;
};

const getList = () => {};

defineExpose({ openDialog });
</script>

<style lang="scss" scoped></style>
