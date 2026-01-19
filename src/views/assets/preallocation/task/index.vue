<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="96px"
    >
      <el-form-item label="任务创建时间" prop="taskCreateTime">
        <el-date-picker
          v-model="taskCreateTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          style="width: 320px"
        />
      </el-form-item>
      <el-form-item label="执行分案时间" prop="taskStartTime">
        <el-date-picker
          v-model="taskStartTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          style="width: 320px"
        />
      </el-form-item>
      <el-form-item label="委案批次号" prop="entrustingBatchNums">
        <el-select
          v-model="entrustingList"
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请输入或选择委案批次号"
          clearable
          filterable
          @change="changeEntrusting"
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option
            v-for="item in batchOption"
            :key="item.info"
            :label="item.info"
            :value="item.info"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="转让方" prop="ownerId">
        <el-select
          v-model="ownerIds"
          placeholder="请输入或选择转让方"
          clearable
          filterable
          multiple
          collapse-tags
          collapse-tags-tooltip
          :reserve-keyword="false"
          @focus="OwnerList"
          style="width: 320px"
        >
          <el-option
            v-for="item in entrusts"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="机构类别">
        <div class="range-area" style="width: 320px">
          <el-select
            v-model="queryParams.teamLevelType"
            style="width: 48%"
            placeholder="请选择"
            clearable
            @change="changeCategory"
          >
            <el-option
              v-for="(item, index) in categoryOptions"
              :key="index"
              :label="item.teamType"
              :value="item.teamType"
            />
          </el-select>
          <span></span>
          <el-select
            v-model="queryParams.category"
            style="width: 48%"
            placeholder="请选择"
            clearable
          >
            <el-option
              v-for="(item, index) in lawyerOptions"
              :key="index"
              :label="item"
              :value="item"
            />
          </el-select>
        </div>
      </el-form-item>
      <el-form-item label="机构名称" prop="name">
        <el-select
          v-model="queryParams.name"
          placeholder="请选择机构名称"
          @focus="getTeamOptions"
          clearable
          filterable
          multiple
          collapse-tags
          collapse-tags-tooltip
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option-group
            v-for="group in teamOptions"
            :key="group.label"
            :label="group.label"
          >
            <el-option
              v-for="item in group.children"
              :key="item.id"
              :label="item.label"
              :value="item.id"
            />
          </el-option-group>
        </el-select>
      </el-form-item>
    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
        >搜索
      </el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
   <el-row>
    <right-toolbar
      v-model:showSearch="showSearch"
      :columns="columns"
      @queryTable="getList"
    ></right-toolbar>
   </el-row>

    <el-row class="mb10 hint mt20">
      <el-checkbox-group v-model="checkedType" @change="checkedTypeChange">
        <el-checkbox
          v-for="item in checkStatus"
          :key="item.label"
          :label="item.label"
          :indeterminate="item.indeterminate"
          :disabled="caseList.length === 0"
        />
      </el-checkbox-group>

      <el-tooltip effect="light" placement="bottom-start">
        <div>
          <svg-icon class="hint-item text-warning" icon-class="question" />
        </div>
        <template #content>
          <div class="info-tip">
            <el-icon class="info-tip-icon" :size="16">
              <warning-filled />
            </el-icon>
            <div>
              <p>
                本页选中：数据范围是当前结果页选中的案件；搜索结果全选：数据范围是当前列表的所有数据或者是当前搜索结果的全部数据合集；
              </p>
            </div>
          </div>
        </template>
      </el-tooltip>
    </el-row>

    <el-row class="mb10">
      <el-button
        type="danger"
        plain
        @click="startTask"
        v-if="activeTab == '待启动'"
      >
        启动任务
      </el-button>
      <el-button
        type=""
        plain
        @click="revokeTaskFun"
        v-if="activeTab == '待启动'"
      >
        撤销任务
      </el-button>

      <div class="top-right-btn">
        <el-dropdown
          v-hasPermi="['case:manage:division:pre']"
          class="mr10"
          @command="exportTask"
        >
          <el-button type="warning" plain>
            导出文件<el-icon class="el-icon--right"><arrow-down /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="1"
                >导出预分案任务列表</el-dropdown-item
              >
              <el-dropdown-item command="0"
                >导出预分案案件明细</el-dropdown-item
              >
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-row>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane
        v-for="item in allocation"
        :key="item.code"
        :label="item.info"
        :name="item.code"
      >
      </el-tab-pane>
    </el-tabs>

    <el-table
      v-loading="loading"
      ref="multipleTableRef"
      :data="caseList"
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        :selectable="checkSelectable"
        width="30px"
        align="right"
      />
      <el-table-column
        label="任务ID"
        align="left"
        key="caseId"
        prop="caseId"
        v-if="columns[0].visible"
        :width="getWidth('caseId', caseList)"
      >
      </el-table-column>
      <el-table-column
        label="机构名称"
        align="center"
        key="outsourcingTeamName"
        prop="outsourcingTeamName"
        width="120px"
        v-if="columns[1].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="委案批次号"
        align="center"
        key="entrustingCaseBatchNum"
        prop="entrustingCaseBatchNum"
        width="80px"
        v-if="columns[2].visible"
      >
      </el-table-column>
      <el-table-column
        label="预分案案件量"
        align="center"
        key="allocatedStateStr"
        prop="allocatedStateStr"
        width="100px"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="成功数量"
        min-width="160"
        align="center"
        key="caseStateStr"
        prop="caseStateStr"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="失败数量"
        align="center"
        key="operationType"
        prop="operationType"
        width="100px"
        v-if="columns[5].visible"
      />
      <el-table-column
        label="成功率"
        align="center"
        key="allocatedStateStr"
        prop="allocatedStateStr"
        width="100px"
        v-if="columns[6].visible"
      />
      <el-table-column
        label="委托总金额"
        align="center"
        key="entrustingPartyId"
        prop="entrustingPartyId"
        width="100px"
        v-if="columns[7].visible"
      />
      <el-table-column
        label="剩余本金"
        min-width="120"
        align="center"
        key="clientName"
        prop="clientName"
        v-if="columns[8].visible"
      />
      <el-table-column
        label="件均委托金额"
        align="center"
        key="stopUrgingType"
        prop="stopUrgingType"
        width="180px"
        v-if="columns[9].visible"
      />
      <el-table-column
        label="件均剩余本金"
        align="center"
        key="contractNo"
        prop="contractNo"
        width="170px"
        v-if="columns[10].visible"
      />
      <el-table-column
        label="回款目标"
        align="center"
        key="settlementStatus"
        prop="settlementStatus"
        width="120"
        :formatter="settlementStatusFor"
        v-if="columns[11].visible"
      />
      <el-table-column
        label="回款目标金额"
        align="center"
        key="repaymentStatus"
        prop="repaymentStatu"
        width="120"
        v-if="columns[12].visible"
      >
        <template #default="{ row }">
          <span>{{ formatRepaymentState(row.repaymentStatus) }}</span>
        </template>
      </el-table-column>

      <el-table-column
        label="转让方"
        min-width="140"
        align="center"
        key="productName"
        prop="productName"
        v-if="columns[13].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="分案成功委托总金额"
        align="center"
        key="packageName"
        prop="packageName"
        width="180px"
        v-if="columns[14].visible"
      />
      <el-table-column
        label="分案成功剩余本金"
        align="center"
        key="entrustingCaseBatchNum"
        prop="entrustingCaseBatchNum"
        v-if="columns[15].visible"
        width="160"
      />
      <el-table-column
        label="任务状态"
        align="center"
        :width="160"
        v-if="columns[16].visible"
      >
      </el-table-column>
      <el-table-column
        label="任务启动时间"
        min-width="120"
        align="center"
        key="outsourcingTeamName"
        prop="outsourcingTeamName"
        v-if="columns[17].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="任务创建时间"
        min-width="120"
        align="center"
        key="employeeId"
        prop="employeeId"
        v-if="columns[18].visible"
        show-overflow-tooltip
        width="120"
      />

      <el-table-column label="操作" width="280" fixed="right">
        <template #default="{ row }">
          <el-button
            type="primary"
            link
            @click="failureReason(row)"
            v-if="activeTab == '执行失败'"
            >失败原因</el-button
          >
          <el-button
            type="primary"
            link
            @click="downloadResult(row)"
            v-if="['执行成功', '执行中', '已启动待审核'].includes(activeTab)"
            >分案结果下载</el-button
          >
          <template v-if="activeTab == '待启动'">
            <el-button type="primary" link @click="download(row)"
              >预分案明细下载</el-button
            >
            <el-button type="primary" link @click="startTask(row)"
              >启动任务</el-button
            >
            <el-button type="primary" link @click="revokeTaskFun(row)"
              >撤销任务</el-button
            >
          </template>
        </template>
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
    
    <script setup name="CaseManage">
import { blobToOriginalData } from "@/utils/common";
import { getEntrustingCaseBatchNums } from "@/api/assets/caseApprove/allocated";
import { caseManageList, getOwners } from "@/api/assets/casemanage.js";
import {
  startTaskNum,
  getTaskList,
  revokeTask,
  exportPreCase,
  exportPreCaseDetail,
  downloadPreCaseDetail,
  downloadResult,
} from "@/api/assets/preallocation/task";
import { getTeamTree, selectDictData } from "@/api/team/team";
import { ElMessageBox } from "element-plus";

const router = useRouter();
const { proxy } = getCurrentInstance();
const loading = ref(false);
const total = ref(0);
let rangfiles = ["taskCreateTime", "taskStartTime"];
const taskCreateTime = ref([]);
const taskStartTime = ref([]);

const categoryOptions = ref([]);
const lawyerOptions = ref([]);

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 50,
    allQuery: false, // 是否搜索结果全选
  },
});

const { queryParams } = toRefs(data);

const entrusts = ref([]);
const teamOptions = ref([]);
const entrustingList = ref([]);
const ownerIds = ref([]);
const teamIds = ref([]);
const batchOption = ref([]);

const showSearch = ref(false);

const caseList = ref([]);
const multipleTableRef = ref();
const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const caseIds = ref([]); //列表选中id集合
const single = ref(true); //是否可操作
const selectedArr = ref([]); //列表选中集合

const activeTab = ref("待启动");
const allocation = ref([
  { code: "待启动", info: "待启动" },
  { code: "已启动待审核", info: "已启动待审核" },
  { code: "执行中", info: "执行中" },
  { code: "执行成功", info: "执行成功" },
  { code: "执行失败", info: "执行失败" },
  { code: "全部", info: "全部" },
]);

// 列显隐信息
const columns = ref([
  { key: 0, label: "案件ID", visible: true },
  { key: 1, label: "机构名称", visible: true },
  { key: 2, label: "委案批次号", visible: true },
  { key: 3, label: "预分案案件量", visible: true },
  { key: 4, label: "成功数量", visible: true },
  { key: 5, label: "失败数量", visible: true },
  { key: 6, label: "成功率", visible: true },
  { key: 7, label: "委托总金额", visible: true },
  { key: 8, label: "剩余本金", visible: true },
  { key: 9, label: "件均委托金额", visible: true },
  { key: 10, label: "件均剩余本金", visible: true },
  { key: 11, label: "回款目标", visible: true },
  { key: 12, label: "回款目标金额", visible: true },
  { key: 13, label: "转让方", visible: true },
  { key: 14, label: "分案成功委托总金额", visible: true },
  { key: 15, label: "分案成功剩余本金", visible: true },
  { key: 16, label: "任务状态", visible: true },
  { key: 17, label: "任务启动时间", visible: true },
  { key: 18, label: "任务创建时间", visible: true },
]);
//获取列表数据
function getList() {
  loading.value = true;
  queryParams.value.allocatedStateStr =
    activeTab.value == "全部" ? undefined : activeTab.value;
  let req = proxy.addFieldsRange(queryParams.value, rangfiles);
  req.ownerId = ownerIds.value?.join(",");
  req.teamId = teamIds.value?.join(",");
  getTaskList(req)
    .then((res) => {
      caseList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
// 跳转详情
function toDetails(row) {
  const path = `/assets/caseManage-details/caseDetails/${row.caseId}`;
  router.push({ path });
}

provide("getList", Function, true);
getList();

// 处理委案批次号
function changeEntrusting() {
  queryParams.value.entrustingBatchNums = entrustingList.value?.join(",");
}

//获取转让方
function OwnerList() {
  getOwners().then((res) => {
    entrusts.value = res.data;
  });
}
//获取委案批次号
function getBatchOption() {
  getEntrustingCaseBatchNums().then((res) => {
    batchOption.value = res.data;
  });
}
getBatchOption();
//获取机构名称
function getTeamOptions(val) {
  if (!val) return;
  getTeamTree().then((res) => {
    teamOptions.value = res.data;
  });
}

// 排序
function sortChange({ prop, order }) {
  const orderByObj = {
    clientMoney: 1,
    clientResidualPrincipal: 2,
    remainingDue: 4,
    syYhPrincipal: 5,
    clientOverdueDays: 3,
    commissionedDays: 6,
    accountPeriod: 7,
    followUpState: 8,
  };
  let orderBy = orderByObj[prop];
  queryParams.value.sortOrder = order == "ascending" ? 1 : 2;
  queryParams.value.orderBy = orderBy;
  getList();
}

//搜索
function handleQuery() {
  proxy.$refs["queryRef"].validate((valid) => {
    if (valid) {
      caseIds.value = [];
      selectedArr.value = [];
      queryParams.value.pageNum = 1;
      // queryParams.value.entrustingDate1 = entrustingDate.value[0];
      // queryParams.value.entrustingDate2 = entrustingDate.value[1];
      getList();
    }
  });
}

//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    allQuery: checkedType.value[0] === "搜索结果全选" ? true : false,
  };
  // entrustingDate.value = [];
  caseIds.value = [];
  selectedArr.value = [];
  lawyerOptions.value = [];
  entrustingList.value = [];
  ownerIds.value = [];
  teamIds.value = [];
  getList();
}

watch(
  () => queryParams.value.pageSize,
  () => {
    selectedArr.value = [];
  }
);

watch(caseList, (newval, preval) => {
  if (newval.length > 0) {
    //处理禁用表格复选框时无法选中的情况
    if (queryParams.value.allQuery) {
      queryParams.value.allQuery = false;
      nextTick(() => {
        selectTable().finally(() => {
          queryParams.value.allQuery = true;
        });
      });
    } else {
      nextTick(() => {
        caseList.value?.forEach((item, index) => {
          if (caseIds.value?.includes(item.caseId)) {
            proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
          }
        });
      });
    }
  }
});

watch([selectedArr, checkedType], (newval) => {
  nextTick(() => {
    let select = newval[0];
    let type = newval[1][0];
    let pageIds = select.map((item) => item.caseId).filter((item) => item);
    //添加选择的数据
    let caseTableIds = caseList.value.map((item) => item.caseId);
    caseIds.value = caseIds.value.filter(
      (item) => !caseTableIds.includes(item)
    );
    caseIds.value = [...new Set([...caseIds.value, ...pageIds])];
    single.value = !(caseIds.value?.length > 0);
    if (!(type === "本页选中" || type === "搜索结果全选")) {
      return;
    }
  });
});

//表格选中
function selectTable() {
  return new Promise((reslove, reject) => {
    try {
      caseList.value.map((item, index) => {
        multipleTableRef.value.toggleRowSelection(item, true);
      });
      reslove(true);
    } catch (error) {
      reject(error);
    }
  });
}

//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value.length === 0) {
    //全不选
    multipleTableRef.value.clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else {
    caseList.value.length > 0 &&
      caseList.value.map((item) => {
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

//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
  if (checkedType.value[0] != "搜索结果全选") {
    if (selectedArr.value.length == caseList.value?.length) {
      checkedType.value[0] = "本页选中";
    } else {
      checkedType.value = [];
    }
  }
}

//表格行能否选择
function checkSelectable(row, index) {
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

//导出操作
async function handleExport(i) {
  if (i !== "2") {
    proxy.$refs["exportdialogRef"].opendialog(i);
  } else {
    //导出分案历史
    let form = {};
    if (caseIds.value.length === 0) {
      proxy.$modal.msgWarning("请选择案件后再进行操作～");
      return false;
    } else if (
      checkedType.value[0] === "本页选中" ||
      checkedType.value.length === 0
    ) {
      form = {
        caseIds: caseIds.value,
      };
    } else if (checkedType.value[0] === "搜索结果全选") {
      form = proxy.addFieldsRange(queryParams.value, rangfiles);
      if (Array.isArray(form.batchNum)) {
        form.batchNum = String(form.batchNum);
      }
      // 工单类型数组转字符串（单选和多选都传字符串）
      if (Array.isArray(form.ticketType)) {
        form.ticketType = form.ticketType.join(",");
      }
      form.pageNum = undefined;
      form.pageSize = undefined;
      form.entrustingBatchNums = form.entrustingBatchNums
        ? String(form.entrustingBatchNums)
        : "";
    }
    const result = await proxy.download(
      "caseManage/case/download/exportAllocationHistory",
      form,
      `tpl_分案历史.xlsx`
    );

    blobToOriginalData(result)
      .then((array) => {
        proxy.$modal.alertWarning(
          `此导出操作已成功提交，请前往导出日志查看导出结果!\n
             任务文件名称：${array.data}`
        );
      })
      .catch((error) => {
        console.error("转换出错：", error);
      });
  }
}

//结清状态
function settlementStatusFor(row) {
  return ["未结清", "已结清"][row.settlementStatus];
}

//还款状态
function formatRepaymentState(state) {
  const stateMap = {
    0: "未还款",
    1: "部分还款",
    2: "结清还款",
    null: "未还款",
  };

  return stateMap[state] || stateMap["null"];
}

//机构类别下拉
selectDictData().then((res) => {
  categoryOptions.value = res.data;
});

const resetTeamTree = () => {
  queryParams.value.category = undefined;
  lawyerOptions.value = [];
};

// 处理机构下拉
const changeCategory = (value) => {
  if (value) {
    resetTeamTree();
    const lawyerArr = categoryOptions.value.filter(
      (item) => item.teamType == value
    );
    lawyerArr.forEach((item) => {
      lawyerOptions.value = item.categoryList;
    });
  } else {
    resetTeamTree();
  }
};

//tab选择
function tabChange() {
  selectedArr.value = [];
  caseIds.value = [];
  // entrustingList.value = [];
  nextTick(() => {
    getList();
  });
}

//启动任务
function startTask(e, id = undefined) {
  if (id) {
    // 行内启动
    console.log("行内启动", id, num);
  } else {
    let req = JSON.parse(JSON.stringify(queryParams.value));
    delete req.pageNum;
    delete req.pageSize;
    let num = 0;
    //搜索结果全选
    if (queryParams.value.allQuery) {
      startTaskNum(req).then((res) => {
        num = res.data;
      });
    } else {
      num = selectedArr.value.length;
    }
    console.log("按钮启动", num);
    //按钮启动
    ElMessageBox.confirm(
      `
    <div>
      <div style="color:#303133;font-size:14px;">
        已选择<span style="color:red;">${num}</span>个待启动任务。
      </div>
      <div style="color:#303133;font-size:14px;margin-top:6px;">
        执行启动后，任务提交管理员审核，待审核通过后执行任务，是否继续？
      </div>
    </div>
    `,
      "启动任务提示",
      {
        dangerouslyUseHTMLString: true,
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
      }
    )
      .then(() => {
        console.log("确定撤销任务");
      })
      .catch(() => {
        console.log("取消撤销任务");
      });
  }
}

//撤销任务
function revokeTaskFun(e, id = undefined) {
  if (id) {
    // 行内撤销
    revokeTask({id}).then((res) => {
      console.log("行内撤销任务", res);
      getList();
    });
  } else {
    let req = proxy.addFieldsRange(queryParams.value, rangfiles);
    // delete req.pageNum;
    // delete req.pageSize;
    let num = 0;
    //搜索结果全选
    if (queryParams.value.allQuery) {
      startTaskNum(req).then((res) => {
        num = res.data;
      });
    } else {
      num = selectedArr.value.length;
      req.ids = caseIds.value;
    }
    //按钮撤销
    ElMessageBox.confirm(
      `
    <div>
      <div style="color:#303133;font-size:14px;">
        已选择<span style="color:red;">${num}</span>个待撤销任务。
      </div>
      <div style="color:#303133;font-size:14px;margin-top:6px;">
        撤销任务后，该任务的案件会自动退回预分案案件池，不可恢复。
      </div>
    </div>
    `,
      "撤销任务提示",
      {
        dangerouslyUseHTMLString: true,
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
      }
    )
      .then(() => {
        console.log("确定撤销任务");
        revokeTask(req).then((res) => {
          console.log("撤销任务", res);
        });
        getList();
      })
      .catch(() => {
        console.log("取消撤销任务");
      });
  }
}

//导出任务
function exportTask() {
  console.log("导出任务");
}

//失败原因
function failureReason(row) {
  //弹窗
  ElMessageBox.alert("失败是成功之母", "失败原因", {
    type: "error",
    showClose: true,
    confirmButtonText: "确定",
  });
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
    