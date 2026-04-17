<template>
  <!-- 代还审批 -->
  <div>
    <el-form class="form-content h-50 mt20" :class="{ 'h-auto': showSearch }" :model="queryParams"
      label-position="right" :label-width="120" ref="queryRef" :inline="true">
      <el-form-item label="案件ID" prop="caseId">
        <el-input style="width: 100%" v-model="queryParams.caseId" placeholder="请输入案件ID" clearable
          @keyup.enter="antiShake(handleQuery)" />
      </el-form-item>
      <el-form-item label="姓名" prop="clientName">
        <el-input style="width: 100%" v-model="queryParams.clientName" placeholder="请输入姓名" clearable
          @keyup.enter="antiShake(handleQuery)" />
      </el-form-item>
      <el-form-item label="证件号码" prop="clientIdNum">
        <el-input style="width: 100%" v-model="queryParams.clientIdNum" placeholder="请输入证件号码" clearable
          @keyup.enter="antiShake(handleQuery)" />
      </el-form-item>
      <el-form-item label="代还人姓名" prop="agentName">
        <el-input style="width: 100%" v-model="queryParams.agentName" placeholder="请输入代还人姓名" clearable
          @keyup.enter="antiShake(handleQuery)" />
      </el-form-item>

      <el-form-item label="代还原因" prop="agentReasons">
        <el-select style="width: 100%" v-model="queryParams.agentReasons" placeholder="请选择代还原因" clearable filterable
          :reserve-keyword="false" multiple collapse-tags collapse-tags-tooltip>
          <el-option v-for="item in agentReasonOptions" :key="item.dictValue" :label="item.dictLabel"
            :value="item.dictValue" />
        </el-select>
      </el-form-item>

      <el-form-item label="委案批次号" prop="entrustingCaseBatchNums">
        <el-select style="width: 100%" v-model="queryParams.entrustingCaseBatchNums" placeholder="请输入或选择委案批次号" clearable
          filterable :reserve-keyword="false" multiple collapse-tags collapse-tags-tooltip @focus="BatchList">
          <el-option v-for="(item, index) in batchs" :key="index" :label="item" :value="item" />
        </el-select>
      </el-form-item>

      <el-form-item label="申请人" prop="applicantName">
        <el-input style="width: 100%" v-model="queryParams.applicantName" placeholder="请输入申请人" clearable
          @keyup.enter="antiShake(handleQuery)" />
      </el-form-item>
      <el-form-item label="处理时间">
        <el-date-picker style="width: 100%" v-model="queryParams.examineTime" value-format="YYYY-MM-DD" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="申请时间">
        <el-date-picker style="width: 100%" v-model="queryParams.applicationTime" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="委案日期">
        <el-date-picker style="width: 100%" v-model="queryParams.entrustingCaseDate" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="退案日期">
        <el-date-picker style="width: 100%" v-model="queryParams.returnCaseDate" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="审核状态" prop="batchNum">
        <el-select style="width: 100%" v-model="queryParams.examineStates" placeholder="请选择审核状态" clearable filterable
          :reserve-keyword="false" multiple collapse-tags collapse-tags-tooltip>
          <el-option v-for="item in examineList" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
    <el-row class="mb40 mt10">
      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" :tabTitle="tabTitle"></right-toolbar>
    </el-row>

    <div class="handle-div mt20 mb10">
      <el-button v-if="activeTab == '2' && checkPermi([`assets:caseApprove:pass:agencyApply`])" type="primary" plain
        :disabled="loading || selectedArr.length == 0" @click="handle(0)">通过</el-button>
      <el-button v-if="activeTab == '2' && checkPermi([`assets:caseApprove:unpass:agencyApply`])" type="primary" plain
        :disabled="loading || selectedArr.length == 0" @click="handle(1)">不通过</el-button>
    </div>
    <selectedAll ref="selectedAllRef" v-model:allQuery="queryParams.selectAll" :selectedArr="selectedArr"
      :dataList="caseList">
      <template #content>
        <span class="case-data-list">
          <span>案件数量：<i class="danger">{{ caseNum }}</i></span>
        </span>
      </template>
    </selectedAll>
    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane v-for="item in tabList" :key="item.code" :label="item.info" :name="item.code" />
    </el-tabs>
    <el-table v-loading="loading" class="multiple-table" ref="multipleTableRef" :data="caseList"
      @selection-change="handleSelectionChange" @sort-change="handleSortChange">
      <el-table-column type="selection" width="50" :selectable="checkSelectable" align="center" />
      <el-table-column label="案件ID" align="center" key="caseId" prop="caseId" v-if="columns[0].visible">
        <template #default="{ row, $index }">
          <el-button type="text" @click="toDetails(row, $index)">
            {{ row.caseId }}</el-button>
        </template>
      </el-table-column>
      <el-table-column label="委案批次号" width="180" align="center" key="entrustingCaseBatchNum"
        prop="entrustingCaseBatchNum" v-if="columns[1].visible" />
      <el-table-column label="产品类型" align="center" key="productName" prop="productName" v-if="columns[2].visible" />
      <el-table-column label="借款人" align="center" key="clientName" prop="clientName" v-if="columns[3].visible" />
      <el-table-column label="证件号码" align="center" key="clientIdcard" prop="clientIdcard" v-if="columns[4].visible"
        width="180" />
      <el-table-column label="申请人" align="center" prop="applicantName" key="applicantName" width="180"
        v-if="columns[5].visible" show-overflow-tooltip />
      <el-table-column label="申请时间" align="center" prop="applicationTime" key="applicationTime"
        v-if="columns[6].visible" width="160" />
      <el-table-column label="委案日期" align="center" key="entrustingCaseDate" prop="entrustingCaseDate"
        v-if="columns[7].visible" width="160" />
      <el-table-column label="退案日期" align="center" key="returnCaseDate" prop="returnCaseDate" v-if="columns[8].visible"
        width="160" />
      <el-table-column label="代还人姓名" align="center" key="agentName" prop="agentName" v-if="columns[9].visible"
        width="120" />
      <el-table-column label="代还原因" align="center" key="agentReason" prop="agentReason" v-if="columns[10].visible"
        width="140" />
      <el-table-column label="处理状态" align="center" key="approveStart" prop="approveStart" width="120"
        :formatter="row => handleStutasEnum[row.approveStart]" v-if="columns[11].visible" />
      <el-table-column label="处理时间" align="center" key="examineTime" prop="examineTime" v-if="columns[12].visible"
        width="160" />
      <el-table-column label="审核状态" width="140px" v-if="columns[13].visible && activeTab != 4" align="center">
        <template #default="{ row, $index }">
          <el-popover placement="bottom" :width="500" :ref="`popover-${$index}`" trigger="click">
            <template #reference>
              <el-button @click="showPopover(row)" type="text">
                {{ row.examineStateDesc }}
              </el-button>
            </template>
            <el-table :data="gridData">
              <el-table-column width="160" align="center" property="approveTime" label="处理时间"
                :formatter="row => row.approveTime || '--'" />
              <el-table-column width="100" align="center" property="userName" label="处理人"
                :formatter="row => row.userName || '--'" show-overflow-tooltip />
              <el-table-column width="100" align="center" property="approveStart"
                :formatter="row => handleStutasEnum[row.approveStart]" label="处理状态" />
              <el-table-column min-width="100" align="center" property="refuseReason"
                :formatter="row => row.refuseReason || '--'" label="原因" />
            </el-table>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="250" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.approveStart == 2 || row.approveStart == null"
            v-hasPermi="['assets:caseApprove:pass:agencyApply']" type="text" :disabled="loading"
            @click="handle(0, row)">
            通过
          </el-button>
          <el-button v-if="row.approveStart == 2 || row.approveStart == null"
            v-hasPermi="['assets:caseApprove:unpass:agencyApply']" type="text" :disabled="loading"
            @click="handle(1, row)">
            不通过
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
    <imagePreview ref="imagePreviewRef" v-show="false" :src="srcUrl" :width="20" :height="20" />

    <!-- 审核不通过 -->
    <el-dialog title="审核不通过" v-model="open" width="600px" :before-close="cancel" append-to-body
      :close-on-click-modal="false">
      <el-form :model="form" ref="formRef">
        <el-form-item label="审核原因" prop="failureReason">
          <el-input v-model="form.failureReason" type="textarea" maxlength="300" show-word-limit placeholder="请输入" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="subloading" @click="notPass">
            确定审核
          </el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup name="agencyApply">
import { selectDelegated, approveDelegatedNotPass, approveDelegatedPass, getBatchNums } from "@/api/assets/caseApprove/agencyApply.js";
import { checkPermi } from "@/utils/permission";
import { handleStutasEnum } from "@/utils/enum";
import { getTemplateType } from "@/api/system/dict/type.js";
import { getProceIndex } from "@/api/assets/caseApprove";

import {
  getHideConfig,
} from '@/api/rightBtn'
let tabTitle ='代还审批'
//全局数据
const { proxy } = getCurrentInstance();
const router = useRouter();
//表单配置信息
const showSearch = ref(false);
//表格配置数据
const loading = ref(false);
const total = ref(0);
const examineList = ref([
  { label: "已通过", value: 0 },
  { label: "未通过", value: 1 },
  { label: "待审核", value: 2 },
  { label: "审核中", value: 3 },
]);
const tabList = ref([
  { code: 2, info: '待处理' },
  { code: 0, info: '已同意' },
  { code: 1, info: '未同意' },
  { code: 'all', info: '全部' },
])
//表格数据
const caseList = ref([]);
const gridData = ref([]);
const batchs = ref([]);
const agentReasonOptions = ref([]); // 代还原因字典
const selectedArr = ref([]); //列表选中集合
const activeTab = ref(2);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 50,
    selectAll: false,
    caseId: undefined,
    clientName: undefined,
    clientIdNum: undefined,
    agentName: undefined,
    agentReasons: [],
    applicantName: undefined,
    entrustingCaseBatchNums: [],
    examineTime: [],
    applicationTime: [],
    entrustingCaseDate: [],
    returnCaseDate: [],
    examineStates: [],
  },
});
const { queryParams } = toRefs(data);
//多选列表
const examineStateList = ref([]);
//列显示/隐藏
const columns = ref([
  { key: 0, label: `案件ID`, visible: true, width: 80 },
  { key: 1, label: `委案批次号`, visible: true, width: 180 },
  { key: 2, label: `产品类型`, visible: true, width: 150 },
  { key: 3, label: `借款人`, visible: true, width: 150 },
  { key: 4, label: `证件号码`, visible: true, width: 180 },
  { key: 5, label: `申请人`, visible: true, width: 120 },
  { key: 6, label: `申请时间`, visible: true, width: 160 },
  { key: 7, label: `委案日期`, visible: true, width: 160 },
  { key: 8, label: `退案日期`, visible: true, width: 160 },
  { key: 9, label: `代还人姓名`, visible: true, width: 120 },
  { key: 10, label: `代还原因`, visible: true, width: 140 },
  { key: 11, label: `处理状态`, visible: true, width: 120 },
  { key: 12, label: `处理时间`, visible: true, width: 160 },
  { key: 13, label: `审核状态`, visible: true, width: 140 },
]);


onMounted(() => {
  getHideConfig({tabTitle}).then((res)=>{
    columns.value = columns.value.map(item => {
        return {
          ...item,
          visible: !res.data.valueList.includes(item.label)
        };
      });
  })
});
// 日期范围字段映射配置
const dateRangeMap = {
  examineTime: { start: 'examineStartTime', end: 'examineEndTime' },
  applicationTime: { start: 'applicationStartTime', end: 'applicationEndTime' },
  entrustingCaseDate: { start: 'entrustingCaseStartDate', end: 'entrustingCaseEndDate' },
  returnCaseDate: { start: 'returnCaseStartDate', end: 'returnCaseEndDate' }
};

// 处理日期范围字段的辅助函数
function formatDateRangeParams(params, isDelPage = false) {
  let reqForm = JSON.parse(JSON.stringify(params));

  // 处理日期范围字段
  Object.keys(dateRangeMap).forEach(key => {
    if (Array.isArray(reqForm[key]) && reqForm[key].length === 2) {
      reqForm[dateRangeMap[key].start] = reqForm[key][0];
      reqForm[dateRangeMap[key].end] = reqForm[key][1];
    }
    delete reqForm[key];
  });

  if (isDelPage) {
    delete reqForm.pageNum;
    delete reqForm.pageSize;
  }

  return reqForm;
}

//弹窗属性
const open = ref(false);
const form = ref({});
const subloading = ref(false);
const srcUrl = ref('');

//获取列表
function getList() {
  loading.value = true;

  // 使用辅助函数处理日期范围字段
  let reqForm = formatDateRangeParams(queryParams.value);

  // 处理approveState：根据activeTab设置（不修改queryParams，只在reqForm中处理）
  // 先删除可能从queryParams深拷贝过来的旧值
  delete reqForm.approveState;
  // 如果不是"全部"，则设置对应的状态值
  if (activeTab.value != "all") {
    reqForm.approveState = activeTab.value;
  }

  // 处理多选字段，保持数组格式，空数组则设为 undefined
  if (!reqForm.entrustingCaseBatchNums || reqForm.entrustingCaseBatchNums.length === 0) {
    reqForm.entrustingCaseBatchNums = undefined;
  }

  if (!reqForm.examineStates || reqForm.examineStates.length === 0) {
    reqForm.examineStates = undefined;
  }

  if (!reqForm.agentReasons || reqForm.agentReasons.length === 0) {
    reqForm.agentReasons = undefined;
  }
  delete reqForm.selectAll;
  selectDelegated(reqForm).then((res) => {
    caseList.value = res.rows;
    total.value = res.total;
  }).finally((err) => loading.value = false);
}
getList();

//获取批次号
function BatchList() {
  getBatchNums().then((res) => {
    batchs.value = res.data;
  });
}

//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 50,
    selectAll: false,
    caseId: undefined,
    clientName: undefined,
    clientIdNum: undefined,
    agentName: undefined,
    agentReasons: [],
    applicantName: undefined,
    entrustingCaseBatchNums: [],
    examineTime: [],
    applicationTime: [],
    entrustingCaseDate: [],
    returnCaseDate: [],
    examineStates: [],
  };
  examineStateList.value = []
  getList();
}

// 跳转案件详情
function toDetails(row) {
  const path = `/assets/caseManage-details/caseDetails/${row.caseId}`
  router.push({ path })
}


//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
}

//tab切换
function tabChange(tab) {
  // 确保activeTab已更新到最新值
  activeTab.value = tab.paneName;
  // 使用nextTick确保响应式更新完成
  nextTick(() => {
    getList();
  });
}

//气泡框展示
function showPopover(row) {
  let req = { applyId: row.id, code: 16 };
  getProceIndex(req).then((res) => {
    gridData.value = res.data;
  }).catch(() => {
    loading.value = false;
  });
}

//审核操作
function handle(type, row) {
  let req = { ids: row ? [row.id] : selectedArr.value.map(v => v.id) };
  if (queryParams.value.selectAll) {
    const queryParam = formatDateRangeParams(queryParams.value, false)
    // 添加approveState参数
    delete queryParam.approveState;
    if (activeTab.value != "all") {
      queryParam.approveState = activeTab.value;
    }
    req = { queryParam: JSON.parse(JSON.stringify(queryParam)), ids: [] }
  }
  req.allQuery = queryParams.value.selectAll
  req.approveStart = type;
  req.approveCode = 16;

  if (0 === type) {
    //通过
    const content = "此操作将通过选中的申请, 是否继续?"
    proxy.$modal.confirm(content).then(() => {
      loading.value = true;
      return approveDelegatedPass(req);
    })
      .then(() => {
        getList();
        proxy.$modal.msgSuccess("操作成功！");
      })
      .catch((err) => {
        loading.value = false;
      })
  } else {
    reset();
    Object.assign(form.value, req);
    open.value = true;
  }
}

//重置取消审核表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    reason: undefined,
  };
}

//取消审核不通过
function cancel() {
  if (subloading.value) return false
  reset();
  open.value = false;
}

//提交审核不通过
function notPass() {
  form.value.failureReason =
    form.value.failureReason == "" ? undefined : form.value.failureReason;
  subloading.value = true;
  form.value.approveCode = 16;
  // 如果存在queryParam，将approveStart复制到queryParam中
  if (form.value.queryParam) {
    form.value.queryParam.approveStart = form.value.approveStart;
  }
  approveDelegatedNotPass(form.value).then(() => {
    subloading.value = false;
    proxy.$modal.msgSuccess("操作成功！");
    getList();
    cancel();
  }).finally(() => {
    subloading.value = false;
  });
}

// 重新排序
function handleSortChange({ prop, order }) {
  const orderByObj = { repaymentMoney: 1 }
  const orderBy = orderByObj[prop];
  queryParams.value.sortOrder = proxy.orderEnum[order]
  queryParams.value.orderBy = orderBy;
  getList()
}

// 表格是否可以选择
function checkSelectable() {
  return !queryParams.value.selectAll
}
const caseNum = computed(() => {
  // 如果是搜索结果全选，显示总数；否则显示已选数量
  // 如果 total 为 0 但有选中数据，说明数据还在加载或有问题，fallback 到选中数量
  return queryParams.value.selectAll
    ? (total.value > 0 ? total.value : selectedArr.value.length)
    : selectedArr.value.length
})

getCount()
function getCount() {
  if (examineStateList.value.length > 0) {
    queryParams.value.examineStates = examineStateList.value;
  }
  nextTick(() => {
    loading.value = true
    let reqForm = formatDateRangeParams(queryParams.value, true)
    if (!queryParams.value.selectAll) {
      reqForm = { ids: selectedArr.value.map(item => item.id).join(',') }
    }
    // 处理approveState：根据activeTab设置（先删除可能存在的旧值）
    delete reqForm.approveState;
    // 如果不是"全部"，则设置对应的状态值
    if (activeTab.value != "all") {
      reqForm.approveState = activeTab.value;
    }
    reqForm.allQuery = queryParams.value.selectAll
    loading.value = false
  })
}
watch(() => selectedArr.value, () => {
  nextTick(() => {
    !loading.value && getCount()
  })
}, { deep: true })

function getAgentReasonOptions() {
  getTemplateType("dai_huan_yuan_yin").then((res) => {
    agentReasonOptions.value = res.data || [];
  });
}
getAgentReasonOptions()
</script>
<style lang="scss" scoped>
.h-50 {
  overflow: hidden;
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

.form-content {
  .el-form-item {
    width: 30% !important;
  }
}

.df-center {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
