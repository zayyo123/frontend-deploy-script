<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="96px"
      class="form-content h-50"
      :class="{ 'h-auto': showSearch }"
    >
      <el-form-item label="任务创建时间" prop="taskCreateTime">
        <el-date-picker
          v-model="queryParams.taskCreateTime"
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
          v-model="queryParams.taskStartTime"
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
            v-for="(item, index) in batchOption"
            :key="Date.now() + '_' + index"
            :label="item"
            :value="item"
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
          v-model="teamName"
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
      <div style="height: 20px">
        <el-button
          v-hasPermi="['preallocation:task:start']"
          type="danger"
          plain
          @click="startTaskFun"
          v-if="activeTab == '待启动'"
          :disabled="single"
        >
          启动任务
        </el-button>
        <el-button
          type=""
          plain
          @click="revokeTaskFun"
          v-if="activeTab == '待启动'"
          :disabled="single"
          v-hasPermi="['preallocation:task:revoke']"
        >
          撤销任务
        </el-button>
      </div>

      <div class="top-right-btn">
        <el-dropdown
          v-hasPermi="['preallocation:task:export']"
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
        key="taskId"
        prop="taskId"
        v-if="columns[0].visible"
        :width="getWidth('taskId', caseList)"
      >
      </el-table-column>
      <el-table-column
        label="机构名称"
        align="center"
        key="orgName"
        prop="orgName"
        width="120px"
        v-if="columns[1].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="委案批次号"
        align="center"
        key="entrustBatchNo"
        prop="entrustBatchNo"
        width="160px"
        v-if="columns[2].visible"
      >
      </el-table-column>
      <el-table-column
        label="预分案案件量"
        align="center"
        key="preAllocationCaseCount"
        prop="preAllocationCaseCount"
        width="120px"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="成功数量"
        min-width="160"
        align="center"
        key="successCount"
        prop="successCount"
        v-if="columns[4].visible"
      >
        <template #default="{ row }"> {{ row.successCount ?? 0 }} </template>
      </el-table-column>
      <el-table-column
        label="失败数量"
        align="center"
        key="failCount"
        prop="failCount"
        width="100px"
        v-if="columns[5].visible"
      >
        <template #default="{ row }"> {{ row.failCount ?? 0 }} </template>
      </el-table-column>
      <el-table-column
        label="成功率"
        align="center"
        key="successRate"
        prop="successRate"
        width="100px"
        v-if="columns[6].visible"
      >
        <template #default="{ row }"> {{ row.successRate ?? 0 }}% </template>
      </el-table-column>
      <el-table-column
        label="退案日期"
        width="180"
        align="center"
        key="returnCaseDate"
        prop="returnCaseDate"
        v-if="columns[19].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="债权总金额"
        align="center"
        key="entrustMoney"
        prop="entrustMoney"
        width="100px"
        v-if="columns[20].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.entrustMoney) }}
        </template>
      </el-table-column>
      <el-table-column
        label="委案金额"
        align="center"
        key="yhDebtAmount"
        prop="yhDebtAmount"
        width="100px"
        v-if="columns[21].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.yhDebtAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="剩余应还债权总金额"
        align="center"
        key="totalEntrustAmount"
        prop="totalEntrustAmount"
        width="100px"
        v-if="columns[7].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.totalEntrustAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="剩余本金"
        min-width="120"
        align="center"
        key="remainingPrincipal"
        prop="remainingPrincipal"
        v-if="columns[8].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.remainingPrincipal) }}
        </template>
      </el-table-column>
      <el-table-column
        label="件均剩余应还债权金额"
        align="center"
        key="avgEntrustAmount"
        prop="avgEntrustAmount"
        width="180px"
        v-if="columns[9].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.avgEntrustAmount) }}
        </template>
      </el-table-column>
      <el-table-column
        label="件均剩余本金"
        align="center"
        key="avgRemainingPrincipal"
        prop="avgRemainingPrincipal"
        width="170px"
        v-if="columns[10].visible"
      >
        <template #default="{ row }">
          {{ numFilter(row.avgRemainingPrincipal) }}
        </template>
      </el-table-column>
      <el-table-column
        label="回款目标"
        align="center"
        key="targetBackMoney"
        prop="targetBackMoney"
        width="120"
        v-if="columns[11].visible"
      >
        <template #default="{ row }">
          {{ row.targetBackMoney ?? 0 }}%
        </template>
      </el-table-column>
      <el-table-column
        label="回款目标金额"
        align="center"
        key="repaymentTargetAmount"
        prop="repaymentTargetAmount"
        width="120"
        v-if="columns[12].visible"
      >
        <template #default="{ row }">
          <span>{{ numFilter(row.repaymentTargetAmount) }}</span>
        </template>
      </el-table-column>

      <el-table-column
        label="转让方"
        min-width="140"
        align="center"
        key="transferors"
        prop="transferors"
        v-if="columns[13].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="分案成功剩余应还债权总金额"
        align="center"
        key="successEntrustAmount"
        prop="successEntrustAmount"
        width="180px"
        v-if="columns[14].visible"
      />
      <el-table-column
        label="分案成功剩余本金"
        align="center"
        key="successRemainingPrincipal"
        prop="successRemainingPrincipal"
        v-if="columns[15].visible"
        width="160"
      />
      <el-table-column
        label="任务状态"
        align="center"
        key="taskStatus"
        prop="taskStatus"
        :width="160"
        v-if="columns[16].visible"
      >
      </el-table-column>
      <el-table-column
        label="任务启动时间"
        width="200"
        align="center"
        key="taskStartTime"
        prop="taskStartTime"
        v-if="columns[17].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="任务创建时间"
        width="180"
        align="center"
        key="taskCreateTime"
        prop="taskCreateTime"
        v-if="columns[18].visible"
        show-overflow-tooltip
      />

      <el-table-column label="操作" width="280" fixed="right">
        <template #default="{ row }">
          <el-button
            type="primary"
            link
            @click="failureReasonFun(row.taskFailReason)"
            v-if="activeTab == '执行失败' || row.taskStatus == '执行失败'"
            >失败原因</el-button
          >
          <el-button
            type="primary"
            link
            @click="downloadResultFun(row)"
            v-hasPermi="['preallocation:task:export']"
            v-if="
              ['执行成功', '执行中', '已启动待审核'].includes(activeTab) ||
              ['执行成功', '执行中', '已启动待审核'].includes(row.taskStatus)
            "
            >分案结果下载</el-button
          >
          <el-button
            type="primary"
            link
            @click="downloadDetails(row)"
            v-hasPermi="['preallocation:task:export']"
            v-if="
              ['待启动', '执行失败'].includes(activeTab) ||
              ['待启动', '执行失败'].includes(row.taskStatus)
            "
            >预分案明细下载</el-button
          >
          <template v-if="activeTab == '待启动' || row.taskStatus == '待启动'">
            <el-button
              type="primary"
              link
              @click="startTaskFun(_, row.taskId)"
              v-hasPermi="['preallocation:task:start']"
              >启动任务</el-button
            >
            <el-button
              type="primary"
              link
              @click="revokeTaskFun(_, row.taskId)"
              v-hasPermi="['preallocation:task:revoke']"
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
import { selectAllPreEntrustBatchNo } from "@/api/assets/preallocation/task";
import { caseManageList, getOwners } from "@/api/assets/casemanage.js";
import { numFilter } from "@/utils/common";
import {
  startTaskNum,
  startTask,
  getTaskList,
  revokeTask,
  exportPreCase,
  exportPreCaseDetail,
  downloadPreCaseDetail,
  downloadResult,
  failureReason,
} from "@/api/assets/preallocation/task";
import { getTeamTree, selectDictData } from "@/api/team/team";
import { ElMessageBox } from "element-plus";

const router = useRouter();
const { proxy } = getCurrentInstance();
const loading = ref(false);
const total = ref(0);
let rangfiles = ["taskCreateTime", "taskStartTime"];

const categoryOptions = ref([]);
const lawyerOptions = ref([]);
const teamName = ref([]);

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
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
const taskIds = ref([]); //列表选中id集合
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
  { key: 9, label: "件均剩余应还债权金额", visible: true },
  { key: 10, label: "件均剩余本金", visible: true },
  { key: 11, label: "回款目标", visible: true },
  { key: 12, label: "回款目标金额", visible: true },
  { key: 13, label: "转让方", visible: true },
  { key: 14, label: "分案成功剩余应还债权总金额", visible: true },
  { key: 15, label: "分案成功剩余本金", visible: true },
  { key: 16, label: "任务状态", visible: true },
  { key: 17, label: "任务启动时间", visible: true },
  { key: 18, label: "任务创建时间", visible: true },
  { key: 19, label: "退案日期", visible: true },
  { key: 20, label: "债权总金额", visible: true },
  { key: 21, label: "委案金额", visible: true },
]);
//统一处理参数
function queryParamsHandle() {
  queryParams.value.taskStatus =
    activeTab.value == "全部" ? undefined : activeTab.value;
  let req = proxy.addFieldsRange(
    JSON.parse(JSON.stringify(queryParams.value)),
    rangfiles,
  );
  req.ownerId =
    ownerIds.value.length > 0 ? ownerIds.value?.join(",") : undefined;
  req.teamId =
    teamName.value.length > 0
      ? teamName.value
          .map((item) => {
            return item.replace(/^temd:/, "");
          })
          .join(",")
      : undefined;
  return req;
}
//获取列表数据
function getList() {
  loading.value = true;
  let req = queryParamsHandle();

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
  const path = `/assets/caseManage-details/caseDetails/${row.taskId}`;
  router.push({ path });
}

provide("getList", Function, true);
getList();

// 处理委案批次号
function changeEntrusting() {
  queryParams.value.entrustBatchNo = entrustingList.value?.join(",");
}

//获取转让方
function OwnerList() {
  getOwners().then((res) => {
    entrusts.value = res.data;
  });
}
//获取委案批次号（去重，避免 filterable 时因重复项导致错误匹配）
function getBatchOption() {
  selectAllPreEntrustBatchNo().then((res) => {
    batchOption.value = res.data ? [...new Set(res.data)] : [];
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
      taskIds.value = [];
      selectedArr.value = [];
      queryParams.value.pageNum = 1;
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
  taskIds.value = [];
  selectedArr.value = [];
  lawyerOptions.value = [];
  entrustingList.value = [];
  ownerIds.value = [];
  teamIds.value = [];
  teamName.value = [];
  getList();
}

watch(
  () => queryParams.value.pageSize,
  () => {
    selectedArr.value = [];
  },
);
watch(
  () => queryParams.value.pageNum,
  () => {
    selectedArr.value = [];
  },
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
          if (taskIds.value?.includes(item.taskId)) {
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
    let pageIds = select.map((item) => item.taskId).filter((item) => item);
    //添加选择的数据
    let caseTableIds = caseList.value.map((item) => item.taskId);
    taskIds.value = taskIds.value.filter(
      (item) => !caseTableIds.includes(item),
    );
    taskIds.value = [...new Set([...taskIds.value, ...pageIds])];
    single.value = !(taskIds.value?.length > 0);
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
      (item) => item.teamType == value,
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
  taskIds.value = [];
  // entrustingList.value = [];
  nextTick(() => {
    getList();
  });
}

//启动任务
async function startTaskFun(e, id = undefined) {
  let req = {};
  let num = 0;
  //搜索结果全选
  if (checkedType.value[0] === "搜索结果全选") {
    req = queryParamsHandle();
    delete req.pageNum;
    delete req.pageSize;
    req.allQuery = true;
    num = (await startTaskNum(req)).data;
  } else {
    num = id ? 1 : selectedArr.value.length;
    req.idsList = id ? [id] : taskIds.value;
    req.allQuery = false;
  }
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
    },
  )
    .then(() => {
      startTask(req).then((res) => {
        getList();
        proxy.$modal.msgSuccess("任务启动成功");
      });
    })
    .catch(() => {
      //取消
    });
}

//撤销任务
async function revokeTaskFun(e, id = undefined) {
  let req = queryParamsHandle();
  let num = 0;
  //搜索结果全选
  if (checkedType.value[0] === "搜索结果全选") {
    num = (await startTaskNum(req)).data;
  } else {
    num = id ? 1 : selectedArr.value.length;
    req.idsList = id ? [id] : taskIds.value;
    req.allQuery = false;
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
    },
  )
    .then(() => {
      revokeTask(req).then((res) => {
        proxy.$modal.msgSuccess("任务撤销成功");
        getList();
      });
    })
    .catch(() => {
      console.log("取消撤销任务");
    });
}

//导出任务
function exportTask(command) {
  if (taskIds.value.length === 0) {
    proxy.$modal.msgWarning("请选择要导出的任务");
    return;
  }
  let req = {};

  if (checkedType.value[0] === "搜索结果全选" && taskIds.value.length > 0) {
    req = queryParamsHandle();
    delete req.pageNum;
    delete req.pageSize;
    req.allQuery = true;
  } else {
    req.idsList = taskIds.value;
    req.allQuery = false;
  }
  if (command === "1") {
    exportPreCase(req)
      .then((res) => {
        proxy.$modal.alertWarning(
          `此导出操作已成功提交，请前往导出日志查看导出结果!  
         任务文件名称：${res.data}`,
        );
      })
      .catch((error) => {});
  } else {
    exportPreCaseDetail(req)
      .then((res) => {
        proxy.$modal.alertWarning(
          `此导出操作已成功提交，请前往导出日志查看导出结果!  
         任务文件名称：${res.data}`,
        );
      })
      .catch((error) => {});
  }
}

//失败原因
function failureReasonFun(taskFailReason) {
  // failureReason({ taskId }).then((res) => {
  //弹窗
  ElMessageBox.alert(taskFailReason ?? "暂无失败原因", "失败原因", {
    type: "error",
    showClose: true,
    confirmButtonText: "确定",
  });
  // });
}

//预分案明细下载
function downloadDetails(row) {
  downloadPreCaseDetail({ ids: row.taskId })
    .then((res) => {
      proxy.$modal.alertWarning(
        `此下载操作已成功提交，请前往导出日志查看导出结果!  
         任务文件名称：${res.data}`,
      );
    })
    .catch((err) => {
      console.error(err, "err");
    });
}

//分案结果下载
function downloadResultFun(row) {
  downloadResult({ ids: row.taskId })
    .then((res) => {
      proxy.$modal.alertWarning(
        `此下载操作已成功提交，请前往导出日志查看导出结果!  
         任务文件名称：${res.data}`,
      );
    })
    .catch((err) => {
      console.error(err, "err");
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
