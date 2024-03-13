<template>
  <el-table v-loading="loading" :data="dataList">
    <el-table-column label="坐席组" align="center" key="groupCname" prop="groupCname" />
    <el-table-column label="坐席姓名" align="center" key="odvName" prop="odvName" />
    <el-table-column label="是否接通" align="center" key="answer" prop="answer">
      <template #default="scope">
        <span>{{ scope.row.answer === "n" ? "否" : "是" }}</span>
      </template>
    </el-table-column>
    <el-table-column
      label="呼叫开始时间"
      align="center"
      key="callTime"
      prop="callTime"
      :width="180"
    />
    <el-table-column
      label="通话开始时间"
      align="center"
      key="answerStart"
      prop="answerStart"
      :width="180"
    />
    <el-table-column
      label="通话结束时间"
      align="center"
      key="answerEnd"
      prop="answerEnd"
      :width="180"
    />
    <el-table-column
      label="通话时长（s）"
      align="center"
      key="agentDuration"
      prop="agentDuration"
      :width="180"
    />
    <el-table-column
      label="呼叫类型"
      align="center"
      key="callroter"
      prop="callroter"
      :formatter="callroterChange"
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

//呼叫类型转换
function callroterChange(row) {
  if (row.callroter) {
    return ["呼入", "呼出", "", "磋商", "内呼"][row.callroter];
  } else {
    return "--";
  }
}
</script>

<style scoped></style>
