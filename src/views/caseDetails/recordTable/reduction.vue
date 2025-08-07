<template>
  <div>
    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="减免方案" prop="recordType" width="160" :formatter="row => reductionWayEnum[row.recordType]"
        key="recordType" align="center" />
      <el-table-column label="减免后应还金额" prop="amountAfterDeduction" width="120"
        :formatter="row => numFilter(row.amountAfterDeduction)" align="center" />
      <el-table-column label="减免金额" prop="amountDeduction" width="120"
        :formatter="row => numFilter(row.amountDeduction)" align="center" />
      <el-table-column label="分期期数" prop="stagingNum" width="120" key="stagingNum" align="center" />
      <el-table-column label="减免时效" prop="reliefValidity" min-width="120" key="reliefValidity" align="center" />
      <el-table-column label="每期还款日期" prop="afterReductionDate" min-width="120" key="afterReductionDate"
        align="center" />
      <el-table-column label="审核状态" min-width="120" align="center">
        <template #default="{ row }">
          <ApprovalProgress :gridData="gridData">
            <el-button type="text" @click="showPopover(row)">
              {{ row.state }}
            </el-button>
          </ApprovalProgress>
        </template>
      </el-table-column>
      <el-table-column label="申请人" prop="applicant" min-width="120" key="applicant" align="center" />
      <el-table-column label="申请时间" prop="applyDate" min-width="120" key="applyDate" width="160" align="center" />
      <el-table-column fixed="right" width="160" label="操作栏">
        <template #default="{ row }">
          <el-button type="text" @click="handleCheckDetails(row)">详情</el-button>
          <el-button type="text" @click="handleCheckproof(row)">查看凭证</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
    <ReductionDetails ref="ReductionDetailsRef" @getList="getList" />
    <!-- 查看凭证 -->
    <ReductionPreviewFile ref="ReductionPreviewFileRef" />
  </div>
</template>

<script setup>
import { numFilter } from "@/utils/common";
import { reductionWayEnum } from "@/utils/enum";
import { getProceIndex } from "@/api/assets/caseApprove";
import { getReduction } from "@/api/details/details.js";
import ReductionDetails from '@/components/reductionDetails/index';
import ReductionPreviewFile from "@/components/reductionPreviewFile";
const { proxy } = getCurrentInstance()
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
function handleCheckDetails(row) {
  const reqForm = { id: row.id }
  proxy.$refs['ReductionDetailsRef'].openDialog(reqForm)
}


function handleCheckproof(row) {
  proxy.$refs['ReductionPreviewFileRef'].openDialog({ ...row, id: row.id })
}

//气泡框展示
function showPopover(row) {
  let req = { applyId: row.id, code: 1 };
  getProceIndex(req).then((res) => {
    gridData.value = res.data;
  })
}
</script>
