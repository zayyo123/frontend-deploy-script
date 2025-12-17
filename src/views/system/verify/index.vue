<template>
  <div class="app-container">
    <el-form :model="queryParams" :inline="true" ref="queryRef">
      <el-form-item prop="approveName">
        <el-input v-show="false" />
        <el-input v-model="queryParams.approveName" clearable @keyup.enter="handleQuery" placeholder="审批名称"
          style="width: 240px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="dataList" v-loading="loading">
      <el-table-column label="序号" width="50px" align="center">
        <template #default="{ $index }">
          {{ $index + 1 }}
        </template>
      </el-table-column>
      <el-table-column label="审批名称" prop="approveName" align="center" />
      <el-table-column label="更新时间" prop="updateTime" align="center" />
      <el-table-column label="创建人" prop="updateBy" align="center" />
      <el-table-column label="操作" align="center">
        <template #default="{ row }">
          <el-button type="primary" link v-hasPermi="['system:verify:edit']" @click="edit(row)">修改</el-button>
          <el-button 
            type="primary" 
            link 
            v-if="isShowModifyRecord(row.approveName)"
            v-hasPermi="['system:verify:record']" 
            @click="showModifyRecord(row)"
          >
            修改记录
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 设置审批流程 -->
    <SetVerify ref="SetVerifyRef" />
    
    <!-- 修改记录弹窗 -->
    <ModifyRecord ref="ModifyRecordRef" />
  </div>
</template>

<script setup name="Verify">
import SetVerify from './dialog/setVerify';
import ModifyRecord from './dialog/modifyRecord';
import { listapprove } from "@/api/system/verify";
const { proxy } = getCurrentInstance();

const loading = ref(false);
const total = ref(0);
const dataList = ref([]);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    approveName: undefined,
  },

});
const { queryParams, } = toRefs(data);

//获取列表
function getList() {
  loading.value = true;
  listapprove(queryParams.value).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  }).finally(() => loading.value = false);
}
getList();

//修改
function edit(row) {
  proxy.$refs['SetVerifyRef'].openDialog(row)
}

//查看修改记录
function showModifyRecord(row) {
  proxy.$refs['ModifyRecordRef'].openDialog(row)
}

//判断是否显示修改记录按钮
function isShowModifyRecord(approveName) {
  const allowedApproveNames = [
    '回款审批',
    '减免审批', 
    '留案审批',
    '停催审批',
    '退案审批',
    '委案审批',
    '资料申请审批',
    '外访审批',
    '文书用印(资产端)审批'
  ];
  return allowedApproveNames.includes(approveName);
}

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryForm");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
  };
  getList();
}

</script>

<style lang="scss" scoped>
</style>