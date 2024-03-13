<template>
  <el-table v-loading="loading" :data="dataList">
    <el-table-column
      label="申请时间"
      prop="applyDate"
      key="applyDate"
      align="center"
    />
    <el-table-column
      label="申请人"
      prop="applicant"
      key="applicant"
      align="center"
    />
    <el-table-column
      label="申请原因"
      prop="reason"
      key="reason"
      align="center"
    />
    <el-table-column
      label="协催人"
      prop="helper"
      key="helper"
      align="center"
    />
    <el-table-column
      label="协催状态"
      prop="state"
      key="state"
      :formatter="stateChange"
      align="center"
    />
    <el-table-column
      label="协催内容"
      prop="assistContent"
      key="assistContent"
      align="center"
    />
  </el-table>
</template>

<script setup>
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

//状态 0-待协催，1-持续协催，2-完成协催，3-终止协催
function stateChange(row) {
  return ["待协催", "持续协催", "完成协催", "终止协催"][row.state];
}
</script>

<style scoped></style>
