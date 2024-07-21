<template>
  <el-table v-loading="loading" :data="dataList">
    <el-table-column label="时间" prop="lawsuitDate" align="center" />
    <el-table-column label="诉讼状态" prop="state" align="center">
      <template #default="{ row }">
        <span>{{ stateFor(row) }}</span>
      </template>
    </el-table-column>
    <el-table-column label="说明" prop="remarks" align="center" />
  </el-table>
  <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
    @pagination="getList" />
</template>

<script setup>
import { getLawsuit } from "@/api/details/details.js";
const { proxy } = getCurrentInstance();
const route = useRoute()
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    caseId: route.params.caseId,
  },
});

const loading = ref(false);
const dataList = ref([])
const total = ref(0)
const { queryParams } = toRefs(data);
getList()
function getList() {
  loading.value = true;
  getLawsuit(queryParams.value).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  }).finally(() => (loading.value = false));
}

function stateFor(row) {
  return ["诉讼中", "已判决", "执行中", "终本", "撤销"][row.state];
}
</script>

<style scoped></style>