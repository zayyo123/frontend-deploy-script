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
</script>

<style scoped></style>
