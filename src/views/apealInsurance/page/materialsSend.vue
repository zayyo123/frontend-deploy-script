<template>
  <div class="online-filing">
    <el-form
      class="form-content mt20"
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="82px"
    >
      <el-form-item label="被告" prop="defendant">
        <el-input
          v-model="queryParams.defendant"
          placeholder="请输入姓名"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId"
          style="width: 240px"
          placeholder="请输入案件ID"
        />
      </el-form-item>
      <el-form-item label="寄送单号" prop="sendNo">
        <el-input
          v-model="queryParams.sendNo"
          placeholder="请输入姓名"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="寄送状态" prop="sendState">
        <el-select v-model="queryParams.sendState" style="width: 240px">
          <el-option label="运输中" :value="1"></el-option>
        </el-select>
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
    <div class="operation-area">
      <el-button :loading="loading" type="primary" @click="handleDownload"
        >导出数据</el-button
      >
    </div>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="待寄送" name="2"></el-tab-pane>
      <el-tab-pane label="运输中" name="0"></el-tab-pane>
      <el-tab-pane label="已送达" name="1"></el-tab-pane>
      <el-tab-pane label="已拒收" name="3"></el-tab-pane>
      <el-tab-pane label="全部" name="all"></el-tab-pane>
    </el-tabs>

    <div class="mb8">
      <selectedAll
        :selectedArr="selectedArr"
        v-model:allQuery="queryParams.allQuery"
        :dataList="dataList"
      >
        <template #content>
          <div class="ml20 text-count">
            <span>客户数量：</span
            ><span class="text-danger mr10">{{ statistics.clientNum || 0 }}</span>
            <span>标的额：</span>
            <span class="text-danger ml10 mr10">{{
              statistics.totalEntrustMoney || 0
            }}</span>
          </div>
        </template>
      </selectedAll>
    </div>
    <el-table
      v-loading="loading"
      :data="dataList"
      class="multiple-table"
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
      <el-table-column label="被告" align="center" prop="clientName">
        <template #default>
          <div>
            {{
              ["黎诺懿", "郭美玲", "黄建新", "齐峰", "张伟欣", "杨子骅", "李丽丽"][
                +new Date() % 7
              ]
            }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="标的额" align="center" prop="clientMoney" />
      <el-table-column
        label="身份证号码"
        align="center"
        key="clientIdcard"
        prop="clientIdcard"
        width="168"
      >
        <template #default="{ row }">
          <div>{{ row.clientIdcard.slice(0, 14) + `${+new Date() % 4}` }}</div>
        </template>
      </el-table-column>
      <el-table-column label="户籍地" align="center" prop="clientCensusRegister" />
      <el-table-column label="寄送状态" align="center" prop="sendStatus">
        <template #default="{ $index }">
          {{ $index % 2 === 0 ? "运输中" : "已签收" }}
        </template></el-table-column
      >
      <el-table-column label="材料寄送数量" align="center" prop="sendCount">
        <template #default> 5 </template>
      </el-table-column>
      <el-table-column label="寄送法院" align="center" prop="court">
        <template #default="{ row }">
          {{ `${row.clientCensusRegister}人民法院` }}
        </template></el-table-column
      >
      <el-table-column label="寄送单号" align="center" prop="sendNo">
        <template #default="{ row }">
          SF00192{{ `${row.caseId}` }}
        </template></el-table-column
      >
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
  </div>
</template>

<script setup>
import { caseManageList } from "@/api/assets/casemanage.js";
import { getPackName } from "@/api/assets/asset/asset";
//全局参数
const { proxy } = getCurrentInstance();
const router = useRouter();
const route = useRoute();
//全局参数
const dataList = ref([]);
const total = ref(0);
const activeTab = ref("all");
const selectedArr = ref([]); //列表选中集合
const data = reactive({
  queryParams: {
    caseId: undefined,
    defendant: undefined,
    sendNo: undefined,
    snedState: undefined,
    approveState: undefined,
    pageNum: 1,
    pageSize: 10,
    allQuery: false,
  },
});
const { queryParams } = toRefs(data);
//数据金额
const statistics = ref({
  clientNum: 0,
  totalEntrustMoney: 0,
  totalRemainingClaims: 0,
});
const backList = ref([]);
const loading = ref(false);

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
    defendant: undefined,
    sendNo: undefined,
    snedState: undefined,
    approveState: undefined,
    pageNum: 1,
    pageSize: 10,
  };
  getList();
}

//切换
function tabChange() {
  getList();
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
