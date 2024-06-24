<template>
  <div class="online-filing">
    <el-form
      class="form-content mt20"
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="82px"
    >
      <el-form-item label="姓名" prop="clientName">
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
          onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          placeholder="请输入案件ID"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="付款方式" prop="payFor">
        <el-select style="width: 240px" v-model="queryParams.payFor">
          <el-option label="银联支付" :value="0"></el-option>
          <el-option label="微信支付" :value="1"></el-option>
          <el-option label="支付宝支付" :value="2"></el-option>
          <el-option label="对公转账" :value="3"></el-option>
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
        <span>数量：</span
        ><span class="text-danger">{{ statistics.clientNum || 0 }}</span>
        <span class="mr10 ml10">{{ textList[route.name] }}：</span>
        <span class="text-danger mr10">{{ statistics.totalEntrustMoney || 0 }}</span>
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
      <el-table-column label="案件ID" align="left" key="id" prop="id" :width="80">
        <template #default="{ row }">
          <el-button type="text" @click="toDetails(row)">{{ row.caseId }}</el-button>
        </template>
      </el-table-column>
      <el-table-column label="姓名" align="center" prop="clientName" />
      <el-table-column label="登记时间" align="center" prop="createTime" />
      <el-table-column label="收费类型" align="center" prop="chargeType">
        <template #default> {{ textList[route.name] }} </template>
      </el-table-column>
      <el-table-column label="收费金额" align="center" prop="clientMoney" />
      <el-table-column label="收费日期" align="center" prop="createTime" />
      <el-table-column label="付款方式" align="center" prop="payFor">
        <template #default> 银联支付 </template>
      </el-table-column>
      <el-table-column label="入账单位" align="center" prop="createTime" />
      <el-table-column label="备注" align="center" prop="remark">
        <template #default> {{ textList[route.name] }} </template>
      </el-table-column>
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
const selectedArr = ref([]); //列表选中集合
const ids = ref([]);
const data = reactive({
  queryParams: {
    caseId: undefined,
    clientName: undefined,
    payFor: undefined,
    pageNum: 1,
    pageSize: 10,
  },
});
const { queryParams } = toRefs(data);
//费用字段
const textList = ref({
  LawMoney: "诉讼费",
  OpenMoney: "开庭费",
  SaveMoney: "保全费",
  CourtMoney: "回款金额",
});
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
    clientName: undefined,
    payFor: undefined,
    pageNum: 1,
    pageSize: 10,
  };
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
