<template>
  <div>
    <el-table :data="dataList" v-loading="loading">
      <el-table-column prop="createTime" key="createTime" label="记录时间" />
      <el-table-column prop="" key="" label="调诉阶段" />
      <el-table-column prop="urgeState" key="urgeState" label="电调状态" />
      <el-table-column prop="content" key="content" label="沟通内容" />
      <el-table-column prop="remarks" key="remarks" label="承诺还款信息" />
      <el-table-column label="材料信息">
        <template #default>
          <div></div>
        </template>
      </el-table-column>
      <el-table-column prop="" key="" label="机构" />
      <el-table-column prop="odvName" key="odvName" label="记录人员" />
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
