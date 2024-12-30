<template>
  <div>
    <el-form class="form-content h-50 mt20" :class="{ 'h-auto': showSearch }" :model="queryParams" ref="queryRef" inline
      label-width="82px">
      <el-form-item label="案件ID" prop="caseId">
        <el-input v-model="queryParams.caseId" onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')" placeholder="请输入案件ID" clearable
          style="width: 240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="姓名" prop="clientName">
        <el-input v-model="queryParams.clientName" placeholder="请输入姓名" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="证件号码" prop="clientIdcard">
        <el-input v-model="queryParams.clientIdcard" placeholder="请输入证件号码" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="批次号" prop="batchNum">
        <el-select v-model="queryParams.batchNum" placeholder="请输入或选择批次号" clearable filterable :reserve-keyword="false"
          @visible-change="BatchList" style="width: 240px">
          <el-option v-for="item in batchs" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="资产包名称" prop="packageNameList">
        <el-select v-model="packageNameList" @visible-change="getPackList" placeholder="请输入或选择资产包名称" clearable
          filterable :reserve-keyword="false" multiple collapse-tags collapse-tags-tooltip @change="changePackageName"
          style="width: 240px">
          <el-option v-for="item in backList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="申请人" prop="registrar">
        <el-input v-model="queryParams.registrar" placeholder="请输入申请人" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="处理时间" prop="approveTime">
        <el-date-picker v-model="queryParams.approveTime" style="width: 240px" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="申请时间" prop="createTime">
        <el-date-picker v-model="queryParams.createTime" style="width: 240px" value-format="YYYY-MM-DD" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="委案日期" prop="entrustingCaseDate">
        <el-date-picker v-model="queryParams.entrustingCaseDate" style="width: 240px" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="退案日期" prop="returnCaseDate">
        <el-date-picker v-model="queryParams.returnCaseDate" style="width: 240px" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="审批状态" prop="examineState">
        <el-select v-model="queryParams.examineState" multiple collapse-tags collapse-tags-tooltip
          placeholder="请输入或选择审核状态" clearable filterable :reserve-keyword="false" @visible-change="ExamineStates"
          style="width: 240px">
          <el-option v-for="item in ExamineOptions" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="委案批次号" prop="entrustingBatchNums">
        <el-select v-model="queryParams.entrustingBatchNums" multiple collapse-tags collapse-tags-tooltip
          placeholder="请输入或选择委案批次号" clearable filterable :reserve-keyword="false" style="width: 240px">
          <el-option v-for="item in entrusteNumOption" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="机构名称" prop="outsourcingTeamId">
        <el-select v-model="queryParams.outsourcingTeamId" multiple collapse-tags collapse-tags-tooltip
          placeholder="请选择机构名称" clearable filterable :reserve-keyword="false" style="width: 240px">
          <el-option-group v-for="group in teamOption" :key="group.label" :label="group.label">
            <el-option v-for="item in group.children" :key="item.label" :label="item.label" :value="item.id" />
          </el-option-group>
        </el-select>
      </el-form-item>
    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <div class="handle-div mt20 mb8">
      <div class="left" v-if="activeTab == 2">
        <el-button v-if="checkPermi(['assets:caseApprove:reductPass'])" type="success" plain
          :disabled="single || single" @click="handle(1)">
          通过
        </el-button>
        <el-button v-if="checkPermi(['assets:caseApprove:reductNotpass'])" type="warning" plain
          :disabled="single || single" @click="handle(0)">
          不通过
        </el-button>
      </div>
      <div class="right">
        <el-button :disabled="single || loading" icon="Download"
          v-if="checkPermi(['assets:caseApprove:reductDownload'])" @click="handleDownload()">导出</el-button>
      </div>
    </div>

    <el-row>
      <el-checkbox-group v-model="checkedType" @change="checkedTypeChange" :disabled="caseList.length === 0">
        <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
          :indeterminate="item.indeterminate" />
      </el-checkbox-group>

      <div class="text-flex ml20">
        <span>案件量（件）：</span>
        <span class="text-danger">{{ proxy.formatAmountWithComma(statistics.caseNum || 0) }}</span>
      </div>

      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane v-for="v in tabList " :key="v" :label="v.label" :name="v.value" />
      <el-tab-pane label="已同意" name="0" />
      <el-tab-pane label="未同意" name="1" />
      <el-tab-pane label="已退案关闭" name="4" />
      <el-tab-pane label="全部" name="全部" />
    </el-tabs>

    <el-table v-loading="loading" ref="multipleTableRef" :data="caseList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" :selectable="checkSelectable" width="50" align="center" />
      <el-table-column label="案件ID" align="left" key="id" prop="id" v-if="columns[0].visible">
        <template #default="{ row }">
          <el-button type="text" v-if="row.button == 0" @click="toDetails(row)">{{ row.caseId }}</el-button>
          <span v-else>{{ row.caseId }}</span>
        </template>
      </el-table-column>
      <el-table-column label="批次号" align="center" key="batchNum" prop="batchNum" width="180"
        v-if="columns[1].visible" />
      <el-table-column label="资产包名称" align="center" key="packageName" prop="packageName" width="90"
        v-if="columns[2].visible" />
      <el-table-column label="借款人" align="center" key="clientName" prop="clientName" show-overflow-tooltip
        v-if="columns[3].visible" />
      <el-table-column label="证件号码【户籍地】" align="center" key="clientIdcard" prop="clientIdcard" v-if="columns[4].visible"
        width="200">
        <template #default="{ row }">
          <div>{{ row.clientIdcard }}</div>
          <div class="table-text-ellipsis">
            {{ `【${row.clientCensusRegister || "--"}】` }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="机构名称" align="center" key="outsourcingTeamName" prop="outsourcingTeamName"
        v-if="columns[5].visible" />
      <el-table-column label="委案批次号" align="center" key="entrustingCaseBatchNum" width="180"
        prop="entrustingCaseBatchNum" v-if="columns[6].visible" />
      <el-table-column label="申请人" align="center" key="applicant" prop="applicant" v-if="columns[7].visible" />
      <el-table-column label="申请时间" align="center" key="applyDate" prop="applyDate" width="180"
        v-if="columns[8].visible" />
      <el-table-column label="委案日期" align="center" key="entrustingCaseDate" width="180" prop="entrustingCaseDate"
        v-if="columns[9].visible" />
      <el-table-column label="退案日期" align="center" key="returnCaseDate" width="100" prop="returnCaseDate"
        v-if="columns[10].visible" />
      <el-table-column label="减免申请原因" align="center" key="reason" prop="reason" :width="300"
        v-if="columns[11].visible" />
      <el-table-column label="债权总金额" align="center" key="remainingDue" prop="remainingDue" width="130px"
        v-if="columns[12].visible">
        <template #default="{ row }">
          {{ numFilter(row.remainingDue || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="减免后应还金额" align="center" key="amountAfterDeduction" prop="amountAfterDeduction"
        width="120px" v-if="columns[13].visible">
        <template #default="{ row }">
          {{ numFilter(row.amountAfterDeduction || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="减免后还款日" align="center" key="afterReductionDate" prop="afterReductionDate" width="120px"
        v-if="columns[14].visible" />
      <el-table-column label="减免方案" align="center" key="reliefScheme" prop="reliefScheme" width="120px"
        v-if="columns[15].visible" />
      <el-table-column label="减免时效" align="center" key="derateAging" prop="derateAging" width="120px"
        v-if="columns[16].visible" />
      <el-table-column label="处理状态" align="center" key="approveStart" prop="approveStart"
        :formatter="row => handleStateEnum[row.approveStart]" v-if="columns[17].visible" />
      <el-table-column label="处理时间" align="center" key="approveTime" prop="approveTime" width="160px"
        v-if="columns[18].visible" />
      <el-table-column label="审核状态" align="center" width="120px" key="state" prop="state" v-if="columns[19].visible">
        <template #default="{ row, $index }">
          <el-popover placement="bottom" :width="550" :ref="`popover-${$index}`" trigger="click">
            <template #reference>
              <el-button @click="showPopover(row)" type="text">
                {{ row.state }}
              </el-button>
            </template>
            <el-table :data="gridData">
              <el-table-column align="center" width="160" property="approveTime" label="处理时间" />
              <el-table-column align="center" width="120" property="userName" label="处理人" show-overflow-tooltip />
              <el-table-column align="center" width="120" property="approveStart" label="处理状态"
                :formatter="row => approveStateEnum[row.approveStart] || '--'" />
              <el-table-column align="center" min-width="150" property="refuseReason" label="原因"
                v-if="['未通过', '已退案关闭'].includes(row.examineState)" />
            </el-table>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" width="220px">
        <template #default="{ row }">
          <div v-if="row.state != '已退案关闭'">
            <el-button type="primary" link v-if="checkPermi(['assets:caseApprove:reductCheck'])"
              @click="openCheckalter(row)">
              查看凭证
            </el-button>
            <el-button type="primary" :disabled="loading || row.authority == 0"
              v-if="[null, 2].includes(row.approveStart) && checkPermi(['assets:caseApprove:reductPass'])" link
              @click="handle(1, row)">
              通过
            </el-button>
            <el-button type="primary" :disabled="loading || row.authority == 0"
              v-if="[0].includes(row.approveStart) && checkPermi(['assets:caseApprove:reductPass'])" link
              @click="handleCancellation(row)">
              作废
            </el-button>
            <el-button type="primary" :disabled="loading || row.authority == 0" v-if="
              [null, 2].includes(row.approveStart) && checkPermi(['assets:caseApprove:reductNotpass'])" link
              @click="handle(0, row)">
              不通过
            </el-button>
          </div>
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
    <!-- 查看凭证 -->
    <el-dialog title="预览" v-loading="loadingPreview" v-model="iframeOpen" width="70vw" :before-close="cancelPreview">
      <div class="left-span" v-if="srcUrl?.length > 1" @click="beforePreview()">
        <el-icon :size="40" :color="iframeIndex !== 0">
          <ArrowLeftBold />
        </el-icon>
      </div>
      <iframe class="iframe" :src="iframeSrc"></iframe>
      <div class="right-span" v-if="srcUrl?.length > 1" @click="iframeIndex !== srcUrl.length ? nextPreview() : ''">
        <el-icon :size="40">
          <ArrowRightBold />
        </el-icon>
      </div>
    </el-dialog>
    <CancellationReuction ref="cancellationReuctionRef" />
    <PassReuction ref="PassReuctionRef" />
  </div>
</template>

<script setup>
import {
  reductionList,
  reductionPass,
  reductionnotPass,
  reductionDetermine,
  selectStagingRecord,
} from "@/api/assets/caseApprove/reduction";
import { getProceIndex } from "@/api/assets/caseApprove";
import { getPackName } from "@/api/assets/asset/asset";
import { checkPermi } from "@/utils/permission";
import { numFilter } from "@/utils/common";
import { getTeamTree } from "@/api/team/team";
import CancellationReuction from '../dialog/cancellationReuction';
import PassReuction from '../dialog/passReuction';
import { getBatchNums, getEntrustingCaseBatchNums } from "@/api/assets/casemanage";
import { getExamineStates } from "@/api/assets/caseApprove/allocated";
import { approveStatusEnum, approveStateEnum, handleStateEnum } from "@/utils/enum";

const router = useRouter()
const props = defineProps({
  code: { type: [String, Number] },
});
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
const single = ref(true);
const showSearch = ref(false);
const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const ids = ref([]);
const selectedArr = ref([]);
const statistics = ref({
  caseNum: 0,
});
const activeTab = ref("2");
const tabList = ref([
  { label: '待处理', value: '2' },
  { label: '已同意', value: '0' },
  { label: '未同意', value: '1' },
  { label: '已退案关闭', value: '4' },
  { label: '已作废', value: '5' },
  { label: '全部', value: '全部' },
])
const caseList = ref([]);
const loading = ref(false);

const open = ref(false);
const form = ref({});
const subloading = ref(false);
//查看凭证
const loadingPreview = ref(false);
const iframeOpen = ref(false);
const iframeSrc = ref(undefined);
const srcUrl = ref([]);
const iframeIndex = ref(0);
const queryForm = ref({})
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    approveTime: [],
    createTime: [],
    entrustingCaseDate: [],
    returnCaseDate: [],
  },
});
const rangFields = ["approveTime", "createTime", "entrustingCaseDate", "returnCaseDate"]; //范围字段
const total = ref(0)
const { queryParams } = toRefs(data);
//列显示/隐藏
const columns = ref([
  { "key": 0, "label": "案件ID", "visible": true },
  { "key": 1, "label": "批次号", "visible": true },
  { "key": 2, "label": "资产包名称", "visible": true },
  { "key": 3, "label": "借款人", "visible": true },
  { "key": 4, "label": "证件号码【户籍地】", "visible": true },
  { "key": 5, "label": "机构名称", "visible": true },
  { "key": 6, "label": "委案批次号", "visible": true },
  { "key": 7, "label": "申请人", "visible": true },
  { "key": 8, "label": "申请时间", "visible": true },
  { "key": 9, "label": "委案日期", "visible": true },
  { "key": 10, "label": "退案日期", "visible": true },
  { "key": 11, "label": "减免申请原因", "visible": true },
  { "key": 12, "label": "债权总金额", "visible": true },
  { "key": 13, "label": "减免后应还金额", "visible": true },
  { "key": 14, "label": "减免后还款日", "visible": true },
  { "key": 15, "label": "减免方案", "visible": true },
  { "key": 16, "label": "减免时效", "visible": true },
  { "key": 17, "label": "处理状态", "visible": true },
  { "key": 18, "label": "处理时间", "visible": true },
  { "key": 19, "label": "审核状态", "visible": true }
]);

//获取列表
getList()
function getList() {
  const reqForm = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields)));
  if (reqForm.allQuery === undefined) {
    reqForm.allQuery = checkedType.value[0] === "搜索结果全选" ? true : false;
  }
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
  queryForm.value = reqForm
  loading.value = true;
  reductionList(reqForm).then((res) => {
    caseList.value = res.rows;
    total.value = res.total
    loading.value = false;
  }).finally(() => {
    selectedArr.value = [];
    ids.value = [];
    loading.value = false;
  });
}
//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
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

function handleCancellation(row) {
  const data = { ...row }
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
//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value.length === 0) {
    //全不选
    proxy.$refs["multipleTableRef"].clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else {
    caseList.value.length > 0 &&
      caseList.value.map((item) => {
        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
      });
  }
  if (checkedType.value[0] == "搜索结果全选") {
    checkStatus.value[0].indeterminate = false;
    allQuery.value = true;
  } else {
    allQuery.value = false;
  }
}
// 跳转详情
function toDetails(row) {
  const path = `/assets/caseManage-details/caseDetails/${row.caseId}`
  router.push({ path })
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

//清除查询
function resetIds() {
  ids.value = [];
  selectedArr.value = [];
}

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
  reqForm.allQuery = checkedType.value[0] === "搜索结果全选"
  delete reqForm.pageNum
  delete reqForm.pageSize
  reqForm.approveState = activeTab.value == "全部" ? undefined : activeTab.value;
  if (!reqForm.allQuery) {
    reqForm = { ids: selectedArr.value.map(item => item.id) }
  }
  proxy.downloadforjson('/caseManage/approve/reduction/exportReduction', reqForm, `减免审批列表_${+new Date()}.xlsx`)
}

//上一张
function beforePreview() {
  if (iframeIndex.value == 0) return proxy.$modal.msgWarning("已经是第一张了");
  loadingPreview.value = true;
  iframeIndex.value--;
  iframeSrc.value = srcUrl.value?.[iframeIndex.value];
  setTimeout(() => {
    loadingPreview.value = false;
  }, 1000);
}

//下一张
function nextPreview() {
  console.log(iframeIndex.value)
  if (iframeIndex.value >= srcUrl.value.length - 1) {
    return proxy.$modal.msgWarning("已经是最后一张了")
  } else {
    iframeIndex.value++;
    iframeSrc.value = srcUrl.value?.[iframeIndex.value];
  }
}

//查看凭证
function openCheckalter(row) {
  proxy.$modal.loading("正在查询用户凭证，请稍候...");
  let req = {
    id: row.id,
  };
  selectStagingRecord(req)
    .then((res) => {
      proxy.$modal.closeLoading();
      const filesBol = res?.data?.every((item) => !item.fileUrl);
      if (filesBol) {
        return proxy.$modal.msgWarning("当前用户没有上传凭证！");
      }
      let allFileUrl = res.data?.map((item) => item.fileUrl);
      //获取png，pdf格式的
      srcUrl.value = allFileUrl.filter(
        (item) =>
          item?.indexOf(".png") !== -1 ||
          item?.indexOf(".jpg") !== -1 ||
          item?.indexOf(".pdf") !== -1
      );
      //获取不是png，pdf格式的
      let downloadFileList = res?.data?.filter(
        (item) =>
          item?.fileUrl?.indexOf(".png") === -1 &&
          item?.fileUrl?.indexOf(".jpg") === -1 &&
          item?.fileUrl?.indexOf(".pdf") === -1
      );
      if (srcUrl.value?.length > 0) {
        loadingPreview.value = true;
        iframeOpen.value = true;
        iframeSrc.value = srcUrl.value?.[0];
        iframeIndex.value = 0;
        setTimeout(() => {
          loadingPreview.value = false;
        }, 1000);
      }
      if (downloadFileList.length > 0) {
        downloadFileList.forEach((item) => {
          setTimeout(() => {
            downloadFile(item.fileUrl, item.firstName);
          }, 1000);
        });
      }
    })
    .catch((error) => {
      proxy.$modal.closeLoading();
      loadingPreview.value = false;
    });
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

//预览凭证取消
function cancelPreview() {
  iframeSrc.value = undefined;
  iframeOpen.value = false;
  srcUrl.value = [];
  iframeIndex.value = 0;
  loadingPreview.value = false;
}

//tab
function tabChange(val) {
  selectedArr.value = [];
  ids.value = [];
  nextTick(() => {
    getList()
  });
}

//审核操作
function handle(type, row) {
  let req = { queryParam: { allQuery: false } };
  if (row) {
    //操作栏
    req.ids = [row.id];
  } else {
    if (checkedType.value[0] === "本页选中" || checkedType.value.length === 0) {
      req.ids = ids.value;
    } else {
      req.queryParam = JSON.parse(JSON.stringify(queryForm.value));
      req.queryParam.pageNum = undefined;
      req.queryParam.pageSize = undefined;
      req.queryParam.allQuery = true
    }
  }

  if (type) {
    reductionDetermine(req).then((res) => {
      if (res.data.state == 0) {
        proxy.$refs["PassReuctionRef"]?.openDialog(req);
      } else {
        const tipMsg = "催员在申请减免时，资管业务人员审批未及时，退案后再审批，将会出现减免金额数据出现异常，请点击不通过进行处理"
        proxy.$refs["toolTipBoxDialogRef"].opendialog({ tipMsg, params: res.data?.dataList ?? [] });
      }
    });
  } else {
    reset();
    Object.assign(form.value, req);
    open.value = true;
  }
}

//重置取消审核表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {};
}

//设置
function setUnpass(data) {
  checkedType.value = [];
  ids.value = data;
  proxy.$refs["multipleTableRef"].clearSelection();
  getList()
  caseList.value.forEach((item, index) => {
    if (ids.value.includes(item.id)) {
      proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
    }
  });
  handle(0);
}

//取消审核不通过
function cancel() {
  if (subloading.value) return false;
  reset();
  loading.value = false;
  open.value = false;
}

//提交审核不通过
function notPass() {
  form.value.reason = form.value.reason == "" ? undefined : form.value.reason;
  subloading.value = true;
  reductionnotPass(form.value)
    .then(() => {
      subloading.value = false;
      proxy.$modal.msgSuccess("操作成功！");
      cancel();
      getList()
    })
    .finally(() => {
      subloading.value = false;
    });
}

//表格选中
function selectTable() {
  return new Promise((reslove, reject) => {
    try {
      caseList.value.map((item, index) => {
        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
      });
      reslove(true);
    } catch (error) {
      reject(error);
    }
  });
}

watch(caseList, (newval, preval) => {
  if (newval.length > 0) {
    //处理禁用表格复选框时无法选中的情况
    if (allQuery.value) {
      allQuery.value = false;
      nextTick(() => {
        selectTable()
          .then((res) => { })
          .finally(() => {
            allQuery.value = true;
          });
      });
    } else {
      nextTick(() => {
        caseList.value?.forEach((item, index) => {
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
    let caseTableIds = caseList.value.map((item) => item.id);
    ids.value = ids.value.filter((item) => !caseTableIds.includes(item));
    ids.value = [...new Set([...ids.value, ...pageIds])];
    single.value = !(ids.value?.length > 0);
    if (type === "搜索结果全选") {
      statistics.value.caseNum = total.value;
    } else if (type === "本页选中" || ids.value?.length > 0) {
      statistics.value.caseNum = ids.value?.length;
    } else {
      statistics.value = {
        caseNum: 0,
      };
    }
  });
});

defineExpose({
  getList,
  resetIds,
});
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
