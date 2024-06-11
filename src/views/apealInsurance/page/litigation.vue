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
      <el-form-item label="结案方式" prop="judgmentState">
        <el-select v-model="queryParams.judgmentState" style="width: 240px">
          <el-option label="执行完毕" :value="1"></el-option>
          <el-option label="不予受理" :value="0"></el-option>
          <el-option label="驳回申请" :value="2"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="判决时间" prop="openTime">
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
      <el-form-item label="判决法院" prop="court">
        <el-select v-model="queryParams.court" style="width: 240px">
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
    <div class="operation-area">
      <el-button :loading="loading" type="primary" @click="handleDownload"
        >导出数据</el-button
      >
    </div>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="审理判决" name="2"></el-tab-pane>
      <el-tab-pane label="撤案" name="0"></el-tab-pane>
      <el-tab-pane label="停诉" name="1"></el-tab-pane>
      <el-tab-pane label="结案" name="3"></el-tab-pane>
      <el-tab-pane label="全部" name="all"></el-tab-pane>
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
      <el-table-column label="身份证号码" align="center" key="clientIdcard" prop="clientIdcard"  width="168" >
        <template #default="scope">
          <div> {{ scope.row.clientIdcard }} </div>
        </template>
      </el-table-column>
      <el-table-column label="被告" align="center" prop="clientName" />
      <el-table-column label="户籍地" align="center" prop="clientCensusRegister" />
      <el-table-column label="执行状态" align="center" prop="actionState">
        <template #default="{ $index }"> {{$index % 2 === 0 ? '执行中' : '已执行'}} </template></el-table-column
      >
      <el-table-column label="标的额" align="center" prop="clientMoney" />
      <el-table-column label="案件涉及" align="center" prop="caseInvolves" >
        <template #default> 借贷纠纷 </template></el-table-column
      >
      <el-table-column label="被执行人下落不明" align="center" prop="whereabouts" >
        <template #default> 否 </template>
      </el-table-column>
      <el-table-column label="执行法院" align="center" prop="court" >
        <template #default> 湖南第一人民法院 </template></el-table-column
      >
      <el-table-column label="结案案由" align="center" prop="result" >
        <template #default="{ $index }"> {{$index % 2 === 0 ? '' : '执行到位'}} </template></el-table-column
      >
      <el-table-column label="结案方式" align="center" prop="resultType" >
        <template #default="{ $index }"> {{$index % 2 === 0 ? '' : '执行完毕'}} </template></el-table-column
      >
      <el-table-column label="有无结案文书" align="center" prop="isResultBook" >
        <template #default> 有 </template>
      </el-table-column>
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
const dataList = ref([]);
const total = ref(0);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const activeTab = ref("0");
const selectedArr = ref([]); //列表选中集合
const ids = ref([]);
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
    judgmentState: undefined,
    court: undefined,
    amount1: undefined,
    amount2: undefined,
    packageNameList: undefined,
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
.text-count{
    line-height: 33px;
    font-size: 14px;
    color: #333;
}
</style>
