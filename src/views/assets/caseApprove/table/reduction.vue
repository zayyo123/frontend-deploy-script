<template>
  <div>
    <el-form class="form-content h-50 mt20" :class="{ 'h-auto': showSearch }" :model="queryParams" ref="queryRef" inline
      label-width="120px">
      <el-form-item label="案件ID" prop="caseId">
        <el-input v-model="queryParams.caseId" placeholder="请输入案件ID，多个用英文逗号分隔" clearable
          style="width: 320px" @blur="handleCaseIdInput" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="姓名" prop="clientName">
        <el-input v-model="queryParams.clientName" placeholder="请输入姓名" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="合同号" prop="ycContractNo">
          <el-input v-model="queryParams.ycContractNo" placeholder="请输入合同号" clearable style="width: 320px"
            @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="证件号码" prop="clientIdcard">
        <el-input v-model="queryParams.clientIdcard" placeholder="请输入证件号码" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="批次号" prop="batchNum">
        <el-select v-model="queryParams.batchNum" placeholder="请输入或选择批次号" clearable filterable :reserve-keyword="false"
          @visible-change="BatchList" style="width: 320px">
          <el-option v-for="item in batchs" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="资产包名称" prop="packageNameList">
        <el-select v-model="packageNameList" @visible-change="getPackList" placeholder="请输入或选择资产包名称" clearable
          filterable :reserve-keyword="false" multiple collapse-tags collapse-tags-tooltip @change="changePackageName"
          style="width: 320px">
          <el-option v-for="item in backList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="申请人" prop="registrar">
        <el-input v-model="queryParams.registrar" placeholder="请输入申请人" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="处理时间" prop="approveTime">
        <el-date-picker v-model="queryParams.approveTime" style="width: 320px" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="申请时间" prop="createTime">
        <el-date-picker v-model="queryParams.createTime" style="width: 320px" value-format="YYYY-MM-DD" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="委案日期" prop="entrustingCaseDate">
        <el-date-picker v-model="queryParams.entrustingCaseDate" style="width: 320px" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="退案日期" prop="returnCaseDate">
        <el-date-picker v-model="queryParams.returnCaseDate" style="width: 320px" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="审批状态" prop="examineState">
        <el-select v-model="queryParams.examineState" multiple collapse-tags collapse-tags-tooltip
          placeholder="请输入或选择审核状态" clearable filterable :reserve-keyword="false" @visible-change="ExamineStates"
          style="width: 320px">
          <el-option v-for="item in ExamineOptions" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="委案批次号" prop="entrustingBatchNums">
        <el-select v-model="queryParams.entrustingBatchNums" multiple collapse-tags collapse-tags-tooltip
          placeholder="请输入或选择委案批次号" clearable filterable :reserve-keyword="false" style="width: 320px">
          <el-option v-for="item in entrusteNumOption" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="机构名称" prop="outsourcingTeamId">
        <el-select v-model="queryParams.outsourcingTeamId" multiple collapse-tags collapse-tags-tooltip
          placeholder="请选择机构名称" clearable filterable :reserve-keyword="false" style="width: 320px">
          <el-option-group v-for="group in teamOption" :key="group.label" :label="group.label">
            <el-option v-for="item in group.children" :key="item.label" :label="item.label" :value="item.id" />
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="减免方案" prop="recordType">
        <el-select style="width: 320px" v-model="queryParams.recordType" placeholder="请选择减免方案" clearable filterable>
          <el-option v-for="(v, i) in reductionWayEnum" :key="i" :label="v" :value="i" />
        </el-select>
      </el-form-item>
      <el-form-item label="减免申请原因" prop="reliefReason">
        <el-select style="width: 320px" v-model="queryParams.reliefReason" placeholder="请选择减免申请原因" clearable filterable>
          <el-option v-for="v in reasonOptions" :key="v" :label="v.info" :value="v.code" />
        </el-select>
      </el-form-item>
    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <div class="handle-div mt20 mb8">
      <div class="left">
        <el-button v-if="checkPermi(['assets:caseApprove:reductPass']) && activeTab == 2" type="success" plain
          :disabled="!selectedArr.length" @click="handle(1)">
          通过
        </el-button>
        <el-button v-if="checkPermi(['assets:caseApprove:reductNotpass']) && activeTab == 2" type="warning" plain
          :disabled="!selectedArr.length" @click="handle(0)">
          不通过
        </el-button>
        <el-button v-if="checkPermi(['assets:caseApprove:cancellation']) && activeTab == 0"
          type="primary" plain :disabled="!selectedArr.length" @click="handleCancellation()">
          作废
        </el-button>
      </div>
      <div class="right">
        <el-button :disabled="!selectedArr.length" icon="Download"
          v-if="checkPermi(['assets:caseApprove:reductDownload'])" @click="handleDownload()">导出</el-button>
      </div>
    </div>

    <div class="operation-revealing-area">
      <SelectedAll :dataList="dataList" v-model:selectedArr="selectedArr" v-model:allQuery="allQuery">
        <template #content>
          <div class="text-flex ml20">
            <span>案件量（件）：</span>
            <span class="text-danger">{{ proxy.formatAmountWithComma(statistics.caseNum || 0) }}</span>
          </div>
        </template>
      </SelectedAll>
      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" :tabTitle="tabTitle"></right-toolbar>
    </div>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="handleQuery">
      <el-tab-pane label="待处理" name="2" />
      <el-tab-pane label="已同意" name="0" />
      <el-tab-pane label="未同意" name="1" />
      <el-tab-pane label="已退案关闭" name="4" />
      <el-tab-pane label="减免已过期" name="7" />
      <el-tab-pane label="其他审批数据" name="8" v-if="isAdmin" />
      <el-tab-pane label="全部" name="全部" />
    </el-tabs>

    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" :selectable="checkSelectable" width="50" align="center" />
      <el-table-column label="案件ID" align="left" key="id" prop="id" v-if="columns[0].visible">
        <template #default="{ row }">
          <el-button type="text" v-if="row.button == 0" @click="toDetails(row)">{{ row.caseId }}</el-button>
          <span v-else>{{ row.caseId }}</span>
        </template>
      </el-table-column>
      <el-table-column label="合同号" align="center" key="packageName" prop="ycContractNo" width="160"
      v-if="columns[1].visible" />
      <el-table-column label="资产包名称" align="center" key="packageName" prop="packageName" width="160"
        v-if="columns[2].visible" />
      <el-table-column label="产品类型" prop="productName" align="center" width="160"  show-overflow-tooltip
      v-if="columns[3].visible"/>
      <el-table-column label="借款人" align="center" key="clientName" prop="clientName" show-overflow-tooltip
      v-if="columns[4].visible" />
      <el-table-column label="证件号码【户籍地】" align="center" key="clientIdcard" show-overflow-tooltip prop="clientIdcard"
        v-if="columns[5].visible" width="200">
        <template #default="{ row }">
          <div>{{ row.clientIdcard }}</div>
          <div class="table-text-ellipsis">
            {{ `【${row.clientCensusRegister || "--"}】` }}
          </div>
        </template>
      </el-table-column>
       <el-table-column label="机构名称" align="center" key="outsourcingTeamName"
        prop="outsourcingTeamName" width="160" v-if="columns[6].visible" />
      <el-table-column label="委案批次号" align="center" key="entrustingCaseBatchNum" width="180"
        prop="entrustingCaseBatchNum" v-if="columns[7].visible" />
      <el-table-column label="申请人" align="center" key="applicant" prop="applicant" v-if="columns[8].visible" />
      <el-table-column label="申请时间" align="center" key="applyDate" prop="applyDate" width="160"
        v-if="columns[9].visible" />
      <el-table-column label="委案日期" align="center" key="entrustingCaseDate" width="160" prop="entrustingCaseDate"
        v-if="columns[10].visible" />
      <el-table-column label="退案日期" align="center" key="returnCaseDate" width="160" prop="returnCaseDate"
        v-if="columns[11].visible" />
      <el-table-column label="委托金额" prop="yhDebtAmount" :formatter="row => numFilter(row.yhDebtAmount)"
        v-if="columns[12].visible" min-width="120" align="center" />
      <el-table-column label="债权总金额" prop="entrustMoney" :formatter="row => numFilter(row.entrustMoney)"
        v-if="columns[13].visible" min-width="120" align="center" />
      <el-table-column label="债权本金" prop="residualPrincipal" :formatter="row => numFilter(row.residualPrincipal)"
        v-if="columns[14].visible" min-width="120" align="center" />
      <el-table-column label="减免金额" prop="amountDeduction" :formatter="row => numFilter(row.amountDeduction)"
        v-if="columns[15].visible" min-width="120" align="center" />
      <el-table-column label="减免后应还金额" prop="amountAfterDeduction"
        :formatter="row => numFilter(row.amountAfterDeduction)" v-if="columns[16].visible" min-width="120"
        align="center" />
      <el-table-column label="减免方案" :formatter="row => reductionWayEnum[row.recordType]" v-if="columns[17].visible"
        min-width="140" align="center" show-overflow-tooltip />
      <el-table-column label="分期期数" prop="stagingNum" v-if="columns[18].visible" width="120" align="center" />
      <el-table-column label="减免后还款日" prop="afterReductionDate" v-if="columns[19].visible" width="120" align="center" />
      <el-table-column label="减免时效" prop="reliefValidity" v-if="columns[20].visible" width="120" align="center" />
      <el-table-column label="减免申请原因" prop="reliefReason" v-if="columns[21].visible" min-width="140" align="center"
        show-overflow-tooltip />
      <el-table-column label="备注" prop="reason" align="center" width="120" v-if="columns[22].visible" />
      <el-table-column label="处理状态" :formatter="row => handleStateEnum[row.approveStart]" v-if="columns[23].visible"
        width="120" align="center" />
      <el-table-column label="处理时间" prop="approveTime" v-if="columns[24].visible" width="160" align="center" />
      <el-table-column label="审核状态" v-if="columns[25].visible" width="120" align="center">
        <template #default="{ row, $index }">
          <ApprovalProgress :gridData="gridData" isSequence :key="$index">
            <template #default>
              <el-button type="text" @click="showPopover(row)">
                {{ row.state }}
              </el-button>
            </template>
          </ApprovalProgress>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" width="220px">
        <template #default="{ row }">
          <el-button type="text" class="mr15" @click="handleCheckDetails(row)">详情</el-button>
          <span v-if="row.state != '已退案关闭' && activeTab != 8">
            <el-button type="text" v-if="checkPermi(['assets:caseApprove:reductCheck'])" @click="openCheckalter(row)">
              查看凭证
            </el-button>
            <el-button type="text" :disabled="row.authority == 0"
              v-if="[null, 0, 2].includes(row.approveStart) && checkPermi(['assets:caseApprove:cancellation']) && activeTab != 2"
              @click="handleCancellation(row)">
              作废
            </el-button>
            <el-button type="text" :disabled="row.authority == 0"
              v-if="[null, 2].includes(row.approveStart) && checkPermi(['assets:caseApprove:reductPass'])"
              @click="handle(1, row)">
              通过
            </el-button>
            <el-button type="text" :disabled="row.authority == 0" v-if="
              [null, 2].includes(row.approveStart) && checkPermi(['assets:caseApprove:reductNotpass'])"
              @click="handle(0, row)">
              不通过
            </el-button>
          </span>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
    <!-- 审核不通过 -->
    <el-dialog title="审核不通过" v-model="open" width="600px" append-to-body :before-close="cancel"
      :close-on-click-modal="false">
      <el-form :model="form" ref="formRef">
        <el-form-item label="审核原因" prop="reason">
          <el-input v-model="form.reason" type="textarea" show-word-limit maxlength="300" placeholder="请输入" />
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
    
    <!-- 案件不通过信息 -->
    <ToolTipBoxDialog ref="toolTipBoxDialogRef" align="right" confirmText="不通过" @submit="setUnpass" @cancel="getList" />
    <CancellationReuction ref="cancellationReuctionRef" :getList="getList" />
    <PassReuction ref="PassReuctionRef" :getList="getList" />
    <ReductionDetails ref="ReductionDetailsRef" @getList="getList" />
    <!-- 查看凭证 -->
    <ReductionPreviewFile ref="ReductionPreviewFileRef" />
  </div>
</template>

<script setup>
import {
  reductionList,
  reductionnotPass,
  reductionDetermine,
} from "@/api/assets/caseApprove/reduction";
import {
  getHideConfig,
} from '@/api/rightBtn'
import { getProceIndex } from "@/api/assets/caseApprove";
import { getPackName } from "@/api/assets/asset/asset";
import { checkPermi } from "@/utils/permission";
import { numFilter } from "@/utils/common";
import { getTeamTree } from "@/api/team/team";
import { getReductionReasonApi } from "@/api/options";
import CancellationReuction from '../dialog/cancellationReuction';
import PassReuction from '../dialog/passReuction';
import { getBatchNums, getEntrustingCaseBatchNums } from "@/api/assets/casemanage";
import { getExamineStates } from "@/api/assets/caseApprove/allocated";
import ReductionDetails from '@/components/reductionDetails/index';
import ReductionPreviewFile from "@/components/reductionPreviewFile";
import { approveStatusEnum, approveStateEnum, handleStateEnum, reductionWayEnum } from "@/utils/enum";
const store = useStore()

const router = useRouter()
const props = defineProps({
  code: { type: [String, Number] },
});
let tabTitle ='减免审批'
const batchs = ref([]);
const ExamineOptions = ref([]);
const entrusteNumOption = ref([]);
const teamOption = ref([]);
const backList = ref([]);
const packageNameList = ref([]);
const emit = defineEmits();
const { proxy } = getCurrentInstance();
const allQuery = ref(false);
const gridData = ref([]);
const showSearch = ref(false);
const selectedArr = ref([]);
const statistics = ref({
  caseNum: 0,
});
const activeTab = ref("2");
const dataList = ref([]);
const loading = ref(false);
const reasonOptions = ref([])
const open = ref(false);
const form = ref({});
const subloading = ref(false);
const queryForm = ref({})
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});
const rangFields = ["approveTime", "createTime", "entrustingCaseDate", "returnCaseDate"]; //范围字段
const total = ref(0)
//列显示/隐藏
const columns = ref([
  { "key": 0, "label": "案件ID", "visible": true },
  { "key": 1, "label": "合同号", "visible": true },
  { "key": 2, "label": "资产包名称", "visible": true },
  { "key": 3, "label": "产品类型", "visible": true },
  { "key": 4, "label": "借款人", "visible": true },
  { "key": 5, "label": "证件号码【户籍地】", "visible": true },
  { "key": 6, "label": "机构名称", "visible": true },
  { "key": 7, "label": "委案批次号", "visible": true },
  { "key": 8, "label": "申请人", "visible": true },
  { "key": 9, "label": "申请时间", "visible": true },
  { "key": 10, "label": "委案日期", "visible": true },
  { "key": 11, "label": "退案日期", "visible": true },
  { "key": 12, "label": "委托金额", "visible": true },
  { "key": 13, "label": "债权总金额", "visible": true },
  { "key": 14, "label": "债权本金", "visible": true },
  { "key": 15, "label": "减免金额", "visible": true },
  { "key": 16, "label": "减免后应还金额", "visible": true },
  { "key": 17, "label": "减免方案", "visible": true },
  { "key": 18, "label": "分期期数", "visible": true },
  { "key": 19, "label": "减免后还款日", "visible": true },
  { "key": 20, "label": "减免时效", "visible": true },
  { "key": 21, "label": "减免申请原因", "visible": true },
  { "key": 22, "label": "备注", "visible": true },
  { "key": 23, "label": "处理状态", "visible": true },
  { "key": 24, "label": "处理时间", "visible": true },
  { "key": 25, "label": "审核状态", "visible": true },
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

// 处理案件ID输入，自动转换中文逗号为英文逗号
function handleCaseIdInput() {
  if (queryParams.value.caseId) {
    // 将中文逗号转换为英文逗号
    queryParams.value.caseId = queryParams.value.caseId.replace(/，/g, ',');
    // 去除多余的空格
    queryParams.value.caseId = queryParams.value.caseId.replace(/\s*,\s*/g, ',').trim();
  }
}

//获取列表
getList()
function getList() {
  const reqForm = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields)));
  if (reqForm.examineState) {
    reqForm.examineState = String(reqForm.examineState)
  }
  reqForm.entrustingBatchNums = reqForm.entrustingBatchNums ? String(reqForm.entrustingBatchNums) : ''
  if (reqForm.outsourcingTeamId) {
    reqForm.outsourcingTeamId = reqForm.outsourcingTeamId.map(item => item.split(':')[1])
    reqForm.outsourcingTeamId = String(reqForm.outsourcingTeamId)
  }
  reqForm.packageNameList = packageNameList.value.length > 0 ? String(packageNameList.value) : ''
  reqForm.approveState = activeTab.value == "全部" ? undefined : activeTab.value;

  // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
  if (reqForm.caseId) {
    reqForm.caseIdsArr = reqForm.caseId.split(',').filter(id => id.trim()).join(',');
    delete reqForm.caseId;
  }

  queryForm.value = reqForm
  loading.value = true;
  reductionList(reqForm).then((res) => {
    dataList.value = res.rows;
    total.value = res.total
  }).finally(() => loading.value = false);
}
//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  nextTick(() => getList())
}

//重置
function resetQuery() {
  queryParams.value = {
    pageNum: 1,
    pageSize: 10
  }
  packageNameList.value = []
  handleQuery();
}

function handleCheckDetails(row) {
  const reqForm = { id: row.id }
  proxy.$refs['ReductionDetailsRef'].openDialog(reqForm)
}
function handleCancellation(row) {
  let data = { allQuery: false, ids: row ? [row.id] : selectedArr.value.map(item => item.id) }
  if (!row && allQuery.value) {
    data = { allQuery: true, queryParam: queryForm.value }
  }
  data.passType = 0
  proxy.$refs['cancellationReuctionRef'].openDialog(data)
}

//获取审核状态下拉
function ExamineStates(val) {
  if (!val) return;
  getExamineStates().then((res) => {
    ExamineOptions.value = res.data;
  })
}
// 获取委案批次号
getEntrustingCaseBatchNumsFunc()
function getEntrustingCaseBatchNumsFunc() {
  getEntrustingCaseBatchNums().then((res) => {
    entrusteNumOption.value = res.data;
  })
}
// 获取机构
getTeamTree().then((res) => {
  teamOption.value = res.data;
})
//获取资产包
function getPackList() {
  getPackName().then((res) => {
    backList.value = res.data;
  });
}
//获取批次号
function BatchList(val) {
  if (!val) return;
  getBatchNums().then((res) => {
    batchs.value = res.data;
  })
}
// 跳转详情
function toDetails(row) {
  const path = `/assets/caseManage-details/caseDetails/${row.caseId}`
  router.push({ path })
}

//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
  if(!allQuery.value){
    statistics.value.caseNum = selection.length;
  }else{
    statistics.value.caseNum = total.value;
  }
}

// 监听allQuery变化，处理从搜索结果全选切换到本页选中的统计显示
watch(allQuery, (newVal, oldVal) => {
  if (oldVal === true && newVal === false) {
    const currentPageIds = dataList.value.map(item => item.id);
    const currentPageSelection = selectedArr.value.filter(item => currentPageIds.includes(item.id));
    statistics.value.caseNum = currentPageSelection.length;
  }
});

//气泡框展示
function showPopover(row) {
  let req = { applyId: row.id, code: props.code };
  getProceIndex(req).then((res) => {
    gridData.value = res.data;
  })
}

//表格行能否选择
function checkSelectable() {
  return !allQuery.value;
}

// 导出
function handleDownload() {
  let reqForm = JSON.parse(JSON.stringify(queryForm.value));
  reqForm.allQuery = allQuery.value
  delete reqForm.pageNum
  delete reqForm.pageSize
  reqForm.approveState = activeTab.value == "全部" ? undefined : activeTab.value;
  
  // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
  if (reqForm.caseId) {
    reqForm.caseIdsArr = reqForm.caseId.split(',').filter(id => id.trim()).join(',');
    delete reqForm.caseId;
  }
  
  if (!reqForm.allQuery) {
    reqForm = { ids: selectedArr.value.map(item => item.id), allQuery: false }
  }
  reqForm.approveState = activeTab.value == "全部" ? undefined : activeTab.value;
  proxy.downloadforjson('/caseManage/approve/reduction/exportReduction', reqForm, `减免审批列表_${+new Date()}.xlsx`)
}
//查看凭证
function openCheckalter(row) {
  proxy.$refs['ReductionPreviewFileRef'].openDialog({ ...row, id: row.id })
}

// 文件下载
function downloadFile(url, name) {
  fetch(url, {
    method: "get",
    mode: "cors",
  })
    .then((response) => response.blob())
    .then((res) => {
      const blob = new Blob([res]);
      const downloadUrl = window.URL.createObjectURL(blob);
      //word文档为msword,pdf文档为pdf
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(downloadUrl);
    })
    .catch((error) => {
      window.open(url + `?attname=${name}`, "_blank");
    });
}

// 获取减免原因下拉
getReductionReasonFun()
function getReductionReasonFun() {
  getReductionReasonApi().then(res => {
    reasonOptions.value = res.data
  })
}
//审核操作
function handle(type, row) {
  let req = { queryParam: { allQuery: false }, allQuery: false };
  let caseInfo = row
  if (row) {
    //操作栏
    req.ids = [row.id];
  } else {
    if (!allQuery.value) {
      req = { ids: selectedArr.value.map(item => item.id), allQuery: false }
      if (selectedArr.value.length == 1) {
        caseInfo = selectedArr.value[0]
      }
    } else {
      req.queryParam = JSON.parse(JSON.stringify(queryForm.value));
      req.queryParam.pageNum = undefined;
      req.queryParam.pageSize = undefined;
      req.queryParam.allQuery = true
    }
  }

  if (type) {
    req.approveState = activeTab.value == "全部" ? undefined : activeTab.value;
    reductionDetermine(req).then((res) => {
      if (res.data.state == 0) {
        proxy.$refs["PassReuctionRef"]?.openDialog(req, caseInfo);
      } else {
        const tipMsg = "催员在申请减免时，资管业务人员审批未及时，退案后再审批，将会出现减免金额数据出现异常，请点击不通过进行处理"
        proxy.$refs["toolTipBoxDialogRef"].opendialog({ tipMsg, params: res.data?.dataList ?? [] });
      }
    });
  } else {
    reset();
    req.approveState = activeTab.value == "全部" ? undefined : activeTab.value;
    Object.assign(form.value, req);
    open.value = true;
  }
}

//重置取消审核表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {};
}

//取消审核不通过
function cancel() {
  reset();
  loading.value = false;
  open.value = false;
}

//提交审核不通过
function notPass() {
  form.value.reason = form.value.reason == "" ? undefined : form.value.reason;
  subloading.value = true;
  reductionnotPass(form.value).then(() => {
    proxy.$modal.msgSuccess("操作成功！");
    cancel();
    getList()
  }).finally(() => subloading.value = false);
}

const isAdmin = computed(() => store.getters.isAdmin)
defineExpose({ getList, });
</script>

<style lang="scss" scoped>
.handle-div {
  display: flex;

  div {
    flex: 1;
  }

  .right {
    text-align: right;
  }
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

:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}

.iframe {
  min-height: 65vh;
  width: 100%;
}

.left-span {
  position: absolute;
  top: 50%;
  left: 10px;
  text-align: center;
  width: 50px;
  height: 50px;
  padding: 5px;
  border-radius: 50%;
  background-color: #cccccc;
}

.right-span {
  position: absolute;
  top: 50%;
  right: 10px;
  text-align: center;
  width: 50px;
  height: 50px;
  padding: 5px;
  border-radius: 50%;
  background-color: #cccccc;
}

.left-span:hover,
.right-span:hover {
  background-color: #dedede;
}
</style>
