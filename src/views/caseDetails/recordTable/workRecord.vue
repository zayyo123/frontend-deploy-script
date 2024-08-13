<template>
  <div>
    <el-table :data="dataList" :loading="loading">
      <el-table-column align="center" prop="" label="渠道来源" />
      <el-table-column align="center" prop="" label="来电类型" />
      <el-table-column align="center" prop="" label="来电号码" />
      <el-table-column align="center" prop="" label="来电时间" />
      <el-table-column align="center" prop="" label="问题内容" />
      <el-table-column label="操作">
        <template #default="{ row }">
          <div>
            <el-button type="text" :loading="loading" @click="handleOpenDetails(row)">详情</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>
</template>
<script setup>
const data = reactive({
  queryParmas: {
    pageNum: 1,
    pageSize: 10,
  }
})
const loading = ref(false)
const dataList = ref([])
const total = ref(0)
const { queryParmas } = toRefs(data)
getList()
function getList() {
  const reqForm = JSON.parse(JSON.stringify(queryParmas.value))
}
// 打开详情
function handleOpenDetails(row) { }
</script>