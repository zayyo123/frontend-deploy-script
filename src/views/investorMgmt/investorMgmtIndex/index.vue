<template>
  <div class="app-container">
    <div class="app-content">
      <div class="app-query">
        <el-form :model="queryParams" ref="queryRef" :inline="true">
          <el-form-item label="姓名" prop="createBy">
            <el-input v-model="queryParams.nickName" style="width: 240px" placeholder="请输入姓名" />

          </el-form-item>
          <el-form-item label="资产包" prop="classifyLabel">
            <el-select v-model="packageNameList" style="width: 240px" clearable filterable multiple collapse-tags max-collapse-tags
                       @change="changePackageName"
                       placeholder="请选择资产包">
              <el-option v-for="item in classifyList" :key="item.batchNum" :label="`${item.packageName}(${item.batchNum})`"
                         :value="item.batchNum" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">查询</el-button>
            <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
          </el-form-item>
        </el-form>
        <div class="mb20">
<!--          v-hasPermi="['lawyer:template:add']"-->
          <el-button type="primary" :disabled="single || loading" plain @click="addTemplate(selectedArr)">绑定资产包</el-button>
        </div>
      </div>
      <el-table v-loading="loading" :data="dataList" ref="multipleTableRef" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="序号"  align="center" prop="userId" show-overflow-tooltip />
        <el-table-column label="用户姓名"  align="center" prop="nickName" show-overflow-tooltip />
        <el-table-column label="工号"   align="center" prop="employeeId" show-overflow-tooltip />
        <el-table-column label="绑定资产包" width="450" align="center" prop="assetBatchNames" show-overflow-tooltip>
          <template #default="scope">
            <el-tooltip placement="top">
              <template #content>
                <p style="max-width: 300px">{{ scope.row.assetBatchNames }}</p>
              </template>
              <div>
                <span>
                  {{
                    scope.row.assetBatchNames?.length > 35
                        ? `${scope.row.assetBatchNames?.substring(0, 35)}...`
                        : scope.row.assetBatchNames
                  }}
                </span>
              </div>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="状态"  align="center" prop="status">
          <template #default="scope">
            <el-switch v-model="scope.row.status" :loading="loading" active-value="0" inactive-value="1"
                       @change="setStatus(scope.row)" active-color="#13ce66" />
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="180px">
          <template #default="scope">
            <el-button type="primary"  link @click="addTemplate([scope.row])">编辑</el-button>

          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-area">
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
                    v-model:limit="queryParams.pageSize" @pagination="getList" />
      </div>
    </div>
    <bindAnAssetPack ref="bindAnAssetPacRef" @parentgetList="getList"/>
  </div>
</template>

<script setup name="InvestorMgmtindex">
import {gitInvestorList, gitManageList} from "@/api/investorMgmt/investorMgmtindex";
import {changeUserStatus} from "@/api/system/user"

import bindAnAssetPack from './dialog/bindAnAssetPack.vue'

const { proxy } = getCurrentInstance();
const router = useRouter();
const loading = ref(false);

// 是否选择有数据
const single = ref(true);

//查询参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    nickName: undefined,
    assetBatchNames: undefined,

  },
});
const { queryParams } = toRefs(data);

// 选中的数据
const selectedArr = ref([])
const allQuery = ref(false); // 是否可以选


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
  gitInvestorList(JSON.parse(JSON.stringify(reqForm)))
      .then((res) => {
        dataList.value = res.rows;
        total.value = res.total;
        loading.value = false;
      })
      .catch(() => {
        loading.value = false;
      });
}
getList();

// 获取资产包
function getInvestorConfigList(){
  gitManageList().then((res)=>{
    classifyList.value = res.rows
  })
}
getInvestorConfigList()

//切换资产包
function changePackageName() {
  queryParams.value.assetBatchNums = packageNameList.value?.toString();
}

// 绑定资产包
function addTemplate(row) {
  proxy.$refs["bindAnAssetPacRef"].opendialog(row);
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
    templateIds: undefined,
    createBy: undefined,
    classifyIds: undefined,
  };
  packageNameList.value = []
  getList();
}

//停用
function setStatus(row) {
  // const req = { status: , userId: };
  const statusText = row.status == 1 ? "停用" : "启用";
  proxy.$modal
      .confirm(`是否确认${statusText}？此操作将${statusText}该用户吗，是否确认？`)
      .then(() => {
        changeUserStatus(row.userId,row.status).then((res) => {
          getList();
        });
      })
      .catch(() => {
        getList();
      });
}


//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
  single.value = selectedArr.value.length <= 0;
}
function checkSelectable() {
  if (allQuery.value) {
    return false;
  } else {
    return true;
  }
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
