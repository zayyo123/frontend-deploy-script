<template>
  <div class="app-container">
    <el-form class="form-content h-50" :class="{ 'h-auto': showSearch }" :model="queryParams" ref="queryRef"
      :inline="true" label-width="120px">
      <el-form-item label="案件ID" prop="caseId">
        <el-input v-model="queryParams.caseId" placeholder="请输入案件ID，多个用英文逗号分隔" clearable
          style="width: 240px" @blur="handleCaseIdInput" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="姓名" prop="clientName">
        <el-input v-model="queryParams.clientName" placeholder="请输入姓名" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="手机号码" prop="clientPhoneNum">
        <el-input v-model="queryParams.clientPhoneNum" placeholder="请输入手机号码" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="证件号码" prop="clientIdNum">
        <el-input v-model="queryParams.clientIdNum" placeholder="请输入证件号码" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="合同号" prop="ycContractNo">
        <el-input v-model="queryParams.ycContractNo" placeholder="请输入合同号" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="案件状态" prop="caseStateStr">
        <el-select v-model="queryParams.caseStateStr" placeholder="请输入或选择案件状态" clearable filterable
          :reserve-keyword="false" style="width: 240px">
          <el-option label="未分配" value="未分配" />
          <el-option label="已分配" value="已分配" />
          <el-option label="退案" value="退案" />
          <el-option label="留案" value="留案" />
          <el-option label="停催" value="停催" />
        </el-select>
      </el-form-item>
      <el-form-item label="批次号" prop="batchNum">
        <el-select v-model="queryParams.batchNum" placeholder="请输入或选择批次号" clearable multiple filterable
          :reserve-keyword="false" collapse-tags @visible-change="BatchList" style="width: 240px">
          <el-option v-for="item in batchs" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="资产包名称" prop="packageNameList">
        <el-select v-model="packageNameList" placeholder="请输入或选择资产包名称" clearable filterable :reserve-keyword="false"
          multiple collapse-tags collapse-tags-tooltip @change="changePackageName" style="width: 240px">
          <el-option v-for="item in backList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="转让方" prop="entrustingPartyId">
        <el-select v-model="queryParams.entrustingPartyId" placeholder="请输入或选择转让方" clearable filterable
          :reserve-keyword="false" @focus="OwnerList" style="width: 240px">
          <el-option v-for="item in entrusts" :key="item.code" :label="item.info" :value="item.code" />
        </el-select>
      </el-form-item>
      <el-form-item label="标签" prop="labelAsset">
        <el-select v-model="queryParams.labelAsset" placeholder="请输入或选择标签" clearable filterable :reserve-keyword="false"
          @visible-change="LabelList" style="width: 240px">
          <el-option v-for="item in tags" :key="item.code" :label="item.info" :value="item.code">
            <caseLabel :code="item.code" style="display: inline-flex" />
            {{ item.info }}
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="地区" prop="area">
        <el-input v-model="queryParams.area" placeholder="请输入地区" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="机构名称:" prop="name">
        <el-select v-model="queryParams.name" placeholder="请选择机构名称" @focus="getTeamOptions" clearable filterable
          :reserve-keyword="false" style="width: 240px">
          <el-option-group v-for="group in teamOptions" :key="group.label" :label="group.label">
            <el-option v-for="item in group.children" :key="item.id" :label="item.label" :value="item.id" />
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="实际逾期天数">
        <div class="range-area" style="width: 240px">
          <el-input v-model="queryParams.clientOverdueDays1" clearable />
          <span>-</span>
          <el-input v-model="queryParams.clientOverdueDays2" clearable />
        </div>
      </el-form-item>
      <el-form-item label="委案日期">
        <el-date-picker v-model="queryParams.entrustingCaseDate" style="width: 240px" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" />
      </el-form-item>
      <el-form-item label="结清日期">
        <el-date-picker v-model="queryParams.clearDate" style="width: 240px" value-format="YYYY-MM-DD" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" />
      </el-form-item>
      <el-form-item label="借据号">
        <el-input v-model="queryParams.contractNo" clearable style="width: 240px" placeholder="请输入借据号" />
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button v-loading="loading" type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button v-loading="loading" icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
    <div>
      <el-button v-loading="loading" :disabled="!selectedArr.length" type="primary"
        @click="handleLaunchWork()">批量发起工单</el-button>
    </div>
    <div class="operation-revealing-area">
      <SelectedAll v-model:allQuery="queryParams.allQuery" v-model:selectedArr="selectedArr" :dataList="dataList" />
      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" :types="[1, 2, 3]" />
    </div>
    <el-table v-loading="loading" ref="multipleTableRef" class="mt10" :data="dataList" @sort-change="sortChange"
      @selection-change="handleSelectionChange">
      <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" />
      <el-table-column label="案件ID" align="center" key="caseId" prop="caseId" v-if="columns[0].visible"
        :width="getWidth('caseId', dataList)">
        <template #default="{ row }">
          <div class="df-center">
            <span class="primary-btn" @click="toDetails(row)">{{ row.caseId }}</span>
            <caseLabel class="ml5" v-if="row.labelAsset" :code="row.labelAsset" />
          </div>
        </template>
      </el-table-column>
      <el-table-column label="借据号" align="center" key="contractNo" prop="contractNo" width="160"
        v-if="columns[1].visible" />
      <el-table-column label="分配状态" align="center" key="allocatedStateStr" prop="allocatedStateStr" width="100px"
        v-if="columns[2].visible" />
      <el-table-column label="结清状态" align="center" key="settlementStatus" prop="settlementStatus"
        :formatter="settlementStatusFor" v-if="columns[3].visible" />
      <el-table-column label="是否分配到处置人员" align="center" key="caseStateStr" prop="caseStateStr" width="160"
        v-if="columns[4].visible" />
      <el-table-column label="转让方" align="center" key="entrustingPartyName" prop="entrustingPartyName" width="140"
        v-if="columns[5].visible" show-overflow-tooltip="" />
      <el-table-column label="产品类型" align="center" key="productName" prop="productName" v-if="columns[6].visible"
        width="140" show-overflow-tooltip />
      <el-table-column label="批次号" align="center" key="batchNum" prop="batchNum" width="180px"
        v-if="columns[7].visible" />
      <el-table-column label="资产包名称" align="center" key="packageName" prop="packageName" width="180px"
        v-if="columns[8].visible" />
      <el-table-column label="委案批次号" align="center" key="entrustingCaseBatchNum" prop="entrustingCaseBatchNum"
        v-if="columns[9].visible" width="160px" />
      <el-table-column label="机构名称" align="center" key="outsourcingTeamName" prop="outsourcingTeamName"
        v-if="columns[10].visible" :width="150" show-overflow-tooltip />
      <el-table-column label="员工工号" align="center" key="employeeId" prop="employeeId" width="120"
        v-if="columns[11].visible" />
      <el-table-column label="姓名" align="center" key="clientName" prop="clientName" width="120"
        v-if="columns[12].visible" />
      <el-table-column label="证件类型" align="center" key="clientIdType" prop="clientIdType" v-if="columns[13].visible" />
      <el-table-column label="证件号码【户籍地】" align="center" key="clientIdcard" prop="clientIdcard"
        v-if="columns[14].visible" width="180">
        <template #default="{ row }">
          <div> {{ row.clientIdcard }}</div>
          <div class="text-ellipsis"> {{ `【${row.clientCensusRegister || "--"}】` }}</div>
        </template>
      </el-table-column>
      <el-table-column label="手机号码" align="center" key="clientPhone" prop="clientPhone" width="120"
        v-if="columns[15].visible" />
      <el-table-column label="债权总金额" align="center" key="clientMoney" prop="clientMoney" sortable="clientMoney"
        width="140" v-if="columns[16].visible">
        <template #header>
          <span>债权总金额</span>
          <el-tooltip effect="light" placement="bottom-start">
            <div class="table-title-question">
              <svg-icon class="hint-item" icon-class="question" />
            </div>
            <template #content>
              <div class="info-tip"> 注：最初导入系统的债权总额，包含本金、利息及其他应付款项的总和</div>
            </template>
          </el-tooltip>
        </template>
        <template #default="{ row }">
          {{ numFilter(row.clientMoney || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="债权本金" align="center" key="clientResidualPrincipal" prop="clientResidualPrincipal"
        sortable="clientResidualPrincipal" width="180px" v-if="columns[17].visible">
        <template #header>
          <span>债权本金</span>
          <el-tooltip effect="light" placement="bottom-start">
            <div class="table-title-question">
              <svg-icon class="hint-item" icon-class="question" />
            </div>
            <template #content>
              <div class="info-tip"> 注：最初导入系统的案件本金</div>
            </template>
          </el-tooltip>
        </template>
        <template #default="{ row }">
          {{ numFilter(row.clientResidualPrincipal || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="实际逾期天数" align="center" key="clientOverdueDays" prop="clientOverdueDays"
        sortable="clientOverdueDays" width="140px" v-if="columns[18].visible" />
      <el-table-column label="剩余应还债权金额" align="center" key="remainingDue" prop="remainingDue" sortable="remainingDue"
        width="190px" v-if="columns[19].visible">
        <template #header>
          <span>剩余应还债权金额</span>
          <el-tooltip effect="light" placement="bottom-start">
            <div class="table-title-question">
              <svg-icon class="hint-item" icon-class="question" />
            </div>
            <template #content>
              <div class="info-tip"> 注：尚未收回的贷款本金和利息以及其他应付款项的总和</div>
            </template>
          </el-tooltip>
        </template>
        <template #default="{ row }">
          {{ numFilter(row.remainingDue || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="剩余债权本金" align="center" key="syYhPrincipal" sortable="syYhPrincipal" width="180px"
        prop="syYhPrincipal" v-if="columns[20].visible">
        <template #header>
          <span>剩余债权本金</span>
          <el-tooltip effect="light" placement="bottom-start">
            <div class="table-title-question">
              <svg-icon class="hint-item" icon-class="question" />
            </div>
            <template #content>
              <div class="info-tip"> 注：尚未收回的贷款本金余额</div>
            </template>
          </el-tooltip>
        </template>
        <template #default="{ row }">
          {{ numFilter(row.syYhPrincipal || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="账期" align="center" key="accountPeriod" prop="accountPeriod" v-if="columns[21].visible" />
      <el-table-column label="跟进状态" align="center" key="followUpState" prop="followUpState"
        v-if="columns[22].visible" />
      <el-table-column label="结清时间" align="center" key="clearDate" prop="clearDate" :width="180"
        v-if="columns[23].visible" />
      <el-table-column label="委案天数" align="center" key="commissionedDays" :width="100" prop="commissionedDays"
        sortable="commissionedDays" v-if="columns[24].visible" />
      <el-table-column label="委案日期" align="center" key="entrustingCaseDate" prop="entrustingCaseDate"
        v-if="columns[25].visible" width="100" />
      <el-table-column label="退案日期" align="center" key="returnCaseDate" prop="returnCaseDate" v-if="columns[26].visible"
        width="100" />
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link v-if="checkPermi(['openCase:manage:startworkorder'])"
            @click="handleLaunchWork(row)">发起工单
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 发起工单 -->
    <workorder ref="workorderRef" @getList="getList" />
  </div>
</template>

<script setup name="OpenCaseWork">
import caseLabel from "@/components/CaseLabel/index.vue";
import workorder from "./dialogIndex/workorder.vue";
import {
  caseManageList,
  getAllocatedState,
  getBatchNums,
  getOwners,
  getLabels,
} from "@/api/assets/casemanage.js";
import { getTeamTree } from "@/api/team/team";
import { getPackName } from "@/api/assets/asset/asset";
import { checkPermi } from "@/utils/permission";
import { numFilter } from "@/utils/common";

const router = useRouter();
const { proxy } = getCurrentInstance();
const loading = ref(false);
const total = ref(0);
const queryParams = ref({
  pageNum: 1,
  pageSize: 50,
  allQuery: false, // 是否搜索结果全选
});
const rangfiles = [
  "clientOverdueStart",
  "entrustingCaseDate",
  "returnCaseDate",
  "allocatedTime",
  "clearDate"
];

const allocation = ref([]);
const batchs = ref([]);
const entrusts = ref([]);
const teamOptions = ref([]);
const tags = ref([]);
const backList = ref([]);
const packageNameList = ref([]);

const showSearch = ref(false);

const dataList = ref([]);
const multipleTableRef = ref();
const caseIds = ref([]); //列表选中id集合
const selectedArr = ref([]); //列表选中集合

const settleState = ref("0");
const activeTab = ref("全部");

// 列显隐信息
const columns = ref([
  { key: 0, label: "案件ID", visible: true },
  { key: 1, label: "借据号", visible: true },
  { key: 2, label: "分配状态", visible: true },
  { key: 3, label: "结清状态", visible: true },
  { key: 4, label: "是否分配到处置人员", visible: true },
  { key: 5, label: "转让方", visible: true },
  { key: 6, label: "产品类型", visible: true },
  { key: 7, label: "批次号", visible: true },
  { key: 8, label: "资产包名称", visible: true },
  { key: 9, label: "委案批次号", visible: true },
  { key: 10, label: "机构名称", visible: true },
  { key: 11, label: "员工工号", visible: true },
  { key: 12, label: "姓名", visible: true },
  { key: 13, label: "证件类型", visible: true },
  { key: 14, label: "证件号码【户籍地】", visible: true },
  { key: 15, label: "手机号码", visible: true },
  { key: 16, label: "债权总金额", visible: true },
  { key: 17, label: "债权本金", visible: true },
  { key: 18, label: "实际逾期天数", visible: true },
  { key: 19, label: "剩余应还债权金额", visible: true },
  { key: 20, label: "剩余债权本金", visible: true },
  { key: 21, label: "账期", visible: true },
  { key: 22, label: "跟进状态", visible: true },
  { key: 23, label: "结清时间", visible: true },
  { key: 24, label: "委案天数", visible: true },
  { key: 25, label: "委案日期", visible: true },
  { key: 26, label: "退案日期", visible: true },
]);
const orderByObj = ref({
  clientMoney: '1',
  clientResidualPrincipal: '2',
  remainingDue: '4',
  syYhPrincipal: '5',
  clientOverdueDays: '3',
  commissionedDays: '6'
})

// 处理案件ID输入，自动转换中文逗号为英文逗号
function handleCaseIdInput() {
  if (queryParams.value.caseId) {
    // 将中文逗号转换为英文逗号
    queryParams.value.caseId = queryParams.value.caseId.replace(/，/g, ',');
    // 去除多余的空格
    queryParams.value.caseId = queryParams.value.caseId.replace(/\s*,\s*/g, ',').trim();
  }
}

//获取列表数据
function getList() {
  if (queryParams.value.name) {
    queryParams.value.outsourcingTeamId = queryParams.value.name.split(":")[1];
  }
  queryParams.value.allocatedStateStr =
    activeTab.value == "全部" ? undefined : activeTab.value;
  queryParams.value.settleState =
    settleState.value == "全部" ? undefined : settleState.value;
  loading.value = true;
  let form = proxy.addFieldsRange(queryParams.value, rangfiles);
  if (Array.isArray(form.batchNum)) {
    form.batchNum = String(form.batchNum);
  }

  // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
  if (form.caseId) {
    form.caseIdsArr = form.caseId.split(',').filter(id => id.trim()).join(',');
    delete form.caseId;
  }

  caseManageList(form).then((res) => {
    dataList.value = res.rows;
    total.value = res.total;
  }).finally(() => loading.value = false);
}

provide("getList", Function, true);
getList();

//获取分配状态
function AllocatedStateStr(val) {
  getAllocatedState().then((res) => {
    allocation.value = res.data;
    allocation.value.push({
      code: "全部",
      info: "全部"
    })
  });
}

AllocatedStateStr();

// 跳转详情
function toDetails(row) {
  const path = `/assets/caseManage-details/caseDetails/${row.caseId}`
  router.push({ path })
}

//获取资产包
function getPackList() {
  getPackName().then(res => {
    backList.value = res.data
  })
}

getPackList();

//切换资产包
function changePackageName() {
  queryParams.value.packageNameList = packageNameList.value?.toString()
}

//获取批次号
function BatchList(val) {
  if (val) {
    getBatchNums().then((res) => {
      batchs.value = res.data;
    });
  }
}

//获取转让方
function OwnerList() {
  getOwners().then((res) => {
    entrusts.value = res.data;
  });
}

//获取机构名称
function getTeamOptions(val) {
  if (!val) return;
  getTeamTree().then((res) => {
    teamOptions.value = res.data;
  })
}

// 排序
function sortChange({ prop, order }) {
  let orderBy = orderByObj.value[prop];
  queryParams.value.sortOrder = order == "ascending" ? 1 : 2;
  queryParams.value.orderBy = orderBy;
  getList();
}

//标签
function LabelList(val) {
  if (!val) {
    return false;
  }
  getLabels().then((res) => {
    tags.value = res.data;
  });
}

//搜索
function handleQuery() {
  caseIds.value = [];
  selectedArr.value = [];
  queryParams.value.pageNum = 1;
  getList();
}


//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
  };
  caseIds.value = [];
  selectedArr.value = [];
  packageNameList.value = [];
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

//动态设置宽度
function getWidth(key, list) {
  //获取指定列
  let arr = list.map((item) => {
    return item[key];
  });
  let max_width = getMaxLength(arr);
  return max_width + 80 + "px";
}

//获取最长的内容
function getMaxLength(arr) {
  return arr.reduce((acc, item) => {
    if (item) {
      let calcLen = getTextWidth(item);
      if (acc < calcLen) {
        acc = calcLen;
      }
    }
    return acc;
  }, 0);
}

// 计算内容所占宽度
function getTextWidth(str) {
  let width = 0;
  let html = document.createElement("span");
  html.innerText = str;
  html.className = "getTextWidth";
  document.querySelector("body").appendChild(html);
  width = document.querySelector(".getTextWidth").offsetWidth;
  document.querySelector(".getTextWidth").remove();
  return width;
}

//结清状态
function settlementStatusFor(row) {
  return ['未结清', '已结清'][row.settlementStatus]
}

//发起工单
function handleLaunchWork(row) {
  const reqForm = proxy.addFieldsRange(queryParams.value, rangfiles)
  for (const key in reqForm) {
    if (Object.prototype.hasOwnProperty.call(reqForm, key) && Array.isArray(reqForm[key])) {
      if (reqForm[key].length) {
        reqForm[key] = String(reqForm[key]);
      } else {
        delete reqForm[key]
      }
    }
  }
  let data = { queryParams: reqForm }
  delete data.queryParams.pageNum
  delete data.queryParams.pageSize
  if (!queryParams.value.allQuery) {
    data = {
      allQuery: false,
      queryParams: { allQuery: false },
      workIds: selectedArr.value.map(v => String(v.caseId)), 
    }
  }
  if (row) {
    data = { 
      allQuery: false,
      workIds: [String(row.caseId)],
       queryParams: { allQuery: false } 
      }
  }
  proxy.$refs["workorderRef"].opendialog(data);
}

</script>

<style lang="scss" scoped>
.form-content {
  overflow: hidden;
}

.h-50 {
  height: 50px;
}

.h-auto {
  height: auto !important;
}

.text-flex {
  display: inline-flex;
  align-items: center;
  height: 32px;
  font-size: 14px;
  font-weight: 500;
}

.text-flex .text-danger {
  font-weight: 600;
  font-size: 16px;
  line-height: 20px;
}

:deep(.hint .el-tooltip__trigger) {
  display: inline-flex;
  align-items: center;
  margin-left: 10px;
}

.hint-item {
  font-size: 18px;
  // color: #5a5e66;
  cursor: pointer;
}

.info-tip {
  border: unset;
}

:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}

.table-title-question {
  display: inline-block;
  margin-left: 5px;
  color: var(--theme);
}
</style>
