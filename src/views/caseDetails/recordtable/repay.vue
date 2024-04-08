<template>
  <el-table v-loading="loading" :data="dataList">
    <el-table-column label="登记时间" prop="createTime" key="createTime" align="center" />
    <el-table-column label="登记人" prop="registrar" key="registrar" align="center" />
    <el-table-column label="还款时间" prop="repaymentDate" key="repaymentDate" align="center">
      <template #default="{ row }">
        <div> {{ contentFor(row.repaymentDate) }} </div>
      </template>
    </el-table-column>
    <el-table-column label="还款金额" prop="repaymentMoney" key="repaymentMoney" align="center">
      <template #default="{ row }">
        {{ numFilter(row.repaymentMoney || 0) }}
      </template>
    </el-table-column>
    <el-table-column label="还款渠道" prop="repaymentMode" key="repaymentMode" align="center" />
    <el-table-column label="订单号" prop="orderNo" key="orderNo" align="center">
      <template #default="{ row }">
        <div> {{ contentFor(row.repaymentDate) }} </div>
      </template>
    </el-table-column>
    <el-table-column label="还款类型" prop="repaymentType" key="repaymentType" align="center" />
    <el-table-column label="审核状态" prop="examineState" key="examineState" align="center">
      <template #default="{ row }">
        <div> {{ contentFor(row.examineState) }} </div>
      </template>
    </el-table-column>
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
</template>

<script setup>
import { numFilter } from "@/utils/common";
const props = defineProps({
  loading: {
    type: Boolean,
    default: false,
  },
  dataList: {
    type: Array,
    default: [],
  },
});

// 格式化内容
function contentFor(value) {
  return value ? value : '--'
}
</script>

<style scoped></style>
