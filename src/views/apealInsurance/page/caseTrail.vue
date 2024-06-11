<template>
  <div class="online-filing">
    <el-form
      class="form-content mt20"
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="82px"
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
      <el-form-item label="开庭律师" prop="lawyer">
        <el-input
          v-model="queryParams.lawyer"
          placeholder="请输入开庭律师"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="开庭时间" prop="openTime">
        <el-date-picker
          v-model="queryParams.openTime"
          value-format="YYYY-MM-DD"
          style="width: 240px"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="开庭法院" prop="whetherToLimit">
        <el-select v-model="queryParams.whetherToLimit" style="width: 240px">
          <el-option label="东莞第一法院" :value="1"></el-option>
          <el-option label="东莞第二法院" :value="0"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="标的额" style="width: 322px">
        <el-row>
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
        >导出数据</el-button
      >
    </div>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="已缴费" name="2"></el-tab-pane>
      <el-tab-pane label="已预约开庭" name="0"></el-tab-pane>
      <el-tab-pane label="开庭进行中" name="1"></el-tab-pane>
      <el-tab-pane label="开庭完成" name="3"></el-tab-pane>
    </el-tabs>

    <el-row class="mb8">
      <el-checkbox-group
        v-model="checkedType"
        @change="checkedTypeChange"
        :disabled="dataList.length === 0"
      >
        <el-checkbox
          v-for="item in checkStatus"
          :key="item.label"
          :label="item.label"
          :indeterminate="item.indeterminate"
        />
      </el-checkbox-group>
      <el-row class="ml20 text-count">
        <span>客户数量：</span
        ><span class="text-danger mr10">{{ statistics.clientNum || 0 }}</span>
        <span>初始债权总额：</span>
        <span class="text-danger ml10 mr10">{{ statistics.totalEntrustMoney || 0 }}</span>
        <span>初始债权本金</span>
        <span class="text-danger ml10">{{ statistics.totalRemainingClaims || 0 }}</span>
      </el-row>
    </el-row>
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
          <el-button type="text" @click="toDetails(row)">{{ row.caseId }}</el-button>
        </template>
      </el-table-column>
      <el-table-column
        label="是否失信被执行人"
        align="center"
        prop="ycIsDishonest"
        :width="150"
      >
        <template #default> 否 </template>
      </el-table-column>
      <el-table-column
        label="是否被限制高消费"
        align="center"
        key="ycIsLimitConsumption"
        prop="ycIsLimitConsumption"
        show-overflow-tooltip
        :width="150"
      >
        <template #default> 否 </template>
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
      <el-table-column label="承办律师" align="center" prop="lawyer"
        ><template #default> 小飞 </template>
      </el-table-column>
      <el-table-column label="开庭次数" align="center" prop="openCount">
        <template #default> 5 </template>
      </el-table-column>
      <el-table-column label="开庭时间" align="center" prop="createTime" :width="180" />
      <el-table-column label="缴费金额" align="center" prop="clientMoney" />
      <el-table-column label="开庭法院" align="center" prop="court">
        <template #default> 湖南第一人民法院 </template></el-table-column
      >
      <el-table-column label="开庭方式" align="center" prop="openType" >
        <template #default> 线上 </template></el-table-column
      >
      <el-table-column label="服务内容" align="center" prop="serverContent" >
        <template #default> 开庭 </template></el-table-column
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
const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const activeTab = ref("2");
const selectedArr = ref([]); //列表选中集合
const ids = ref([]);
const dataList = ref([]);
const total = ref(0);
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
  //   loading.value = true;
  queryParams.value.approveState =
    activeTab.value == "全部" ? undefined : activeTab.value;
  let req = JSON.parse(JSON.stringify(queryParams.value));
  caseManageList(req).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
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

//全选类型
function checkedTypeChange(val) {
  checkedType.value?.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value?.length === 0) {
    //全不选
    proxy.$refs["multipleTableRef"].clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else {
    dataList.value?.length > 0 &&
      dataList.value.map((item) => {
        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
      });
  }
  if (checkedType.value[0] == "搜索结果全选") {
    checkStatus.value[0].indeterminate = false;
    queryParams.value.allQuery = true;
  } else {
    queryParams.value.allQuery = false;
  }
}

//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
  if (checkedType.value[0] != "搜索结果全选") {
    if (selectedArr.value?.length == dataList.value?.length) {
      checkedType.value[0] = "本页选中";
    } else {
      checkedType.value = [];
    }
  }
}

//表格行能否选择
function checkSelectable() {
  console.log(queryParams.value.allQuery);
  if (queryParams.value.allQuery) {
    return false;
  } else {
    return true;
  }
}

//表格选中
function selectTable() {
  return new Promise((reslove, reject) => {
    try {
      dataList.value.map((item, index) => {
        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
      });
      reslove(true);
    } catch (error) {
      reject(error);
    }
  });
}

watch(dataList, (newval, preval) => {
  if (newval?.length > 0) {
    //处理禁用表格复选框时无法选中的情况
    if (queryParams.value.allQuery) {
      queryParams.value.allQuery = false;
      nextTick(() => {
        selectTable()
          .then((res) => {})
          .finally(() => {
            queryParams.value.allQuery = true;
          });
      });
    } else {
      // proxy.$refs["multipleTableRef"].toggleAllSelection();
      nextTick(() => {
        dataList.value?.forEach((item, index) => {
          if (ids.value?.includes(item.id)) {
            proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
          }
        });
      });
    }
  }
});

watch([selectedArr, checkedType], (newval) => {
  nextTick(() => {
    let type = newval[1][0];
    let select = newval[0];
    let pageIds = select.map((item) => item.id).filter((item) => item);
    //添加选择的数据
    let caseTableIds = dataList.value.map((item) => item.id);
    ids.value = ids.value.filter((item) => !caseTableIds.includes(item));
    ids.value = [...new Set([...ids.value, ...pageIds])];
    single.value = !(ids.value?.length > 0);
    if (type === "本页选中" || ids.value?.length > 0) {
      statistics.value.caseNum = ids.value?.length;
    } else if (type === "搜索结果全选") {
      statistics.value.caseNum = total.value;
    } else {
      statistics.value = {
        caseNum: 0,
      };
    }
  });
});
</script>

<style scoped>
.text-count {
  line-height: 33px;
  font-size: 14px;
  color: #333;
}
</style>
