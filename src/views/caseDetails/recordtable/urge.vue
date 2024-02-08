<template>
  <el-table v-loading="loading" :data="dataList">
    <el-table-column label="催记时间" prop="createTime" key="createTime" align="center" :width="190" />
    <el-table-column label="联系人" prop="liaison" key="liaison" align="center" />
    <el-table-column label="联系方式" prop="contactMode" key="contactMode" align="center" />
    <el-table-column label="跟进状态" prop="followUpState" key="followUpState" align="center" :width="100" />
    <el-table-column label="催收状态" prop="urgeState" key="urgeState" align="center" :width="100" />
    <el-table-column label="沟通内容" prop="content" key="content" :width="300" align="center" />
    <el-table-column label="承诺还款信息/备注" key="remarks" prop="remarks" align="center" /> <el-table-column label="催收员" prop="odvName" key="odvName" align="center" :width="100" />
    <el-table-column label="联系渠道" prop="contactMedium" key="contactMedium" align="center" :width="80" />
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
</script>

<style scoped></style>
