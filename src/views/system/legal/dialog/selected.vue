<template>
  <div>
    <el-dialog v-model="visible" :title="title" width="80%" center>
      <el-table :data="tableData" style="width: 100%">
        <el-table-column v-for="item in tableColumn" :key="item.prop" :label="item.label" :prop="item.prop" align="center">
          <template #default="scope">
            <span v-if="item.prop === 'teamType'">{{
              item.teamType == 0 ? "自营" : "委外"
            }}</span>
            <span v-else-if="item.prop === 'roles[0].roleName'">
              {{ getRowRoles(scope.row.roles) }}
            </span>
            <span v-else-if="item.prop === 'dept.deptName'">
              {{ scope.row.dept ? scope.row.dept.deptName : '--' }}
            </span>
            <span v-else>{{ scope.row[item.prop] }}</span>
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

//列表角色获取
function getRowRoles(roles) {
  let str = "";
  
  if (!roles || roles.length === 0) {
    return "--";
  } else {
    // 检查roles是否是数组
    if (Array.isArray(roles)) {
      roles.map((item, index) => {
        if (index == 0) {
          str += item.roleName;
        } else {
          str += ` / ${item.roleName}`;
        }
      });
    } else if (typeof roles === 'object') {
      // 如果是对象，直接取roleName
      str = roles.roleName || '--';
    } else {
      // 如果是字符串或其他类型
      str = roles || '--';
    }
  }
  return str;
}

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

