<template>
  <el-table v-loading="loading" :data="dataList">
    <el-table-column label="登记时间" prop="createTime" key="createTime" align="center" width="160px" />
    <el-table-column label="登记人" prop="registrar" key="registrar" align="center" />
    <el-table-column label="还款时间" prop="repaymentDate" key="repaymentDate" align="center" />
    <el-table-column label="还款金额" prop="repaymentMoney" key="repaymentMoney" align="center">
      <template #default="{ row }">
        {{ numFilter(row.repaymentMoney || 0) }}
      </template>
    </el-table-column>
    <el-table-column label="还款渠道" prop="repaymentMode" key="repaymentMode" align="center" />
    <el-table-column label="订单号" prop="orderNo" key="orderNo" align="center" />
    <el-table-column label="还款类型" prop="repaymentType" key="repaymentType" align="center" />
    <el-table-column label="还款阶段" prop="repaymentStage" key="repaymentStage" align="center" />
    <el-table-column label="审核状态" prop="examineState" key="examineState" align="center" />
    <el-table-column label="还款凭证" prop="repaymentProof" key="repaymentProof" align="center">
      <template #default="{ row }">
        <el-image style="width: 20px; height: 20px" :src="row.repaymentProof" :previewSrcList="[row.repaymentProof]"
          :initial-index="1" fit="cover" hide-on-click-modal preview-teleported>
          <template #error>
            <span>--</span>
          </template>
        </el-image>
      </template>
    </el-table-column>
  </el-table>
  <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
    @pagination="getList" />
</template>
<script setup>
import { numFilter } from "@/utils/common";
import { getRepay } from "@/api/details/details.js";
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
  getRepay(queryParams.value).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  }).finally(() => (loading.value = false));
}
</script>
