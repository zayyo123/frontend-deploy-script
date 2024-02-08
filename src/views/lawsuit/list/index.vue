<template>
  <div class="app-container">
    <el-form :model="queryParams" class="form-content" ref="queryRef" :inline="true" label-width="82px">
      <el-form-item label="案件ID" prop="caseId">
        <el-input v-model="queryParams.caseId" onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')" placeholder="案件ID" clearable style="width: 280px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item class="mar0" label="诉讼状态" prop="state">
        <el-select v-model="queryParams.state" placeholder="请选择诉讼状态" clearable filterable :reserve-keyword="false"
          style="width: 280px">
          <el-option v-for="item in launchList" :key="item.info" :label="item.label" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="转让方" prop="state">
        <el-select v-model="queryParams.transferor" placeholder="请选择转让方" clearable filterable :reserve-keyword="false"
          style="width: 280px" @focus="OwnerList">
          <el-option v-for="item in transferorList" :key="item.info" :label="item.label" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="姓名" prop="clientName">
        <el-input v-model="queryParams.clientName" placeholder="请输入姓名" clearable style="width: 280px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="批次号" prop="batchNum">
        <el-input v-model="queryParams.batchNum" placeholder="批次号" clearable style="width: 280px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="证件号码" prop="idCard">
        <el-input v-model="queryParams.idCard" placeholder="请输入证件号码" clearable style="width: 280px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="发起时间" style="width: 360px">
        <el-date-picker v-model="queryParams.startTime" value-format="YYYY-MM-DD HH:mm:ss" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <div class="mb10" style="text-align: right">
      <el-button v-hasPermi="['lawsuit:list:export']" type="primary" plain :disabled="single"
        @click="exportLog()">导出诉讼记录</el-button>
    </div>

    <el-table v-loading="loading" ref="multipleTableRef" @select="handleSelect" @select-all="handleSelectAll"
      :data="dataList">
      <el-table-column type="selection" width="50" align="center" />
      <el-table-column label="案件ID" align="center" key="caseId" prop="caseId" :width="80" :show-overflow-tooltip="true">
        <template #default="scope">
          <router-link class="text-primary" :to="`/assets/zccasemanage-details/caseDetails/${scope.row.caseId}`">{{
            scope.row.caseId }}</router-link>
        </template>
      </el-table-column>
      <el-table-column label="诉讼状态" align="center" key="state" prop="state" :show-overflow-tooltip="true"
        :formatter="stateFor" />
      <el-table-column label="是否被执行人" align="center" key="ycIsDishonest" prop="ycIsDishonest"
        :show-overflow-tooltip="true">
        <template #default="{ row }">
          {{ row.ycIsDishonest ? row.ycIsDishonest : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="批次号" prop="batchNum" key="batchNum" align="center" :width="220">
        <template #default="{ row }">
          {{ row.batchNum ? row.batchNum : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="转让方" prop="transferor" key="transferor" align="center">
        <template #default="{ row }">
          {{ row.transferor ? row.transferor : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="姓名" align="center" key="clientName" prop="clientName" :show-overflow-tooltip="true">
        <template #default="{ row }">
          {{ row.clientName ? row.clientName : "--" }}
        </template>
      </el-table-column>
      <el-table-column label="证件类型" align="center" key="clientIdType" prop="clientIdType" />
      <el-table-column label="证件号码" align="center" key="idCard" prop="idCard" />
      <el-table-column label="发起时间" align="center" key="startTime" prop="startTime" :show-overflow-tooltip="true" />
      <el-table-column label="操作" fixed="right" width="250px">
        <template #default="{ row }">
          <el-button type="primary" v-if="[0, 1, 2].includes(row.state)" link @click="refreshLaunch(row)"
            v-hasPermi="['lawsuit:list:refresh']">更新诉讼进度</el-button>
          <el-button type="primary" v-hasPermi="['lawsuit:list:delete']" v-if="[0, 1, 2].includes(row.state)" link
            @click="delLaunch(row)">撤销诉讼</el-button>
          <el-button type="primary" link v-hasPermi="['lawsuit:list:check']" v-if="[3, 4].includes(row.state)"
            @click="checkLaunch(row)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize"
      @pagination="getList" />
    <!-- 撤销诉讼进度 -->
    <delLaunchDialog @getList="getList" ref="delLaunchDialogRef" />
  </div>
</template>
<script setup name="LawsuitList">
import delLaunchDialog from "./dialog/delLaunch.vue";
import {
  getOwners,
} from "@/api/assets/casemanage.js";
import { selectLawsuitCaseBySelective } from "@/api/lawsuit/launch";
//全局属性
const { proxy } = getCurrentInstance();
const router = useRouter();
//选择框
const selectedArr = ref();
const caseIds = ref([]);
const single = ref(true);
const multiple = ref(true);
const accountList = ref([]);
//状态
const launchList = ref([
  { info: 0, label: "诉讼中" },
  { info: 1, label: "已判决" },
  { info: 2, label: "执行中" },
  { info: 3, label: "终本" },
  { info: 4, label: "已撤销" },
]);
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
    transferor: undefined,
    idCard: undefined,
    state: undefined,
    startTime: undefined
  },
});
const { queryParams } = toRefs(data);
//表格数据
const dataList = ref([]);
//需要拆分的字段
const rangfiles = [
  "startTime",
];

//查询参数
function getList() {
  loading.value = true;
  selectLawsuitCaseBySelective(proxy.addFieldsRange(queryParams.value, rangfiles))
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

//获取转让方
function OwnerList() {
  getOwners().then((res) => {
    transferorList.value = res.data;
  });
}
OwnerList()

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
//撤销诉讼
function delLaunch(row) {
  let id = row.caseId;
  let data = JSON.parse(JSON.stringify(row))
  proxy.$refs["delLaunchDialogRef"].opendialog(id, data);
}

//更新诉讼进度
function refreshLaunch(row) {
  let caseId = row.caseId;
  router.push(`/lawsuit/refresh-launch/operate/${caseId}`);
}

//查看诉讼结果
function checkLaunch(row) {
  let caseId = row.caseId;
  router.push(`/lawsuit/check-launch/operate/${caseId}`);
}

//诉讼状态0诉讼中1已判决2执行中3终本4撤销
function stateFor(row) {
  return ["诉讼中", "已判决", "执行中", "终本", "已撤销"][row.state];
}


//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
    clientName: undefined,
    transferor: undefined,
    idNo: undefined,
    state: undefined,
  };
  getList();
}

//导出诉讼记录
function exportLog() {
  let req = {
    caseIds: caseIds.value,
  };
  proxy.downloadforjson("/caseManage/lawsuitStatus/ExportByCaseId", req, `tpl_诉讼案件数据.xlsx`);
}
</script>
<style lang="scss" scoped></style>
