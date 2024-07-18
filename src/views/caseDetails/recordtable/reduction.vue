<template>
  <el-table v-loading="loading" :data="dataList">
    <el-table-column label="申请时间" prop="applyDate" align="center" />
    <el-table-column label="申请人" prop="applicant" align="center" />
    <el-table-column label="申请原因" prop="reason" align="center" />
    <el-table-column label="减免后应还金额" prop="amountAfterDeduction" align="center">
      <template #default="{ row }">
        {{ numFilter(row.amountAfterDeduction || 0) }}
      </template>
    </el-table-column>
    <el-table-column label="减免后还款日" prop="afterReductionDate" align="center" />
    <el-table-column label="申请状态" prop="state" align="center" />
  </el-table>
  <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
    @pagination="getList" />
</template>

<script setup>
import { numFilter } from "@/utils/common";
import { getReduction } from "@/api/details/details.js";
const route = useRoute()
const props = defineProps({
  handlePreview: { type: Function, default: () => { } },
  handleDownload: { type: Function, default: () => { } },
});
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
  getReduction(queryParams.value).then((res) => {
    dataList.vlaue = res.rows;
    total.value = res.total;
  }).finally(() => (loading.value = false));
}
</script>
