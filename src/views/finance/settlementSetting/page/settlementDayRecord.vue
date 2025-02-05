<template>
  <div class="app-container">
    <el-table :data="dataList" v-loading="loading">
      <el-table-column prop="createTime" label="变更时间" align="center" />
      <el-table-column prop="beforeChange" label="变更前账单" align="center" />
      <el-table-column prop="afterChange" label="变更后账单" align="center" />
      <el-table-column prop="createBy" label="变更人" align="center" />
      <el-table-column prop="remarks" label="备注" align="center">
        <template #default="{ row }">
          <Tooltip :content="row.remarks" :length="25" />
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>
</template>
<script setup>
import { getSettlementRecord } from "@/api/finance/rateSetting";
const route = useRoute();
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  teamId: route.query.teamId,
});
const loading = ref(false)
const total = ref(0);
const dataList = ref([]);
function getList() {
  loading.value = true
  getSettlementRecord(queryParams.value).then((res) => {
    dataList.value = res.rows || [];
    total.value = res.total;
  }).finally(() => loading.value = false);
}
getList();
</script>