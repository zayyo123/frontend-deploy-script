<template>
  <div class="app-container">
    <el-form :model="queryParams" inline ref="queryRef" label-width="auto">
      <el-form-item label="姓名" prop="createBy">
        <el-input v-model="queryParams.nickName" style="width: 240px" placeholder="请输入姓名" />
      </el-form-item>
      <el-form-item label="资产包" prop="classifyLabel">
        <el-select 
          v-model="packageNameList" 
          style="width: 240px" 
          clearable 
          filterable 
          multiple 
          collapse-tags
          collapse-tags-tooltip
          max-collapse-tags="1"
          @change="changePackageName" 
          placeholder="请选择资产包">
          <el-option 
            v-for="item in classifyList" 
            :key="item.batchNum" 
            :label="`${item.packageName}(${item.batchNum})`"
            :value="item.batchNum" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">查询</el-button>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>
    <div class="mb20">
      <!-- <el-button v-if="checkPermi(['investorMgmt:investorMgmtIndex:add'])" type="primary" :loading="loading"
        :disabled="selectedArr.length == 0" plain @click="addTemplate(selectedArr)">绑定资产包</el-button> -->
      <el-button @click="handleAdd()" v-if="checkPermi(['investorMgmt:investorMgmtIndex:addStaff'])" type="primary"
        :loading="loading">新增</el-button>
    </div>
    <el-table v-loading="loading" :data="dataList" ref="multipleTableRef" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="序号" align="center" prop="userId" show-overflow-tooltip />
      <el-table-column label="用户姓名" align="center" prop="nickName" show-overflow-tooltip />
      <el-table-column label="工号" align="center" prop="employeeId" show-overflow-tooltip />
      <el-table-column label="绑定资产包" width="450" align="center" prop="assetBatchNames" show-overflow-tooltip />
      <el-table-column label="状态" align="center" prop="status">
        <template #default="{ row }">
          <el-switch v-model="row.status" :loading="loading" active-value="0" inactive-value="1"
            @change="setStatus(row)" active-color="#13ce66" />
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="180px">
        <template #default="{ row }">
          <el-button type="primary" :loading="loading" v-if="checkPermi(['investorMgmt:investorMgmtIndex:edit'])" link
            @click="addTemplate([row])">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
    <bindAnAssetPack ref="bindAnAssetPacRef" @parentgetList="getList" />
    <UserInfo ref="UserInfoRef" :getList="getList" />
    <addInvestorDrawer ref="addInvestorDrawerRef" @refresh="getList" />
  </div>
</template>

<script setup name="investorMgmtIndex">
import { checkPermi } from "@/utils/permission";
import { selectAllInfo, gitManageList } from "@/api/investorMgmt/investorMgmtindex";
import { changeUserStatus } from "@/api/system/user"

import bindAnAssetPack from './dialog/bindAnAssetPack.vue'
import UserInfo from "@/views/system/user/dialog/userInfo.vue";
import addInvestorDrawer from './drawer/addInvestorDrawer.vue';

const { proxy } = getCurrentInstance();
const router = useRouter();
const loading = ref(false);

//查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

// 选中的数据
const selectedArr = ref([])

//资产包
const classifyList = ref([]);
const packageNameList = ref([])

//列表参数
const dataList = ref([]);
const total = ref(0);

//获取列表
function getList() {
  loading.value = true;
  const reqForm = JSON.parse(JSON.stringify(queryParams.value))
  selectAllInfo(reqForm).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  }).finally(() => loading.value = false);
}
getList();

// 获取资产包
function getInvestorConfigList() {
  gitManageList().then((res) => {
    classifyList.value = res.rows
  })
}
getInvestorConfigList()

//切换资产包
function changePackageName() {
  queryParams.value.assetBatchNames = packageNameList.value?.toString();
}

// 绑定资产包(编辑投资人)
function addTemplate(row) {
  proxy.$refs["addInvestorDrawerRef"].openDrawer(row);
}

//查询操作
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置操作
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
  };
  packageNameList.value = []
  getList();
}
// 新增员工
function handleAddStaff() {
  const data = { title: '添加用户', roles: [{ roleId: 9 }], isInvestor: true }
  proxy.$refs['UserInfoRef'].openDialog(data)
}

// 新增投资人（打开抽屉）
function handleAdd() {
  proxy.$refs.addInvestorDrawerRef.openDrawer([]);
}

//停用
function setStatus(row) {
  const statusText = row.status == 1 ? "停用" : "启用";
  const content = `是否确认${statusText}？此操作将${statusText}该用户吗，是否确认？`
  proxy.$modal.confirm(content).then(() => {
    changeUserStatus(row.userId, row.status).then((res) => {
      getList();
    });
  }).catch(() => {
    getList();
  });
}


//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
}

</script>
<style lang="scss" scoped>
.el-cascader {
  :deep(.el-cascader__tags) {
    left: -3px;
  }
}
</style>
<style scoped>
.minus-left {
  margin-left: -40px;
}

.select-button {
  float: right;
}

.avatar_img {
  width: 45px;
  height: 45px;
}
</style>
