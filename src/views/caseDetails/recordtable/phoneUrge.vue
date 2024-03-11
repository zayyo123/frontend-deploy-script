<template>
  <el-table :data="dataList" :loading="loading">
    <el-table-column label="记录时间" prop="createTime" key="createTime" align="center" />
    <el-table-column label="调诉阶段" prop="mediationPhase" key="mediationPhase" align="center" />
    <el-table-column label="电催阶段" prop="urgeState" key="urgeState" align="center" />
    <el-table-column label="沟通内容" align="center">
      <template #default="scope">
        <span> {{ scope.row.content }}</span>
      </template>
    </el-table-column>
    <el-table-column label="材料信息" prop="remarks" width="150px" key="remarks" align="center">
         <template #default="scope">
        <div v-for="(item,index) in JSON?.parse(scope.row?.mediateContent)" :key="index">
          <!-- <div v-if="item.type == 'file'">
            <span>{{item.key}}:</span>
            <span style="text-blue ml10" @click="downloadFile(item.fileUrl,item.value)">{{item.value}}</span>
          </div> -->
          <div>
            <span>{{item.fieldName}}:</span>
            <span class="ml10">{{item[item.receiveParam]}}</span>
          </div>
        </div>
      </template>
    </el-table-column>
    <el-table-column label="机构" prop="teamName" key="teamName" align="center" />
    <el-table-column label="记录人员" prop="createBy" key="createBy" align="center" />
  </el-table>
</template>

<script setup>
const { proxy } = getCurrentInstance();
const props = defineProps({
  dataList: {
    type: Array,
    default: [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
});
</script>

<style scoped></style>
