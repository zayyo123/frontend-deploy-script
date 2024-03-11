<template>
  <div class="app-container">
    <el-form
      class="form-content h-50"
      :class="{ 'h-auto': showSearch }"
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="120px"
    >
      <el-form-item label="批次号：" prop="batchNum">
        <el-input
          v-model="queryParams.batchNum"
          placeholder="请输入批次号"
          clearable
          style="width: 240px"
          @keyup.enter="antiShake(handleQuery)"
        />
      </el-form-item>
      <el-form-item label="委案批次号：" prop="entrustingCaseBatchNum">
        <el-input
          v-model="queryParams.entrustingCaseBatchNum"
          placeholder="请输入委案批次号"
          clearable
          style="width: 240px"
          @keyup.enter="antiShake(handleQuery)"
        />
      </el-form-item>
      <el-form-item label="产品：" prop="productName">
        <el-select
          v-model="queryParams.productName"
          placeholder="请选择产品"
          clearable
          filterable
          style="width: 240px"
        >
          <el-option
            v-for="item in productOption"
            :key="item.code"
            :value="item.info"
            :label="item.info"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="客户姓名：" prop="clientName">
        <el-input
          v-model="queryParams.clientName"
          placeholder="请输入客户姓名"
          clearable
          style="width: 240px"
          @keyup.enter="antiShake(handleQuery)"
        />
      </el-form-item>
      <el-form-item label="手机号码：" prop="clientPhone">
        <el-input
          v-model="queryParams.clientPhone"
          placeholder="请输入手机号码"
          clearable
          style="width: 240px"
          @keyup.enter="antiShake(handleQuery)"
        />
      </el-form-item>
      <el-form-item label="借据号：" prop="planNo">
        <el-input
          v-model="queryParams.planNo"
          placeholder="请输入借据号"
          clearable
          style="width: 240px"
          @keyup.enter="antiShake(handleQuery)"
        />
      </el-form-item>
      <el-form-item label="还款模式：" prop="repayMethod">
        <el-select
          v-model="queryParams.repayMethod"
          placeholder="请选择还款模式"
          clearable
          filterable
          style="width: 240px"
        >
          <el-option
            v-for="item in repayMethodOption"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="催收机构名称：" prop="cname">
        <el-select
          v-model="queryParams.cname"
          placeholder="请选择催收机构名称"
          clearable
          filterable
          style="width: 240px"
        >
          <el-option
            v-for="item in nameOfAgencyOption"
            :key="item.cname"
            :value="item.cname"
            :label="item.cname"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="委案日期：" prop="entrustingCaseDate">
        <el-date-picker
          style="width: 240px"
          v-model="queryParams.entrustingCaseDate"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="入账时间：" prop="entryTime">
        <el-date-picker
          style="width: 240px"
          v-model="queryParams.entryTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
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
      <el-button
        :loading="loading"
        type="primary"
        @click="handleDownload"
        v-if="checkPermi(['outsourcedStatement:index:download'])"
        >导出</el-button
      >
    </div>
    <div class="this-page-selected">
      <el-checkbox-group
        :loading="loading"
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
      <span class="ml20"
        >案件数量：<span class="text-danger">{{ amountCountObj.caseNum || 0 }}</span>
      </span>
      <span class="ml10"
        >委案金额：<span class="text-danger">{{ amountCountObj.clientMoney || 0 }}</span>
      </span>
      <span class="ml10"
        >实还金额：<span class="text-danger">{{ amountCountObj.totalAmt || 0 }}</span>
      </span>
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
      ></right-toolbar>
    </div>
    <div class="table-list">
      <el-table
        :loading="loading"
        ref="multipleTableRef"
        :data="dataList"
        :key="tableKey"
        @selection-change="handleSelectionChange"
      >
        <el-table-column
          type="selection"
          :selectable="checkSelectable"
          width="30px"
          align="right"
        />
        <el-table-column
          v-if="columns[0].visible"
          width="140px"
          align="center"
          label="产品"
          prop="productName"
          show-overflow-tooltip
        />
        <el-table-column
          v-if="columns[1].visible"
          width="170px"
          align="center"
          label="批次号"
          prop="batchNum"
        />
        <el-table-column
          v-if="columns[2].visible"
          width="170px"
          align="center"
          label="委案批次号"
          prop="entrustingCaseBatchNum"
        />
        <el-table-column
          v-if="columns[3].visible"
          width="100px"
          align="center"
          label="案件ID"
          prop="caseId"
        >
          <template #default="{ row }">
            <el-button
              type="text"
              @click="handleToDetail(row)"
              :disabled="!checkPermi(['outsourcedStatement:index:detail'])"
              >{{ row.caseId }}</el-button
            >
          </template>
        </el-table-column>
        <el-table-column
          v-if="columns[4].visible"
          width="150px"
          align="center"
          label="借据号"
          prop="planNo"
        />
        <el-table-column
          v-if="columns[5].visible"
          align="center"
          label="客户姓名"
          prop="clientName"
        />
        <el-table-column
          v-if="columns[6].visible"
          width="110px"
          align="center"
          label="手机号码"
          prop="clientPhone"
        />
        <el-table-column
          v-if="columns[7].visible"
          align="center"
          label="委案金额"
          prop="clientMoney"
        />
        <el-table-column
          v-if="columns[8].visible"
          align="center"
          label="实还总额"
          prop="totalAmt"
        />
        <el-table-column
          v-if="columns[9].visible"
          align="center"
          label="还款期数"
          prop="term"
        />
        <el-table-column
          v-if="columns[10].visible"
          align="center"
          label="还款模式"
          prop="repayMethod"
          :formatter="formatRepayMethod"
        />
        <el-table-column
          v-if="columns[11].visible"
          align="center"
          label="委案天数"
          prop="commissionedDays"
        />
        <el-table-column
          v-if="columns[12].visible"
          width="130px"
          align="center"
          label="入催时的逾期天数"
          prop="entryOverdueDays"
        />
        <el-table-column
          v-if="columns[13].visible"
          width="110px"
          align="center"
          label="催收机构名称"
          prop="cname"
        />
        <el-table-column
          v-if="columns[14].visible"
          width="160px"
          align="center"
          label="委案时间"
          prop="entrustingCaseDate"
        />
        <el-table-column
          v-if="columns[15].visible"
          width="160px"
          align="center"
          label="入账时间"
          prop="entryTime"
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
  </div>
</template>
<script setup name="outsourcedStatement">
import {
  selectOutsourcedList,
  productTypeOption,
  selectAmountCount,
  selectInstitutionOption,
} from "@/api/assets/outsourcedStatement.js";
import { checkPermi } from "@/utils/permission";
const { proxy } = getCurrentInstance();
const router = useRouter();
const showSearch = ref(false);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    allQuery: false,
    batchNum: undefined,
    entrustingCaseBatchNum: undefined,
    productName: undefined,
    clientName: undefined,
    clientPhone: undefined,
    planNo: undefined,
    repayMethod: undefined,
    cname: undefined,
    entrustingCaseDate: undefined,
    entryTime: undefined,
  },
});
const tableKey = ref(+new Date());
const loading = ref(false);
const dataList = ref([]);
const total = ref(0);
const ids = ref([]); // 选中列表的Id
const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);

// 统计金额对象
const amountCountObj = ref({
  clientMoney: undefined, //委案金额
  caseNum: undefined, //案件数量
  totalAmt: undefined, //实还金额
});

// 查询条件下拉
// 还款模式下拉
const repayMethodOption = ref([
  { label: "线上主动", value: 0 },
  { label: "线下还款", value: 1 },
  { label: "人工划扣", value: 2 },
  { label: "批扣还款", value: 3 },
]);
// 产品下拉
const productOption = ref([]);
// 催收机构下拉
const nameOfAgencyOption = ref([]);
const columns = ref([
  { key: 0, label: `产品`, visible: true },
  { key: 1, label: `批次号`, visible: true },
  { key: 2, label: `委案批次号`, visible: true },
  { key: 3, label: `案件ID`, visible: true },
  { key: 4, label: `借据号`, visible: true },
  { key: 5, label: `客户姓名`, visible: true },
  { key: 6, label: `手机号码`, visible: true },
  { key: 7, label: `委案金额`, visible: true },
  { key: 8, label: `实还总额`, visible: true },
  { key: 9, label: `还款期数`, visible: true },
  { key: 10, label: `还款模式`, visible: true },
  { key: 11, label: `委案天数`, visible: true },
  { key: 12, label: `入催时的逾期天数`, visible: true },
  { key: 13, label: `催收机构名称`, visible: true },
  { key: 14, label: `委案时间`, visible: true },
  { key: 15, label: `入账时间`, visible: true },
]);
const { queryParams } = toRefs(data);
const rangfiles = ["entrustingCaseDate", "entryTime"];

// 导出
function handleDownload() {
  const reqFrom = queryParams.value.allQuery
    ? JSON.parse(JSON.stringify(queryParams.value))
    : { ids: ids.value };
  delete reqFrom.pageNum;
  delete reqFrom.pageSize;
  proxy.downloadforjson(
    "caseManage/outsourced/exportOutsourced",
    reqFrom,
    `委外对账单列表_${+new Date()}.xlsx`
  );
}

// 跳转案件详情
function handleToDetail(row) {
  router.push({ path: `/assets/caseManage-details/caseDetails/${row.caseId}` });
}

// 获取数据
getList();
function getList() {
  loading.value = true;
  const reqFrom = proxy.addFieldsRange(queryParams.value, rangfiles);
  selectOutsourcedList(reqFrom)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
      tableKey.value = +new Date();
    })
    .finally(() => (loading.value = false));
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    allQuery: false,
    batchNum: undefined,
    entrustingCaseBatchNum: undefined,
    productName: undefined,
    clientName: undefined,
    clientPhone: undefined,
    planNo: undefined,
    repayMethod: undefined,
    cname: undefined,
    entrustingCaseDate: undefined,
    entryTime: undefined,
  };
  getList();
}

// 获取催收机构下拉
getInstitutionOption();
function getInstitutionOption() {
  selectInstitutionOption().then((res) => {
    nameOfAgencyOption.value = res.data;
  });
}

// 获取产品下拉
getProductTypeOption();
function getProductTypeOption() {
  productTypeOption().then((res) => {
    productOption.value = res.data;
  });
}
// 获取金额
getAmountCount();
function getAmountCount() {
  let reqFrom = undefined;
  if (queryParams.value.allQuery) {
    reqFrom = JSON.parse(JSON.stringify(queryParams.value));
    delete reqFrom.pageNum;
    delete reqFrom.pageSize;
  } else {
    reqFrom = { ids: String(ids.value) };
  }
  amountCountObj.value = {
    caseNum: undefined,
    clientMoney: undefined,
    totalAmt: undefined,
  };
  selectAmountCount(reqFrom).then((res) => {
    amountCountObj.value = res.data;
  });
}
// 选择表格数据
function handleSelectionChange(selection) {
  ids.value = selection.map((item) => item.id);
  checkStatus.value[0].indeterminate =
    selection.length > 0 && selection.length < dataList.value.length;
  checkedType.value = selection.length == 0 ? [] : checkedType.value;
  nextTick(() => {
    if (checkedType.value.length == 0) {
      getAmountCount();
    }
  });
}

//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value.length === 0) {
    //全不选
    proxy.$refs["multipleTableRef"].clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else {
    dataList.value.length > 0 &&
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
  getAmountCount();
}
// 监听列表数据变化
watch(
  () => dataList.value,
  () => {
    if (checkedType.value[0] == ["本页选中"]) {
      checkedType.value = [];
      ids.value = [];
      checkStatus.value.forEach((item) => {
        item.indeterminate = false;
      });
      getAmountCount();
    } else if (checkedType.value[0] == ["搜索结果全选"]) {
      queryParams.value.allQuery = false;
      nextTick(() => {
        dataList.value.length > 0 &&
          dataList.value.map((item, index) => {
            proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
          });
        queryParams.value.allQuery = true;
      });
    }
  }
);

//表格行能否选择
function checkSelectable(row, index) {
  return !queryParams.value.allQuery;
}

// 还款模式
function formatRepayMethod(row) {
  return repayMethodOption.value.find((item) => item.value == row.repayMethod)?.label;
}
</script>
<style lang="scss" scoped>
.operation-area {
  position: relative;
  height: 44px;
}

.this-page-selected {
  display: flex;
  font-size: 14px;
  align-items: center;
  margin-bottom: 20px;
}

.h-50 {
  height: 50px;
}

.form-content {
  overflow: hidden;
}

.h-auto {
  height: auto !important;
}

:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}
</style>
<style lang="scss">
.this-page-selected {
  position: relative;

  .top-right-btn {
    top: 0;
  }
}
</style>
