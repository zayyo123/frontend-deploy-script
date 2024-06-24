<template>
  <div>
    <el-table :data="dataList" v-loading="loading">
      <el-table-column prop="createTime" key="createTime" label="记录时间" />
      <el-table-column prop="mediateStage" key="mediateStage" label="调诉阶段" />
      <el-table-column prop="mediateContent" key="mediateContent" label="内容">
        <template #default>
          <div></div>
        </template>
      </el-table-column>
      <el-table-column
        prop="outsourcingTeamName"
        key="outsourcingTeamName"
        label="机构"
      />
      <el-table-column prop="createBy" key="createBy" label="操作人员" />
    </el-table>
  </div>
</template>
<script setup>
const props = defineProps({
  dataList: { type: Array, default: [] },
  loading: { type: Boolean, default: false },
  handlePreview: { type: Function, default: () => {} },
  handleDownload: { type: Function, default: () => {} },
});
</script>
