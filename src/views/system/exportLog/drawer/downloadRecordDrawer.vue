<template>
  <el-drawer
    v-model="drawerVisible"
    title="下载记录"
    direction="rtl"
    size="60%"
    append-to-body
    @close="handleClose"
  >
    <el-table :data="dataList" v-loading="loading" stripe>
      <el-table-column
        prop="createTime"
        label="下载时间"
        align="center"
        min-width="180"
      />
      <el-table-column
        prop="operatorName"
        label="下载人"
        align="center"
        width="150"
      />
      <el-table-column
        prop="remark"
        label="说明"
        align="center"
        min-width="200"
        show-overflow-tooltip
      />
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </el-drawer>
</template>

<script setup>
import { ref, reactive, getCurrentInstance } from "vue";
import { getDownloadRecord } from "@/api/system/exportLog";

const { proxy } = getCurrentInstance();

const drawerVisible = ref(false);
const loading = ref(false);
const total = ref(0);
const dataList = ref([]);

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  id: null,
});

// 获取列表数据
function getList() {
  loading.value = true;
  getDownloadRecord(queryParams)
    .then((res) => {
      if (res.code === 200) {
        dataList.value = res.rows || [];
        total.value = res.total || 0;
      }
    })
    .finally(() => {
      loading.value = false;
    });
}

// 打开抽屉
function open(id) {
  queryParams.id = id;
  queryParams.pageNum = 1;
  drawerVisible.value = true;
  getList();
}

// 关闭抽屉
function handleClose() {
  drawerVisible.value = false;
  dataList.value = [];
  queryParams.pageNum = 1;
}

// 暴露方法给父组件
defineExpose({
  open,
});
</script>

<style lang="scss" scoped>
:deep(.el-drawer__body) {
  padding: 20px;
}
</style>
