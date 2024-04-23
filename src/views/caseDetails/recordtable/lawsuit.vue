<template>
    <el-table v-loading="loading" :data="dataList">
        <el-table-column label="时间" prop="lawsuitDate" align="center"/>
      <el-table-column label="诉讼状态" prop="state" align="center">
        <template #default="{ row }">
          <span>{{ stateFor(row) }}</span>
        </template>
      </el-table-column>
        <el-table-column label="说明" prop="remarks" align="center" />
    </el-table>
</template>

<script setup>
    const props = defineProps({
        loading: {
            type: Boolean,
            default: false
        },
        dataList: {
            type: Array,
            default: []
        }
    })


function stateFor(row) {

      console.log(row.state)
      console.log(["诉讼中", "已判决", "执行中", "终本", "撤销"][row.state])
  return ["诉讼中", "已判决", "执行中", "终本", "撤销"][row.state];
}
</script>

<style scoped>
   
</style>