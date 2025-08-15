<template>
  <div>
    <el-dialog v-model="visible" :title="title" width="80%" center>
      <el-table :data="tableData" style="width: 100%">
        <el-table-column v-for="item in tableColumn" :key="item.prop" :label="item.label" :prop="item.prop" align="center">
          <template #default>
          <span v-if="item.prop === 'teamType'">{{
            item.teamType == 0 ? "自营" : "委外"
          }}</span>
        </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="visible = false" type="primary"
          >确定并关闭</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>
<script setup>

const visible = ref(false);
const tableData = ref([]);
const title = ref("111");
const tableColumn = ref([]);

function open() {
  visible.value = true;
  const data = JSON.parse(sessionStorage.getItem('selectedData'));
  const tableColumns = JSON.parse(sessionStorage.getItem('tableColumn'));
  const _title = JSON.parse(sessionStorage.getItem('title'));
  
  if(data){
    tableData.value = data;
  }
  if(tableColumns){
    tableColumn.value = tableColumns;
    title.value = _title

  }
}

defineExpose({
  open,
});
</script>
<style scoped></style>

