<template>
  <div class="online-filing">
    <el-form
      class="form-content mt20"
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="130px"
    >
      <el-form-item label="资产包名称" prop="packageNameList">
        <el-select
          v-model="packageNameList"
          placeholder="请输入或选择资产包名称"
          clearable
          filterable
          :reserve-keyword="false"
          multiple
          collapse-tags
          collapse-tags-tooltip
          @change="changePackageName"
          style="width: 240px"
        >
          <el-option v-for="item in backList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId"
          onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          placeholder="请输入案件ID"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="原告" prop="plaintiff">
        <el-input
          v-model="queryParams.plaintiff"
          placeholder="请输入姓名"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="被告" prop="defendant">
        <el-input
          v-model="queryParams.defendant"
          placeholder="请输入姓名"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="是否失信被执行人" prop="autoReduction">
        <el-select v-model="queryParams.autoReduction" style="width: 240px">
          <el-option label="是" :value="1"></el-option>
          <el-option label="否" :value="0"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="是否被限制高消费" prop="whetherToLimit">
        <el-select v-model="queryParams.whetherToLimit" style="width: 240px">
          <el-option label="是" :value="1"></el-option>
          <el-option label="否" :value="0"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="标的额">
        <el-row style="width: 240px">
          <el-col :span="11">
            <el-input v-model="queryParams.amount1" clearable />
          </el-col>
          <el-col :span="2" class="text-center">
            <span>-</span>
          </el-col>
          <el-col :span="11">
            <el-input v-model="queryParams.amount2" clearable />
          </el-col>
        </el-row>
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button
        :loading="loading"
        type="primary"
        icon="Search"
        @click="antiShake(handleQuery)"
        >搜索</el-button
      >
      <el-button :loading="loading" icon="Refresh" @click="antiShake(resetQuery)"
        >重置</el-button
      >
    </div>
    <div class="operation-area mb10">
      <el-button :loading="loading" type="primary" @click="handleDownload" plain
        >户籍地法院检索</el-button
      >
    </div>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="未提交立案" name="2"></el-tab-pane>
      <el-tab-pane label="审核中" name="0"></el-tab-pane>
      <el-tab-pane label="立案不通过" name="1"></el-tab-pane>
      <el-tab-pane label="接受调解" name="3"></el-tab-pane>
      <el-tab-pane label="立案通过" name="4"></el-tab-pane>
    </el-tabs>

    <selectedAll
      :selectedArr="selectedArr"
      v-model:allQuery="queryParams.allQuery"
      :dataList="dataList"
    >
      <template #content>
        <div class="ml20 text-count">
          <span>客户数量：</span
          ><span class="text-danger mr10">{{ statistics.clientNum || 0 }}</span>
          <span>初始债权总额：</span>
          <span class="text-danger ml10 mr10">{{
            statistics.totalEntrustMoney || 0
          }}</span>
          <span>初始债权本金</span>
          <span class="text-danger ml10">{{ statistics.totalRemainingClaims || 0 }}</span>
        </div>
      </template>
    </selectedAll>

    <el-table
      v-loading="loading"
      :data="dataList"
      ref="multipleTableRef"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        :selectable="checkSelectable"
        width="30px"
        align="right"
      />
      <el-table-column label="案件ID" align="left" key="id" prop="id">
        <template #default="{ row }">
          <el-button type="text" @click="toDetails(row)">{{
            row.caseId + (+new Date() % 100)
          }}</el-button>
        </template>
      </el-table-column>
      <el-table-column label="资产包名称" align="center" prop="packageName" />
      <el-table-column
        label="是否失信被执行人"
        align="center"
        prop="ycIsDishonest"
        :width="150"
      >
        <template #default> {{ ["是", "否"][+new Date() % 2] }} </template>
      </el-table-column>
      <el-table-column
        label="是否被限制高消费"
        align="center"
        key="ycIsLimitConsumption"
        prop="ycIsLimitConsumption"
        show-overflow-tooltip
        :width="150"
      >
        <template #default> {{ ["是", "否"][+new Date() % 2] }} </template>
      </el-table-column>
      <el-table-column
        label="转让方"
        align="center"
        key="entrustingPartyName"
        prop="entrustingPartyName"
        show-overflow-tooltip
        :width="180"
      />
      <el-table-column label="户籍地" align="center" prop="clientCensusRegister" />
      <el-table-column label="户籍地法院" align="center" prop="court">
        <template #default="{ row }">
          {{ `${row.clientCensusRegister}人民法院` }}
        </template></el-table-column
      >
      <el-table-column label="被告" align="center" prop="clientName" />
      <el-table-column label="标的额" align="center" prop="clientMoney" />
      <el-table-column label="跟进人员" align="center" prop="createBy" />
      <el-table-column
        label="最近一次跟进时间"
        align="center"
        prop="createTime"
        :width="180"
      />
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
    <!-- 户籍地法院检索 -->
    <searchCensusRegister ref="searchCensusRegisterRef" />
  </div>
</template>

<script setup>
import { getPackName } from "@/api/assets/asset/asset";
import { caseManageList } from "@/api/assets/casemanage.js";

import searchCensusRegister from "../dialog/searchCensusRegister";
//全局参数
const { proxy } = getCurrentInstance();
const router = useRouter();
const route = useRoute();
//全局参数
const dataList = ref([]);
const total = ref(0);
const activeTab = ref("2");
const selectedArr = ref([]); //列表选中集合
const data = reactive({
  queryParams: {
    caseId: undefined,
    plaintiff: undefined,
    defendant: undefined,
    autoReduction: undefined,
    whetherToLimit: undefined,
    amount1: undefined,
    amount2: undefined,
    packageNameList: undefined,
    approveState: undefined,
    pageNum: 1,
    pageSize: 10,
    allQuery: false,
  },
});
const { queryParams } = toRefs(data);
//数据金额
const statistics = ref({
  clientNum: 1825,
  totalEntrustMoney: "155544.00",
  totalRemainingClaims: "19100.00",
});
const packageNameList = ref([]);
const backList = ref([]);
const loading = ref(false);

//切换资产包
function changePackageName() {
  queryParams.value.packageNameList = packageNameList.value?.toString();
}

//获取资产包
function getPackList() {
  getPackName().then((res) => {
    backList.value = res.data;
  });
}
getPackList();

//获取列表数据
function getList() {
  loading.value = true;
  queryParams.value.approveState =
    activeTab.value == "全部" ? undefined : activeTab.value;
  let req = JSON.parse(JSON.stringify(queryParams.value));
  caseManageList(req)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

//查询
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    caseId: undefined,
    plaintiff: undefined,
    defendant: undefined,
    autoReduction: undefined,
    whetherToLimit: undefined,
    amount1: undefined,
    amount2: undefined,
    packageNameList: undefined,
    approveState: undefined,
    allQuery: false,
    pageNum: 1,
    pageSize: 10,
  };
  getList();
}

//切换
function tabChange() {
  getList();
}

//打开弹窗
function handleDownload() {
  proxy.$refs["searchCensusRegisterRef"].openDialog();
}

//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
}

//表格行能否选择
function checkSelectable() {
  return !queryParams.value.allQuery;
}

watch(
  () => selectedArr.value,
  () => {
    if (!selectedArr.value.length) {
      statistics.value = { clientNum: 0, totalEntrustMoney: 0, totalRemainingClaims: 0 };
      return false;
    }
    statistics.value = {
      clientNum: total.value,
      totalEntrustMoney: +new Date() % 10000,
      totalRemainingClaims: +new Date() % 1000,
    };
  },
  { immediate: true, deep: true }
);
</script>

<style scoped>
.text-count {
  line-height: 33px;
  font-size: 14px;
  color: #333;
}
</style>
