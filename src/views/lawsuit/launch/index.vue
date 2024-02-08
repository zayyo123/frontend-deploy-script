<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="82px">
      <el-form-item label="案件ID" prop="caseId">
        <el-input v-model="queryParams.caseId" placeholder="案件ID"
          onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="姓名" prop="clientName">
        <el-input v-model="queryParams.clientName" placeholder="姓名" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="转让方" prop="borrow">
        <el-select v-model="queryParams.name" placeholder="转让方" clearable filterable :reserve-keyword="false"
          style="width: 240px" @focus="OwnerList">
          <el-option v-for="item in transferorList" :key="item.info" :label="item.label" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="证件号码" prop="clientIdcard">
        <el-input v-model="queryParams.clientIdcard" placeholder="请输入证件号码" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <el-row class="mb10">
      <el-col :span="2.5" class="mr10">
        <el-button v-hasPermi="['lawsuit:launch:add']" type="primary" plain :disabled="single"
          @click="addLaunch()">发起诉讼</el-button>
      </el-col>
    </el-row>

    <el-table v-loading="loading" ref="multipleTableRef" @select="handleSelect" @select-all="handleSelectAll"
      :data="dataList">
      <el-table-column type="selection" width="50" align="center" />
      <el-table-column label="案件ID" align="center" key="caseId" prop="caseId" :width="80" :show-overflow-tooltip="true">
        <template #default="scope">
          <router-link class="text-primary" :to="`/assets/zccasemanage-details/caseDetails/${scope.row.caseId}`">{{
            scope.row.caseId }}</router-link>
        </template>
      </el-table-column>
      <el-table-column label="批次号" align="center" key="batchNum" prop="batchNum" />
      <el-table-column label="转让方" align="center" key="name" prop="name" />
      <el-table-column label="姓名" prop="clientName" key="clientName" align="center" />
      <el-table-column label="证件类型" align="center" key="clientIdType" prop="clientIdType" />
      <el-table-column label="证件号码" prop="clientIdcard" key="clientIdcard" align="center" />
      <el-table-column label="机构名称" align="center" key="cname" prop="cname" />
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />
    <!-- 添加诉讼进度 -->
    <addLaunchDialog @getList="getList" @resetCaseIds="resetCaseIds" ref="addLaunchDialogRef" />
  </div>
</template>
<script setup name="Launch">
import {
  getOwners,
} from "@/api/assets/casemanage.js";
import addLaunchDialog from "./dialog/addLaunch.vue";
import { selectCaseByAllowLawsuit } from "@/api/lawsuit/launch";
//全局属性
const { proxy } = getCurrentInstance();
const router = useRouter();
//选择框
const selectedArr = ref();
const caseIds = ref([]);
const single = ref(true);
const multiple = ref(true);
const accountList = ref([]);
const transferorList = ref([]);
//表格属性
const loading = ref(false);
const total = ref(0);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
    clientName: undefined,
    name: undefined,
    clientIdcard: undefined,
  },
});
const { queryParams } = toRefs(data);
//表格数据
const dataList = ref([]);

//查询参数
function getList() {
  loading.value = true;
  selectCaseByAllowLawsuit(queryParams.value)
    .then((res) => {
      loading.value = false;
      total.value = res.total;
      dataList.value = res.rows;
    })
    .catch(() => {
      loading.value = false;
    });
}
provide("getList", Function, true);
getList();

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 多选框选中数据 */
function handleSelect(selection, row) {
  selectedArr.value = selection;
  proxy.handleSelected(selection, row, caseIds, single, multiple, "caseId");
}

function handleSelectAll(selection) {
  selectedArr.value = selection;
  proxy.handleSelectedAll(selection, dataList, caseIds, single, multiple, "caseId");
}
// 监听表格数组的变化
watch(
  () => dataList.value,
  () => {
    nextTick(() => {
      dataList.value.forEach((item) => {
        if (caseIds.value.includes(item.caseId)) {
          proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
        }
      });
    });
  }
);
//添加诉讼
function addLaunch() {
  let id = caseIds.value;
  proxy.$refs["addLaunchDialogRef"].opendialog(id);
}

//清空caseIds
function resetCaseIds() {
  single.value = true;
  caseIds.value = [];
}

//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
    clientName: undefined,
    name: undefined,
    clientIdcard: undefined,
  };
  getList();
}

//获取转让方
function OwnerList() {
  getOwners().then((res) => {
    transferorList.value = res.data;
  });
}
OwnerList()


//
</script>
<style lang="scss" scoped></style>
