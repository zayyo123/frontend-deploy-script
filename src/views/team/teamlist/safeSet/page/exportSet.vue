<template>
  <div class="title mb20">
    <span>导出相关列表数据</span>
    <el-switch class="myswitch ml20" v-model="state.exportSettingStatus" active-color="#2ECC71" :active-value="1"
      :inactive-value="0" active-text="开" inactive-text="关" @change="change"></el-switch>
  </div>
  <el-row class="mt10" v-if="state.exportSettingStatus == 1">
    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" class="mt20">
      <el-table-column label="菜单" align="center" key="menu" prop="menu" :width="120" />
      <el-table-column label="类型" align="center" key="type" prop="type" :width="120" />
      <el-table-column label="状态" align="center" key="exportStatus">
        <template #default="scope">
          <el-switch class="myswitch" v-model="scope.row.exportStatus" :active-value="1" :inactive-value="0"
            active-color="#2ECC71" active-text="开" inactive-text="关" @change="stateChange(scope.row)"></el-switch>
        </template>
      </el-table-column>
    </el-table>
  </el-row>
</template>

<script setup>
import { changeSafeStatus, editMenuStatus } from "@/api/team/team";
const { proxy } = getCurrentInstance();
const state = inject("state");
const teamExport = inject("teamExport");
const getTeamSafe = inject("getTeamSafe", Function, true);
const route = useRoute();
const dataList = ref([
  { id: route.params.teamId, menu: "案件管理", type: "自定义数据", exportStatus: 0 }
]);
const loading = ref(false);

function change() {
  changeSafeStatus(state.value)
    .then(() => {
      if (state.exportSettingStatus == 1) {
        getList()
      }
    })
    .catch(() => {
      getTeamSafe();
    });
}

//获取导出信息
getList()
function getList() {
  loading.value = true;
  // getDownloadMenu().then((res) =>{
  dataList.value[0].exportStatus = teamExport.value?.exportStatus || 0;
  loading.value = false;
  // }).catch((err) =>{
  //     loading.value = false;
  // })
}

//状态修改
function stateChange(row) {
  loading.value = true;
  let req = {
    id: row.id,
    exportStatus: row.exportStatus
  }
  editMenuStatus(req)
    .then((res) => {
      proxy.$modal.msgSuccess("修改成功");
    })
    .finally(() => {
      loading.value = false;
      getTeamSafe().then(()=>{
        getList();
      })
    }).catch(() => {
      row.exportStatus = row.exportStatus == 1 ? 0 : 1
    });
}

onMounted(() => {
  if (state.exportSettingStatus == 1) {
    getList()
  }
})
</script>

<style scoped>
.title {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}
</style>
