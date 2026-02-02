<template>
  <!-- 代还审批 -->
  <div>
    <el-form class="form-content h-50 mt20" :class="{ 'h-auto': showSearch }" :model="queryParams"
      label-position="right" :label-width="120" ref="queryRef" :inline="true">
      <el-form-item label="案件ID" prop="caseId">
        <el-input style="width: 336px" v-model="queryParams.caseId" placeholder="请输入案件ID" clearable
          @keyup.enter="antiShake(handleQuery)" />
      </el-form-item>
      <el-form-item label="姓名" prop="clientName">
        <el-input style="width: 336px" v-model="queryParams.clientName" placeholder="请输入姓名" clearable
          @keyup.enter="antiShake(handleQuery)" />
      </el-form-item>
      <el-form-item label="证件号码" prop="clientIdNum">
        <el-input style="width: 336px" v-model="queryParams.clientIdNum" placeholder="请输入证件号码" clearable
          @keyup.enter="antiShake(handleQuery)" />
      </el-form-item>
      <el-form-item label="代还人姓名" prop="agentName">
        <el-input style="width: 336px" v-model="queryParams.agentName" placeholder="请输入代还人姓名" clearable
          @keyup.enter="antiShake(handleQuery)" />
      </el-form-item>

      <el-form-item label="代还原因" prop="agentReason">
        <el-select style="width: 336px" v-model="queryParams.agentReason" placeholder="请选择代还原因" clearable filterable
          :reserve-keyword="false" multiple collapse-tags collapse-tags-tooltip>
          <el-option v-for="item in agentReasonOptions" :key="item.dictValue" :label="item.dictLabel"
            :value="item.dictValue" />
        </el-select>
      </el-form-item>

      <el-form-item label="委案批次号" prop="entrustingCaseBatchNum">
        <el-select style="width: 336px" v-model="queryParams.entrustingCaseBatchNum" placeholder="请输入或选择委案批次号" clearable
          filterable :reserve-keyword="false" multiple collapse-tags collapse-tags-tooltip @focus="BatchList">
          <el-option v-for="item in batchs" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>

      <el-form-item label="申请人" prop="applicantName">
        <el-input style="width: 336px" v-model="queryParams.applicantName" placeholder="请输入申请人" clearable
          @keyup.enter="antiShake(handleQuery)" />
      </el-form-item>
      <el-form-item label="还款日所属账龄" prop="repayAgeingList">
        <el-select style="width: 336px" v-model="queryParams.repayAgeingList" placeholder="请选择还款日所属账龄" clearable
          filterable :reserve-keyword="false" multiple collapse-tags collapse-tags-tooltip>
          <el-option v-for="item in repayAgeingList" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="处理时间" style="width: 336px">
        <el-date-picker style="width: 336px" v-model="queryParams.examineTime" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="申请时间" style="width: 336px">
        <el-date-picker style="width: 336px" v-model="queryParams.applicationTime" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="委案日期" style="width: 336px">
        <el-date-picker style="width: 336px" v-model="queryParams.entrustingCaseDate" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="退案日期" style="width: 336px">
        <el-date-picker style="width: 336px" v-model="queryParams.returnCaseDate" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="审核状态" prop="examineState">
        <el-select style="width: 336px" v-model="queryParams.examineState" placeholder="请选择审核状态" clearable filterable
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
      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
    </el-row>

    <div class="handle-div mt20 mb10">
      <el-button v-if="activeTab === '2' && checkPermi([`assets:caseApprove:pass:agencyApply`])" type="primary" plain
        :disabled="loading || selectedArr.length == 0" @click="handle(0)">通过</el-button>
      <el-button v-if="activeTab === '2' && checkPermi([`assets:caseApprove:unpass:agencyApply`])" type="primary" plain
        :disabled="loading || selectedArr.length == 0" @click="handle(1)">不通过</el-button>
    </div>
    <selectedAll ref="selectedAllRef" v-model:allQuery="queryParams.selectAll" :selectedArr="selectedArr"
      :dataList="caseList">
      <template #content>
        <span class="case-data-list">
          <span>还款总金额：<i class="danger">{{ totalRepayment }}</i></span>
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
          <div class="df-center">
            <el-tooltip v-if="row.labelContent" placement="top">
              <template #content>{{ row.labelContent }}</template>
              <case-label class="ml5" v-if="row.label && row.label != 7" :code="row.label" />
            </el-tooltip>
            <el-button type="text" v-if="row.button == 1" @click="toDetails(row, $index)">
              {{ row.caseId }}</el-button>
            <span v-if="row.button == 0">{{ row.caseId }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="委案批次号" width="180" align="center" key="entrustingCaseBatchNum"
        prop="entrustingCaseBatchNum" v-if="columns[1].visible" />
      <el-table-column label="产品类型" align="center" key="productName" prop="productName" v-if="columns[2].visible" />
      <el-table-column label="借款人" align="center" key="clientName" prop="clientName" v-if="columns[3].visible" />
      <el-table-column label="证件号码" align="center" key="clientIdcard" prop="clientIdcard" v-if="columns[4].visible"
        width="180" />
      <el-table-column label="申请人" align="center" prop="registrar" key="registrar" v-if="columns[5].visible" />
      <el-table-column label="申请时间" align="center" prop="createTime" key="createTime" v-if="columns[6].visible"
        width="160" />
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
      <el-table-column label="处理时间" align="center" key="updateTime" prop="updateTime" v-if="columns[12].visible"
        width="160" />
      <el-table-column label="审核状态" width="140px" v-if="columns[13].visible && activeTab != 4" align="center">
        <template #default="{ row, $index }">
          <el-popover placement="bottom" :width="500" :ref="`popover-${$index}`" trigger="click">
            <template #reference>
              <el-button @click="showPopover(row)" type="text">
                {{ row.examineState }}
              </el-button>
            </template>
            <el-table :data="gridData">
              <el-table-column width="160" align="center" property="approveTime" label="处理时间" />
              <el-table-column width="100" align="center" property="reviewer" label="处理人"
                :formatter="row => row.reviewer || '--'" show-overflow-tooltip />
              <el-table-column width="100" align="center" property="approveStart"
                :formatter="row => handleStutasEnum[row.approveStart]" label="处理状态" />
              <el-table-column min-width="100" align="center" property="refuseReason" :formatter="reasonFor"
                label="原因" />
            </el-table>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="250" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.approveStart == 2 && activeTab != 4" v-hasPermi="['case:aduit:pass:agencyApply']"
            type="text" :disabled="loading" @click="handle(0, row)">
            通过
          </el-button>
          <el-button v-if="row.approveStart == 2 && activeTab != 4" v-hasPermi="['case:aduit:unpass:agencyApply']"
            type="text" :disabled="loading" @click="handle(1, row)">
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
<script setup name="Aduit">
import {
  agencyApplyList,
  agencyApplyPass,
  agencyApplyNotPass,
  selectApproveProceOne,
  getCaseCount
} from "@/api/assets/caseApprove/agencyApply";
import { getRepayAgeingOption } from "@/api/assets/caseApprove/payment";
import { getBatchNums, getTemplateType } from "@/api/common/common";
import { checkPermi } from "@/utils/permission";
import { formatParamsQuery } from "@/utils/common";
import { handleStutasEnum } from "@/utils/enum";

//全局数据
const { proxy } = getCurrentInstance();
const router = useRouter();
const totalRepayment = ref(0)
//表单配置信息
const showSearch = ref(false);
//表格配置数据
const loading = ref(false);
const total = ref(0);
const examineList = ref([
  { label: "已通过", value: "已通过" },
  { label: "未通过", value: "未通过" },
  { label: "待审核", value: "待审核" },
  { label: "审核中", value: "审核中" },
]);
const repayAgeingList = ref([]);
const tabList = ref([
  { code: '2', info: '待处理' },
  { code: '0', info: '已同意' },
  { code: '1', info: '未同意' },
  { code: 'all', info: '全部' },
])
//表格数据
const caseList = ref([]);
const gridData = ref([]);
const batchs = ref([]);
const agentReasonOptions = ref([]); // 代还原因字典
const selectedArr = ref([]); //列表选中集合
const activeTab = ref("2");
const radioType = ref("0");
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 50,
    selectAll: false,
    caseId: undefined,
    clientName: undefined,
    clientIdNum: undefined,
    agentName: undefined,
    agentReason: [],
    applicantName: undefined,
    entrustingCaseBatchNum: [],
    examineTime: [],
    applicationTime: [],
    entrustingCaseDate: [],
    returnCaseDate: [],
    examineState: [],
    repayAgeingList: [],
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
const rangfiles = [
  "examineTime",
  "applicationTime",
  "entrustingCaseDate",
  "returnCaseDate",
];
//弹窗属性
const open = ref(false);
const form = ref({});
const subloading = ref(false);
const srcUrl = ref('');

//获取列表
function getList() {
  loading.value = true;

  // 处理日期范围字段，将数组转换为开始和结束时间
  let reqForm = { ...queryParams.value };

  // 处理 examineTime - 处理时间
  if (reqForm.examineTime && reqForm.examineTime.length === 2) {
    reqForm.examineStartTime = reqForm.examineTime[0];
    reqForm.examineEndTime = reqForm.examineTime[1];
  }
  delete reqForm.examineTime;

  // 处理 applicationTime - 申请时间
  if (reqForm.applicationTime && reqForm.applicationTime.length === 2) {
    reqForm.applicationStartTime = reqForm.applicationTime[0];
    reqForm.applicationEntTime = reqForm.applicationTime[1];
  }
  delete reqForm.applicationTime;

  // 处理 entrustingCaseDate - 委案日期
  if (reqForm.entrustingCaseDate && reqForm.entrustingCaseDate.length === 2) {
    reqForm.entrustingCaseStartDate = reqForm.entrustingCaseDate[0];
    reqForm.entrustingCaseEndDate = reqForm.entrustingCaseDate[1];
  }
  delete reqForm.entrustingCaseDate;

  // 处理 returnCaseDate - 退案日期
  if (reqForm.returnCaseDate && reqForm.returnCaseDate.length === 2) {
    reqForm.returnCaseStartDate = reqForm.returnCaseDate[0];
    reqForm.returnCaseEndDate = reqForm.returnCaseDate[1];
  }
  delete reqForm.returnCaseDate;

  // 设置审核状态
  reqForm.approveState = activeTab.value == "all" ? undefined : activeTab.value;

  // 多选字段按逗号拼接
  if (Array.isArray(reqForm.agentReason) && reqForm.agentReason.length > 0) {
    reqForm.agentReason = reqForm.agentReason.join(',');
  } else {
    reqForm.agentReason = undefined;
  }

  if (Array.isArray(reqForm.entrustingCaseBatchNum) && reqForm.entrustingCaseBatchNum.length > 0) {
    reqForm.entrustingCaseBatchNum = reqForm.entrustingCaseBatchNum.join(',');
  } else {
    reqForm.entrustingCaseBatchNum = undefined;
  }

  if (Array.isArray(reqForm.examineState) && reqForm.examineState.length > 0) {
    reqForm.examineState = reqForm.examineState.join(',');
  } else {
    reqForm.examineState = undefined;
  }

  // 删除不需要的字段
  delete reqForm.repayAgeingList;

  reqForm = formatParamsQuery(reqForm);

  agencyApplyList(reqForm).then((res) => {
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
    agentReason: [],
    applicantName: undefined,
    entrustingCaseBatchNum: [],
    examineTime: [],
    applicationTime: [],
    entrustingCaseDate: [],
    returnCaseDate: [],
    examineState: [],
    repayAgeingList: [],
  };
  examineStateList.value = []
  getList();
}

//跳转案件详情
function toDetails(row, index) {
  const caseId = row.caseId

  // 处理日期范围字段
  let queryChange = { ...queryParams.value };

  if (queryChange.examineTime && queryChange.examineTime.length === 2) {
    queryChange.examineStartTime = queryChange.examineTime[0];
    queryChange.examineEndTime = queryChange.examineTime[1];
  }
  delete queryChange.examineTime;

  if (queryChange.applicationTime && queryChange.applicationTime.length === 2) {
    queryChange.applicationStartTime = queryChange.applicationTime[0];
    queryChange.applicationEntTime = queryChange.applicationTime[1];
  }
  delete queryChange.applicationTime;

  if (queryChange.entrustingCaseDate && queryChange.entrustingCaseDate.length === 2) {
    queryChange.entrustingCaseStartDate = queryChange.entrustingCaseDate[0];
    queryChange.entrustingCaseEndDate = queryChange.entrustingCaseDate[1];
  }
  delete queryChange.entrustingCaseDate;

  if (queryChange.returnCaseDate && queryChange.returnCaseDate.length === 2) {
    queryChange.returnCaseStartDate = queryChange.returnCaseDate[0];
    queryChange.returnCaseEndDate = queryChange.returnCaseDate[1];
  }
  delete queryChange.returnCaseDate;

  queryChange = formatParamsQuery(queryChange);
  queryChange.pageNum = (queryChange.pageNum - 1) * queryChange.pageSize + index + 1;
  queryChange.pageSize = 1;

  let searchInfo = { query: queryChange, type: "caseAudit", };
  localStorage.setItem(`searchInfo/${caseId}`, JSON.stringify(searchInfo));
  router.push({ path: `/case/aduit-detail/aduitDetails/${caseId}`, query: { caseState: row.caseState } });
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
function tabChange() {
  getList();
}

//气泡框展示
function showPopover(row) {
  let req = { applyId: row.applyIds };
  selectApproveProceOne(req).then((res) => {
    gridData.value = res.data;
  }).catch(() => {
    loading.value = false;
  });
}

//通过原因
function reasonFor(row) {
  return row.refuseReason ? row.refuseReason : `--`;
}

//审核操作
function handle(type, row) {
  let req = { ids: row ? [row.applyIds] : selectedArr.value.map(v => v.applyIds) };
  if (queryParams.value.selectAll) {
    // 处理日期范围字段
    let queryParam = { ...queryParams.value };

    if (queryParam.examineTime && queryParam.examineTime.length === 2) {
      queryParam.examineStartTime = queryParam.examineTime[0];
      queryParam.examineEndTime = queryParam.examineTime[1];
    }
    delete queryParam.examineTime;

    if (queryParam.applicationTime && queryParam.applicationTime.length === 2) {
      queryParam.applicationStartTime = queryParam.applicationTime[0];
      queryParam.applicationEntTime = queryParam.applicationTime[1];
    }
    delete queryParam.applicationTime;

    if (queryParam.entrustingCaseDate && queryParam.entrustingCaseDate.length === 2) {
      queryParam.entrustingCaseStartDate = queryParam.entrustingCaseDate[0];
      queryParam.entrustingCaseEndDate = queryParam.entrustingCaseDate[1];
    }
    delete queryParam.entrustingCaseDate;

    if (queryParam.returnCaseDate && queryParam.returnCaseDate.length === 2) {
      queryParam.returnCaseStartDate = queryParam.returnCaseDate[0];
      queryParam.returnCaseEndDate = queryParam.returnCaseDate[1];
    }
    delete queryParam.returnCaseDate;

    queryParam.approveState = activeTab.value == "all" ? undefined : activeTab.value;
    queryParam = formatParamsQuery(queryParam, true);
    req = { queryParam: JSON.parse(JSON.stringify(queryParam)), ids: [] }
  }
  req.selectAll = queryParams.value.selectAll
  req.approveStart = type;
  if (0 === type) {
    //通过
    const content = "此操作将通过选中的申请, 是否继续?"
    proxy.$modal.confirm(content).then(() => {
      loading.value = true;
      return agencyApplyPass(req);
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
  agencyApplyNotPass(form.value).then(() => {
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
  return !proxy.$refs['selectedAllRef']?.isAll
}
const caseNum = computed(() => {
  return proxy.$refs['selectedAllRef']?.isAll ? total.value : selectedArr.value.length
})

getCount()
function getCount() {
  if (examineStateList.value.length > 0) {
    queryParams.value.examineState = examineStateList.value.toString();
  }
  nextTick(() => {
    loading.value = true
    let reqForm = { ...queryParams.value };

    if (!proxy.$refs['selectedAllRef']?.isAll) {
      reqForm = { ids: selectedArr.value.map(item => item.applyIds).join(',') }
    } else {
      // 处理日期范围字段
      if (reqForm.examineTime && reqForm.examineTime.length === 2) {
        reqForm.examineStartTime = reqForm.examineTime[0];
        reqForm.examineEndTime = reqForm.examineTime[1];
      }
      delete reqForm.examineTime;

      if (reqForm.applicationTime && reqForm.applicationTime.length === 2) {
        reqForm.applicationStartTime = reqForm.applicationTime[0];
        reqForm.applicationEntTime = reqForm.applicationTime[1];
      }
      delete reqForm.applicationTime;

      if (reqForm.entrustingCaseDate && reqForm.entrustingCaseDate.length === 2) {
        reqForm.entrustingCaseStartDate = reqForm.entrustingCaseDate[0];
        reqForm.entrustingCaseEndDate = reqForm.entrustingCaseDate[1];
      }
      delete reqForm.entrustingCaseDate;

      if (reqForm.returnCaseDate && reqForm.returnCaseDate.length === 2) {
        reqForm.returnCaseStartDate = reqForm.returnCaseDate[0];
        reqForm.returnCaseEndDate = reqForm.returnCaseDate[1];
      }
      delete reqForm.returnCaseDate;
    }

    reqForm.approveState = activeTab.value == "all" ? undefined : activeTab.value;
    reqForm.selectAll = proxy.$refs['selectedAllRef']?.isAll
    delete reqForm.pageNum
    delete reqForm.pageSize
    getCaseCount(reqForm).then(res => {
      totalRepayment.value = res.data.totalRepaymentMoney
    }).finally(() => loading.value = false)
  })
}
watch(() => selectedArr.value, () => {
  nextTick(() => {
    !loading.value && getCount()
  })
}, { deep: true })

function getRepayAgeingOptions() {
  getRepayAgeingOption().then((res) => {
    repayAgeingList.value = res.data
  })
}

getRepayAgeingOptions()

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
