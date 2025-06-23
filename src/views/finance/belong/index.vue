<template>
  <div class="app-container">
    <el-form class="form-content h-auto" :model="queryParams" ref="queryRef" :inline="true" label-width="102px">
      <el-form-item label="姓名" prop="clientName">
        <el-input v-model="queryParams.clientName" placeholder="请输入姓名" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="案件ID" prop="caseId">
        <el-input v-model="queryParams.caseId" placeholder="请输入案件ID" clearable style="width: 240px"
          onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="转让方" prop="ownerName">
        <el-input v-model="queryParams.ownerName" placeholder="请输入转让方" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="批次号" prop="batchNum">
        <el-select v-model="queryParams.batchNum" placeholder="请输入或选择批次号" clearable filterable :reserve-keyword="false"
          :loading="selectloading" @focus="BatchList" style="width: 240px">
          <el-option v-for="item in batchOptions" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="机构名称" prop="outsourcingTeamId">
        <el-select v-model="queryParams.outsourcingTeamId" placeholder="请选择机构名称" :loading="selectloading" clearable
          filterable :reserve-keyword="false" style="width: 240px">
          <el-option-group v-for="group in teamOptions" :key="group.label" :label="group.label">
            <el-option v-for="item in group.children" :key="item.id" :label="item.label" :value="item.id" />
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="交易时间" style="width: 342px">
        <el-date-picker v-model="queryParams.repaymentTime" value-format="YYYY-MM-DD" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
    </el-form>
    <div class="text-center mb8">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
    <el-row class="mb8">
      <el-col :span="1.5">
        <el-button v-hasPermi="['finance:belong:export']" type="primary" plain @click="downTable"
          :disabled="single || loading">导出</el-button>
        <el-button v-hasPermi="['finance:belong:batchDelete']" v-if="activeTab == 0" type="danger" plain
          @click="removeList" :disabled="single || loading">批量删除</el-button>
      </el-col>
    </el-row>
    <el-row>
      <el-checkbox-group v-model="checkedType" @change="checkedTypeChange">
        <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
          :indeterminate="item.indeterminate" :disabled="dataList.length === 0" />
      </el-checkbox-group>
    </el-row>
    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="全部" name="全部" />
      <el-tab-pane label="未归属" name="0" />
      <el-tab-pane label="已归属" name="1" />
    </el-tabs>

    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @sort-change="sortChange"
      @selection-change="handleSelectionChange">
      <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" />
      <el-table-column label="导入时间" align="center" min-width="160" prop="createTime" />
      <el-table-column label="案件ID" align="center" min-width="120" prop="caseId">
        <template #default="{ row }">
          <el-button type="text" @click="toDetails(row)">{{ row.caseId }}</el-button>
        </template>
      </el-table-column>
      <el-table-column label="导入人员" align="center" min-width="120" prop="createBy" />
      <el-table-column label="项目" align="center" min-width="120" prop="" />
      <el-table-column label="产品" align="center" min-width="120" prop="" />
      <el-table-column label="委案批次" align="center" min-width="120" prop="entrustingCaseBatchNum" />
      <el-table-column label="归属团队" align="center" min-width="120" prop="" />
      <el-table-column label="债务人姓名" align="center" min-width="120" prop="" />
      <el-table-column label="身份证号" align="center" min-width="120" prop="" />
      <el-table-column label="合同编号/信用" align="center" min-width="120" prop="" />
      <el-table-column label="借据号" align="center" min-width="120" prop="contractNo" />
      <el-table-column label="还款金额" align="center" min-width="120" prop="repaymentMoney" />
      <el-table-column label="还款时间" align="center" min-width="120" prop="" />
      <el-table-column label="入账日期" align="center" min-width="120" prop="" />
      <el-table-column label="归属时间" align="center" min-width="120" prop="" />
      <el-table-column label="转账人姓名" align="center" min-width="120" prop="transferorName" />
      <el-table-column label="还款方式" align="center" min-width="120" prop="" />
      <el-table-column label="还款状态" align="center" min-width="120" prop="" />
      <el-table-column label="案件省份" align="center" min-width="120" prop="" />
      <el-table-column label="是否入账" align="center" min-width="120" prop="" />
      <el-table-column label="是否申请减免" align="center" min-width="120" prop="" />
      <el-table-column label="委案类型" align="center" min-width="120" prop="" />
      <el-table-column label="转账银行卡" align="center" min-width="120" prop="" />
      <el-table-column label="转账备注" align="center" min-width="120" prop="" />
      <el-table-column label="记账流水账号" align="center" min-width="120" prop="" />
      <el-table-column label="AMC对账时间" align="center" min-width="120" prop="" />
      <el-table-column label="锁定时间" align="center" min-width="120" prop="" />
      <el-table-column label="还款月份" align="center" min-width="120" prop="" />
      <el-table-column label="委外结算月份" align="center" min-width="120" prop="" />
      <el-table-column label="备注1" align="center" min-width="120" prop="remarks1" />
      <el-table-column label="备注2" align="center" min-width="120" prop="remarks2" />
      <el-table-column label="备注3" align="center" min-width="120" prop="remarks3" />
      <el-table-column label="交易时间" align="center" key="repaymentTime" prop="repaymentTime" width="100"
        sortable="repaymentTime" show-overflow-tooltip v-if="columns[0].visible" />
      <el-table-column label="贷方发生额/元(收入)" align="center" key="repaymentMoney" prop="repaymentMoney" width="180"
        sortable="repaymentMoney" v-if="columns[1].visible">
        <template #default="{ row }">
          {{ numFilter(row.repaymentMoney || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="转账人姓名" align="center" key="transferorName" prop="transferorName" width="100"
        show-overflow-tooltip v-if="columns[2].visible" />
      <el-table-column label="转账人账号" align="center" key="bankCardNumber" prop="bankCardNumber" width="110"
        v-if="columns[3].visible">
        <template #default="{ row }">
          {{ row.bankCardNumber || `--` }}
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" key="remark" prop="remark" width="150" show-overflow-tooltip
        v-if="columns[4].visible" />
      <el-table-column label="交易流水号" align="center" key="orderNo" prop="orderNo" width="180"
        v-if="columns[5].visible" />
      <el-table-column label="还款渠道" align="center" key="repaymentMode" prop="repaymentMode" v-if="columns[6].visible" />
      <el-table-column label="还款类型" align="center" key="repaymentType" prop="repaymentType" v-if="columns[7].visible" />
      <el-table-column label="案件ID" align="left" key="caseId" prop="caseId" width="120" v-if="columns[8].visible">
        <template #default="{ row }">
          <el-button type="text" @click="toDetails(row)">{{
            row.caseId
          }}</el-button>
        </template>
      </el-table-column>
      <el-table-column label="借据号" align="center" key="contractNo" prop="contractNo" width="120"
        v-if="columns[9].visible" />
      <el-table-column label="机构名称" align="center" key="outsourcingTeamName" prop="outsourcingTeamName"
        v-if="columns[10].visible" />
      <el-table-column label="姓名" align="center" key="clientName" prop="clientName" v-if="columns[11].visible"
        width="120" />
      <el-table-column label="委案批次号" align="center" key="entrustingCaseBatchNum" prop="entrustingCaseBatchNum"
        width="120" v-if="columns[12].visible" />
      <el-table-column label="导入时间" align="center" key="createTime" prop="createTime" width="160"
        v-if="columns[13].visible" />
      <el-table-column label="导入人员" align="center" key="createBy" prop="createBy" v-if="columns[14].visible" />
      <el-table-column label="转让方" align="center" key="ownerName" prop="ownerName" v-if="columns[15].visible" />

      <el-table-column label="操作" fixed="right" width="180px">
        <template #default="{ row }">
          <el-button v-if="!row.caseId && checkPermi(['finance:belong:edit'])" type="primary" link
            @click="editBelong(row)">编辑</el-button>
          <el-button type="primary" link v-if="checkPermi(['finance:belong:del'])"
            @click="removeBelong(row)">删除</el-button>
          <el-button v-if="row.caseId && checkPermi(['finance:belong:relieve'])" type="primary" link
            @click="disassociate(row)">解除关联</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog title="编辑" v-model="open" width="950px" append-to-body>
      <el-form :model="form" :inline="true" :rules="rules" ref="formRef" label-width="180px">
        <el-form-item label="还款金额" prop="repaymentMoney">
          <el-input v-model="form.repaymentMoney" v-inputMoney placeholder="请输入还款金额" style="width: 240px" />
        </el-form-item>
        <el-form-item label="交易时间" prop="repaymentTime">
          <el-date-picker v-model="form.repaymentTime" value-format="YYYY-MM-DD" type="date" placeholder="请选择交易时间"
            style="width: 240px" />
        </el-form-item>
        <el-form-item label="转账人账号" prop="bankCardNumber">
          <el-input v-model="form.bankCardNumber" placeholder="请输入转账人账号" clearable style="width: 240px" />
        </el-form-item>
        <el-form-item label="转账人姓名" prop="transferorName">
          <el-input v-model="form.transferorName" placeholder="请输入转账人姓名" clearable style="width: 240px" />
        </el-form-item>
        <el-form-item label="交易流水号" prop="orderNo">
          <el-input v-model="form.orderNo" placeholder="请输入交易流水号" clearable style="width: 240px" />
        </el-form-item>
        <div>
          <el-form-item label="备注" prop="remark" style="width: 850px">
            <el-input type="textarea" v-model="form.remark" placeholder="请输入" show-word-limit maxlength="255"
              :rows="3" />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="subloading" @click="submit">确定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Belong">
import { getTeamTree } from "@/api/team/team";
import { getBatchNums } from "@/api/assets/casemanage";
import {
  getbelongList,
  getBillDetails,
  editBill,
  deleteBill,
  batchDeleteBill,
  disassociateBill,
} from "@/api/finance/belong";
import { numFilter } from "@/utils/common";
import { checkPermi } from "@/utils/permission";

const { proxy } = getCurrentInstance();
const router = useRouter();
const showSearch = ref(false);
const loading = ref(false);
const dataList = ref([]);
const multipleTableRef = ref();
const total = ref(0);
const ids = ref([]);
const selectedArr = ref([]);
const single = ref(true);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  allQuery: false,
  repaymentTime: [],
});
const rangFields = ["repaymentTime"];

const teamOptions = ref([]);
const selectloading = ref(false);
const batchOptions = ref([]); //委案批次号
const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const activeTab = ref("0");

const open = ref(false);
const subloading = ref(false);
const data = reactive({
  form: {},
  rules: {},
});
const { form, rules } = toRefs(data);

// 列显隐信息
const columns = ref([
  { key: 0, label: "导入时间", visible: true },
  { key: 1, label: "案件ID", visible: true },
  { key: 2, label: "导入人员", visible: true },
  { key: 3, label: "项目", visible: true },
  { key: 4, label: "产品", visible: true },
  { key: 5, label: "委案批次", visible: true },
  { key: 6, label: "归属团队", visible: true },
  { key: 7, label: "债务人姓名", visible: true },
  { key: 8, label: "身份证号", visible: true },
  { key: 9, label: "合同编号/信用", visible: true },
  { key: 10, label: "借据号", visible: true },
  { key: 11, label: "还款金额", visible: true },
  { key: 12, label: "还款时间", visible: true },
  { key: 13, label: "入账日期", visible: true },
  { key: 14, label: "归属时间", visible: true },
  { key: 15, label: "转账人姓名", visible: true },
  { key: 16, label: "还款方式", visible: true },
  { key: 17, label: "还款状态", visible: true },
  { key: 18, label: "案件省份", visible: true },
  { key: 19, label: "是否入账", visible: true },
  { key: 20, label: "是否申请减免", visible: true },
  { key: 21, label: "委案类型", visible: true },
  { key: 22, label: "转账银行卡", visible: true },
  { key: 23, label: "转账备注", visible: true },
  { key: 24, label: "记账流水账号", visible: true },
  { key: 25, label: "AMC对账时间", visible: true },
  { key: 26, label: "锁定时间", visible: true },
  { key: 27, label: "还款月份", visible: true },
  { key: 28, label: "委外结算月份", visible: true },
  { key: 29, label: "备注1", visible: true },
  { key: 30, label: "备注2", visible: true },
  { key: 31, label: "备注3", visible: true },
]);

//获取列表
function getList() {
  queryParams.value.belong =
    activeTab.value == "全部" ? undefined : activeTab.value;
  let req = proxy.addFieldsRange(queryParams.value, rangFields);
  req.outsourcingTeamId =
    req.outsourcingTeamId && req.outsourcingTeamId.split(":")[1];
  req.productId = req.productId && req.productId.split(":")[1];
  loading.value = true;
  getbelongList(req).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  }).finally(() => loading.value = false);
}
getList();

//编辑
function editBelong(row) {
  reset();
  getBillDetails(row.id).then((res) => {
    form.value = res.data;
    open.value = true;
  });
}

//删除
function removeBelong(row) {
  const content = `删除后将无法恢复，且已关联的回款账单将变成未审核状态，是否确认删除账单ID为${row.id}的数据项?`
  proxy.$modal.confirm(content).then(() => {
    loading.value = true;
    return deleteBill(row.id);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch((err) => loading.value = false);
}

// 跳转详情
function toDetails(row) {
  const path = `/assets/caseManage-details/caseDetails/${row.caseId}`;
  router.push({ path });
}
//解除关联
function disassociate(row) {
  const content = `解除关联后该笔回款将变成未审核状态，是否确认解除关联账单ID为${row.id}的数据项?`
  proxy.$modal.confirm(content).then(() => {
    loading.value = true;
    return disassociateBill(row.id);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("操作成功！");
  }).catch((err) => loading.value = false);
}

//批量删除数据
function removeList() {
  let query = JSON.parse(JSON.stringify(queryParams.value));
  query.pageNum = undefined;
  query.pageSize = undefined;
  if (checkedType.value.length === 0 || checkedType.value[0] == "本页选中") {
    query.ids = ids.value;
  }
  if (query.outsourcingTeamId) {
    query.outsourcingTeamIdStr = query.outsourcingTeamId?.split(":")[1];
  }
  if (query.repaymentTime && query.repaymentTime?.length > 0) {
    query.repaymentTimeStr1 = query.repaymentTime[0];
    query.repaymentTimeStr2 = query.repaymentTime[1];
  }
  query.outsourcingTeamId = undefined;
  const content = "删除后将无法恢复，是否继续？";
  proxy.$modal.confirm(content).then(() => {
    loading.value = true;
    return batchDeleteBill(proxy.addFieldsRange(query, rangFields));
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("操作成功！");
  }).catch((err) => loading.value = false);
}

//获取机构
function getTeamOptions() {
  selectloading.value = true;
  getTeamTree().then((res) => {
    teamOptions.value = res.data;
  }).finally(() => selectloading.value = false);
}
getTeamOptions();

//获取批次号
function BatchList() {
  getBatchNums().then((res) => {
    batchOptions.value = res.data;
  })
}

//导出
function downTable() {
  let query = JSON.parse(JSON.stringify(queryParams.value));
  query.pageNum = undefined;
  query.pageSize = undefined;
  if (checkedType.value.length === 0 || checkedType.value[0] == "本页选中") {
    query.ids = ids.value;
  }
  if (query.outsourcingTeamId) {
    query.outsourcingTeamIdStr = query.outsourcingTeamId?.split(":")[1];
  }
  if (query.repaymentTime && query.repaymentTime?.length > 0) {
    query.repaymentTimeStr1 = query.repaymentTime[0];
    query.repaymentTimeStr2 = query.repaymentTime[1];
  }
  query.outsourcingTeamId = undefined;
  const reqApth = "caseManage/financial/bill/existingBill"
  const reqForm = proxy.addFieldsRange(query, rangFields)
  proxy.downloadforjson(reqApth, reqForm, `belong_list.xlsx`);
}

//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value.length === 0) {
    //全不选
    multipleTableRef.value.clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else {
    dataList.value.length > 0 &&
      dataList.value.map((item) => {
        multipleTableRef.value.toggleRowSelection(item, true);
      });
  }
  if (checkedType.value[0] == "搜索结果全选") {
    checkStatus.value[0].indeterminate = false;
    queryParams.value.allQuery = true;
  } else {
    queryParams.value.allQuery = false;
  }
}
// 排序
function sortChange({ prop, order }) {
  const orderByObj = { repaymentTime: 1, repaymentMoney: 2 };
  let orderBy = orderByObj[prop];
  queryParams.value.sortOrder = order == "ascending" ? 1 : 2;
  queryParams.value.orderBy = orderBy;
  getList();
}

//搜索
function handleQuery() {
  selectedArr.value = [];
  ids.value = [];
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    allQuery: checkedType.value[0] === "搜索结果全选" ? true : false,
  };
  selectedArr.value = [];
  ids.value = [];
  getList();
}

//tabs
function tabChange() {
  selectedArr.value = [];
  ids.value = [];
  nextTick(() => {
    handleQuery();
  });
}

//表格行能否选择
function checkSelectable() {
  return !queryParams.value.allQuery;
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
  if (newval.length > 0) {
    //处理禁用表格复选框时无法选中的情况
    if (queryParams.value.allQuery) {
      queryParams.value.allQuery = false;
      nextTick(() => {
        selectTable()
          .then((res) => { })
          .finally(() => {
            queryParams.value.allQuery = true;
          });
      });
    } else {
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

watch(selectedArr, (newval) => {
  nextTick(() => {
    let select = newval;
    let pageIds = select.map((item) => item.id).filter((item) => item);
    //添加选择的数据
    let caseTableIds = dataList.value.map((item) => item.id);
    ids.value = ids.value.filter((item) => !caseTableIds.includes(item));
    ids.value = [...new Set([...ids.value, ...pageIds])];
    single.value = !(ids.value?.length > 0);
  });
});

//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
  if (checkedType.value[0] != "搜索结果全选") {
    if (selectedArr.value.length == dataList.value?.length) {
      checkedType.value[0] = "本页选中";
    } else {
      checkedType.value = [];
    }
  }
}

//重置表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {};
}

//取消
function cancel() {
  reset();
  open.value = false;
}

//提交
function submit() {
  subloading.value = true;
  editBill(form.value).then(() => {
    proxy.$modal.msgSuccess("保存成功！");
    getList();
    cancel();
  }).finally(() => subloading.value = false);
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

:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}
</style>
