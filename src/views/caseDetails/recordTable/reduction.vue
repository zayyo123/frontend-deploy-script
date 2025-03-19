<template>
  <el-table v-loading="loading" :data="dataList">
    <el-table-column label="减免方案" prop="" align="center" min-width="120" />
    <el-table-column label="减免后应还金额" :formatter="row => numFilter(row.amountAfterDeduction || 0)" align="center"
      min-width="120" />
    <el-table-column label="减免金额" prop="" align="center" min-width="120" />
    <el-table-column label="分期期数" prop="" align="center" min-width="120" />
    <el-table-column label="减免时效" prop="" align="center" min-width="120" />
    <el-table-column label="减免方案" prop="" align="center" min-width="120" />
    <el-table-column label="每期还款日期" prop="" align="center" min-width="120" />
    <el-table-column label="审核状态" width="120" align="center">
      <template #default="{ row, $index }">
        <ApprovalProgress :gridData="gridData" :key="$index" :isShowReason="['未通过', '已退案关闭'].includes(row.state)">
          <template #default>
            <el-button type="text" @click="showPopover(row)">
              {{ row.state }}
            </el-button>
          </template>
        </ApprovalProgress>
      </template>
    </el-table-column>
    <el-table-column label="申请人" prop="applicant" align="center" width="120" />
    <el-table-column label="申请时间" prop="applyDate" align="center" width="160" />
    <el-table-column align="center" label="操作栏" width="180">
      <template #default="{ row }">
        <el-button type="text" @click="handleCheckDetails(row)">详情</el-button>
        <el-button type="text" @click="handleCheckProof(row)">查看凭证</el-button>
      </template>
    </el-table-column>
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
const gridData = ref([])
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  caseId: route.params.caseId,
});

const loading = ref(false);
const dataList = ref([])
const total = ref(0)
getList()
function getList() {
  loading.value = true;
  getReduction(queryParams.value).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  }).finally(() => (loading.value = false));
}
</script>
