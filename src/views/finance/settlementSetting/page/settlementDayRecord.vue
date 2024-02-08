<template>
  <div class="app-container">
    <el-table :data="recordList">
      <el-table-column prop="createTime" label="变更时间" align="center" />
      <el-table-column prop="beforeChange" label="变更前账单" align="center" />
      <el-table-column prop="afterChange" label="变更后账单" align="center" />
      <el-table-column prop="createBy" label="变更人" align="center" />
      <el-table-column prop="remarks" label="备注" align="center" />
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
import { reactive, ref, toRefs } from "vue";
import { useRoute } from "vue-router";
import { getSettlementRecord } from "@/api/finance/rateSetting";
const route = useRoute();
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    teamId: route.params.teamId,
  },
});
const { queryParams } = toRefs(data);
const total = ref(0);
const recordList = ref([]);
function getList() {
  getSettlementRecord(queryParams.value).then((res) => {
    recordList.value = res.rows || [];
    total.value = res.total;
  });
}
getList();
</script>