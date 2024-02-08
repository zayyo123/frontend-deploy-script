<template>
  <div class="app-container">
    <el-form class="form-content h-50" :class="{ 'h-auto': showSearch }" :model="queryParams" ref="queryRef"
      :inline="true" label-width="102px">
      <el-form-item label="机构名称" prop="outsourcingTeamId">
        <el-select v-model="queryParams.outsourcingTeamId" placeholder="请选择机构名称" @visible-change="getTeamOptions"
          :loading="selectloading" multiple collapse-tags clearable style="width: 240px">
          <el-option-group v-for="group in teamOptions" :key="group.label" :label="group.label">
            <el-option v-for="item in group.children" :key="item.id" :label="item.label" :value="item.id" />
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="案件ID" prop="caseId">
        <el-input v-model="queryParams.caseId" placeholder="请输入案件ID" clearable
          onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')" style="width: 240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="姓名" prop="clientName">
        <el-input v-model="queryParams.clientName" placeholder="请输入姓名" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="委案批次号" prop="entrustingCaseBatchNum">
        <el-select v-model="queryParams.entrustingCaseBatchNum" placeholder="请输入或选择委案批次号" clearable filterable
          :reserve-keyword="false" :loading="selectloading" @visible-change="BatchList" style="width: 240px">
          <el-option v-for="item in batchOptions" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="产品类型" prop="productId">
        <el-select v-model="queryParams.productId" placeholder="请选择产品类型" @visible-change="getproductOptions"
          :loading="selectloading" clearable multiple collapse-tags style="width: 240px">
          <el-option-group v-for="group in productOptions" :key="group.label" :label="group.label">
            <el-option v-for="item in group.children" :key="item.id" :label="item.label" :value="item.id" />
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="申请人" prop="createBy">
        <el-input v-model="queryParams.createBy" placeholder="请输入申请人" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <el-row class="mb8 h32">
      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" :types="[1, 2, 3]" />
    </el-row>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabClick">
      <el-tab-pane label="全部" name="全部"></el-tab-pane>
      <el-tab-pane label="审核通过" name="0"></el-tab-pane>
      <el-tab-pane label="外访中" name="1"></el-tab-pane>
      <el-tab-pane label="外访完成" name="2"></el-tab-pane>
    </el-tabs>

    <el-table v-loading="loading" :data="dataList">
      <el-table-column label="案件ID" align="center" key="caseId" prop="caseId" v-if="columns[0].visible" />
      <el-table-column label="姓名" align="center" key="clientName" prop="clientName" v-if="columns[1].visible" />
      <el-table-column label="证件类型" align="center" key="clientIdType" prop="clientIdType" v-if="columns[12].visible" />
      <el-table-column label="证件号码" align="center" key="clientIdcard" prop="clientIdcard" v-if="columns[2].visible" />
      <el-table-column label="委案批次号" align="center" key="entrustingCaseBatchNum" prop="entrustingCaseBatchNum"
        v-if="columns[3].visible" />
      <el-table-column label="产品类型" align="center" key="productName" prop="productName" v-if="columns[4].visible" />
      <el-table-column label="机构名称" align="center" key="outsourcingTeamName" prop="outsourcingTeamName"
        v-if="columns[5].visible" />
      <el-table-column label="申请人" align="center" key="createBy" prop="createBy" v-if="columns[6].visible" />
      <el-table-column label="申请时间" align="center" key="createTime" prop="createTime" v-if="columns[7].visible" />
      <el-table-column label="审核状态" align="center" key="state" prop="state" v-if="columns[8].visible" />
      <el-table-column label="外访人员" align="center" key="odvName" prop="odvName" v-if="columns[9].visible" />
      <el-table-column label="外访地址" align="center" key="outsideAddress" prop="outsideAddress"
        v-if="columns[10].visible" />
      <el-table-column label="外访原因" align="center" key="reason" prop="reason" v-if="columns[11].visible" />
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />
  </div>
</template>

<script setup name="Foreignlog">
import { getTeamTree } from "@/api/team/team";
import { getEntrustingCaseBatchNums } from "@/api/assets/caseApprove/allocated";
import { assetOwnerTree } from "@/api/assets/assetside";
import { outsideList } from "@/api/risk/foreignlog";
const { proxy } = getCurrentInstance();

const showSearch = ref(false);
const loading = ref(false);
const total = ref(0);
const dataList = ref([]);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    outsourcingTeamId: undefined,
    caseId: undefined,
    clientName: undefined,
    entrustingCaseBatchNum: undefined,
    productId: undefined,
    createBy: undefined,
  },
});
const { queryParams } = toRefs(data);

const selectloading = ref(false);
const teamOptions = ref([]);
const batchOptions = ref([]);
const productOptions = ref([]);

const activeTab = ref("0");

const columns = ref([
  { key: 0, label: `案件ID`, visible: true },
  { key: 1, label: `姓名`, visible: true },
  { key: 2, label: `证件号码`, visible: true },
  { key: 3, label: `委案批次号`, visible: true },
  { key: 4, label: `产品类型`, visible: true },
  { key: 5, label: `机构名称`, visible: true },
  { key: 6, label: `申请人`, visible: true },
  { key: 7, label: `申请时间`, visible: true },
  { key: 8, label: `审核状态`, visible: true },
  { key: 9, label: `外访人员`, visible: true },
  { key: 10, label: `外访地址`, visible: true },
  { key: 11, label: `外访原因`, visible: true },
  { key: 12, label: `证件类型`, visible: true },
]);

//获取机构名称
function getTeamOptions(val) {
  if (!val) return;
  selectloading.value = true;
  getTeamTree()
    .then((res) => {
      teamOptions.value = res.data;
    })
    .finally(() => {
      selectloading.value = false;
    });
}

//获取批次号
function BatchList(val) {
  if (!val) return;
  selectloading.value = true;
  getEntrustingCaseBatchNums()
    .then((res) => {
      batchOptions.value = res.data;
    })
    .finally(() => {
      selectloading.value = false;
    });
}

//获取产品类型
function getproductOptions(val) {
  if (!val) return;
  selectloading.value = true;
  assetOwnerTree()
    .then((res) => {
      productOptions.value = res.data;
    })
    .finally(() => {
      selectloading.value = false;
    });
}

//获取列表
function getList() {
  loading.value = true;
  let query = JSON.parse(JSON.stringify(queryParams.value));
  for (const key in query) {
    if ((key == "outsourcingTeamId" || key == "productId") && query[key].length) {
      var arr = [];
      query[key].map((item) => {
        arr.push(item.split(":")[1]);
      });
      query[key] = String(arr);
    }
    if (Array.isArray(query[key]) && !query[key].length) {
      query[key] = undefined;
    }
  }
  query.monitorState = activeTab.value == "全部" ? undefined : activeTab.value;
  outsideList(query)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

//tab
function tabClick() {
  nextTick(() => {
    handleQuery();
  });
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
    outsourcingTeamId: undefined,
    caseId: undefined,
    clientName: undefined,
    entrustingCaseBatchNum: undefined,
    productId: undefined,
    createBy: undefined,
  };
  getList();
}
</script>

<style scoped>
.form-content {
  overflow: hidden;
}

.h-50 {
  height: 50px;
}

.h-auto {
  height: auto !important;
}
</style>
