<template>
  <div class="app-container">
    <el-form
      ref="queryRef"
      :model="queryParams" 
      :inline="true"
      class="form-content h-50 mt20"
      :class="{ 'h-auto': showSearch }"  
      label-width="130px"
    >
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId"
          placeholder="请输入"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="姓名" prop="clientName">
        <el-input
          v-model="queryParams.clientName"
          placeholder="请输入"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="资产包名称" prop="packageName">
        <el-select
          v-model="queryParams.packageName"
          placeholder="请选择"
          clearable
          filterable
          style="width: 220px"
        >
          <el-option
            v-for="item in assetPackageOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="证件号码" prop="clientIdcard">
        <el-input
          v-model="queryParams.clientIdcard"
          placeholder="请输入"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="手机号" prop="clientPhone">
        <el-input
          v-model="queryParams.clientPhone"
          placeholder="请输入"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="合同号" prop="ycContractNo">
        <el-input
          v-model="queryParams.ycContractNo"
          placeholder="请输入"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="是否失信被执行人" prop="ycIsDishonest">
        <el-select v-model="queryParams.ycIsDishonest" placeholder="请选择" clearable style="width: 220px">
          <el-option v-for="item in isDishonestOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="标签" prop="labelAsset">
        <el-select v-model="queryParams.labelAsset" placeholder="请选择" clearable filterable style="width: 220px">
          <el-option v-for="item in labelOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="委案批次号" prop="entrustingCaseBatchNum">
        <el-select v-model="queryParams.entrustingCaseBatchNum" placeholder="请选择" clearable filterable style="width: 220px">
          <el-option v-for="item in entrustingBatchOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="转让方" prop="entrustingPartyId">
        <el-select v-model="queryParams.entrustingPartyId" placeholder="请选择" clearable filterable style="width: 220px">
          <el-option v-for="item in transferPartyOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="借据号" prop="contractNo">
        <el-input
          v-model="queryParams.contractNo"
          placeholder="请输入"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="省份" prop="registerList">
        <el-cascader
          v-model="registerList"
          :options="areaOptions"
          :props="cascaderProps"
          clearable
          collapse-tags
          collapse-tags-tooltip
          filterable
          :reserve-keyword="false"
          placeholder="请选择省 / 市 / 区"
          style="width: 220px"
          @focus="getProvince"
        />
      </el-form-item>
    </el-form>
    <div class="text-center query-actions">
      <el-button type="primary" icon="Search" @click="handleQuery">
        搜索
      </el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </div>

    <el-row :gutter="10" class="mb8 operation-revealing-area">
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
      />
    </el-row>

    <el-table v-loading="loading" :data="tableList">
      <el-table-column
        v-if="columns[0].visible"
        label="案件ID"
        align="center"
        prop="caseId"
        min-width="120"
      >
        <template #default="{ row }">
          <el-button link type="primary" @click="handleCaseDetail(row)">
            {{ row?.caseId || "--" }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column
        v-if="columns[1].visible"
        label="资产包名称/原告/项目/委案批次/退案时间"
        align="center"
        prop="packageName"
        :formatter="formatAssetInfo"
        class-name="multi-line-column"
        min-width="300"
      />
      <el-table-column
        v-if="columns[2].visible"
        label="债务人/证件号码/手机号"
        align="center"
        prop="clientName"
        :formatter="formatDebtorInfo"
        class-name="multi-line-column"
        min-width="240"
      />
      <el-table-column
        v-if="columns[3].visible"
        label="户籍省市区/户籍地法院/单位法院"
        align="center"
        prop="clientCensusProvince"
        :formatter="formatAddressInfo"
        class-name="multi-line-column"
        min-width="300"
      />
      <el-table-column
        v-if="columns[4].visible"
        label="债权总金额/债权本金/剩余应还债权总额/剩余债权本金"
        align="center"
        prop="entrustMoney"
        :formatter="formatAmountInfo"
        class-name="multi-line-column"
        min-width="350"
      />
      <el-table-column
        v-if="columns[5].visible"
        label="操作人/案件跟进内容"
        align="center"
        prop="flowUserName"
        :formatter="formatFlowInfo"
        class-name="multi-line-column"
        min-width="200"
      />
      <el-table-column
        v-if="columns[6].visible"
        label="实际提交法院/法院审核状态/法院审核描述/审核时间"
        align="center"
        prop="realCourt"
        :formatter="formatCourtInfo"
        class-name="multi-line-column"
        min-width="340"
      />
      <el-table-column
        v-if="columns[7].visible"
        label="诉前调/诉讼/执行案号/传票判决文书"
        align="center"
        prop="suqiantiaoCaseno"
        :formatter="formatLitigationInfo"
        class-name="multi-line-column"
        min-width="300"
      />
      <el-table-column label="操作" align="center" width="100" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleView(row)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      :total="total"
      @pagination="getList"
    />

  </div>
</template>

<script setup name="LitigationCaseList">
import { useRouter } from "vue-router";
import { getPackName } from "@/api/assets/asset/asset";
import { getOwners, getLabels, getEntrustingCaseBatchNums, getCityOptions } from "@/api/assets/casemanage";
import { selectLawsuitCaseList } from "@/api/assets/casemanage/lawsuitCase";
const { proxy } = getCurrentInstance();
const router = useRouter();

const queryRef = ref(null);
const loading = ref(false);
const showSearch = ref(false);
const total = ref(0);
const tableList = ref([]);
const registerList = ref([]);

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  caseId: "",
  clientName: "",
  packageName: "",
  clientIdcard: "",
  clientPhone: "",
  ycContractNo: "",
  ycIsDishonest: "",
  labelAsset: "",
  entrustingCaseBatchNum: "",
  entrustingPartyId: "",
  contractNo: "",
  registerList: "",
});

const columns = ref([
  { key: 0, label: "案件ID", visible: true },
  { key: 1, label: "资产包名称/原告/项目/委案批次/退案时间", visible: true },
  { key: 2, label: "债务人/证件号码/手机号", visible: true },
  { key: 3, label: "户籍省市区/户籍地法院/单位法院", visible: true },
  { key: 4, label: "债权总金额/债权本金/剩余应还债权总额/剩余债权本金", visible: true },
  { key: 5, label: "操作人/案件跟进内容", visible: true },
  { key: 6, label: "实际提交法院/法院审核状态/法院审核描述/审核时间", visible: true },
  { key: 7, label: "诉前调/诉讼/执行案号/传票判决文书", visible: true },
  { key: 8, label: "操作", visible: true },
]);

const areaOptions = ref([]);
const assetPackageOptions = ref([]);

const isDishonestOptions = ref([
  { label: "是", value: "1" },
  { label: "否", value: "0" },
]);
const transferPartyOptions = ref([]);
const labelOptions = ref([]);
const entrustingBatchOptions = ref([]);

const cascaderProps = {
  checkStrictly: true,
  emitPath: true,
  multiple: true,
  value: "label",
  label: "label",
};

const registerAddressValues = computed(() =>
  // 级联选择是数组结构，这里拍平成字符串后再用于接口查询
  registerList.value.map((item) => (Array.isArray(item) ? item.join("") : String(item || ""))).filter(Boolean)
);

// 将字典项统一映射为下拉框可用的 label/value 结构
function mapCodeInfoOptions(rows = []) {
  return rows.map((item) => ({
    label: item?.info ?? item?.label ?? "",
    value: item?.code ?? item?.value ?? "",
  })).filter((item) => item.label || item.value);
}

// 将资产包接口数据转换为下拉框选项，兼容字符串/对象两种数据形态
function mapPackageOptions(rows = []) {
  return rows
    .map((item) => {
      if (typeof item === "string") {
        return { label: item, value: item };
      }
      return {
        label: item?.packageName ?? item?.info ?? item?.label ?? item?.name ?? item?.code ?? "",
        value: item?.packageName ?? item?.code ?? item?.value ?? item?.id ?? "",
      };
    })
    .filter((item) => item.label || item.value);
}

// 通用文案兜底：空值统一展示为 "--"
function showText(value) {
  return value === undefined || value === null || value === "" ? "--" : String(value);
}

// 金额格式化：优先使用全局 numFilter，其次使用本地千分位格式
function formatAmount(value) {
  if (value === undefined || value === null || value === "") return "--";
  const numberValue = Number(value);
  if (Number.isNaN(numberValue)) return String(value);
  if (proxy?.numFilter) return proxy.numFilter(numberValue);
  return numberValue.toLocaleString("zh-CN");
}

// 将多段文案按换行拼接，配合表格 multi-line 样式展示
function joinLine(parts = []) {
  return parts.filter(Boolean).join("\n");
}

// 表格列格式化：资产包/原告/项目/批次/退案时间
function formatAssetInfo(row) {
  const companyName = row?.companyName;
  const legalPerson = row?.legalPerson;
  const plaintiffInfo =
    companyName !== undefined && companyName !== null && companyName !== ""
      ? `公司名称：${showText(companyName)}`
      : `自然人/法代名称：${showText(legalPerson)}`;
  return joinLine([
    `资产包名称：${showText(row.packageName)}`,
    plaintiffInfo,
    `项目：${showText(row.itemName)}`,
    `委案批次：${showText(row.entrustingCaseBatchNum)}`,
    `退案时间：${showText(row.returnCaseDate)}`,
  ]);
}

// 表格列格式化：债务人基本信息
function formatDebtorInfo(row) {
  return joinLine([
    `${showText(row.clientName)}`,
    `${showText(row.clientIdcard)}`,
    `${showText(row.clientPhone)}`,
  ]);
}

// 表格列格式化：户籍地址与法院信息
function formatAddressInfo(row) {
  return joinLine([
    `户籍省市区：${showText(row.clientCensusProvince)}${showText(row.clientCensusCity)}${showText(row.clientCensusArea)}`,
    `户籍地法院：${showText(row.clientCensusCourt)}`,
    `单位法院：${showText(row.clientWorkCourt ?? row.unitCourt)}`,
  ]);
}

// 表格列格式化：债权金额相关信息
function formatAmountInfo(row) {
  return joinLine([
    `债权总金额：${formatAmount(row.entrustMoney)}`,
    `债权本金：${formatAmount(row.loanPrincipal)}`,
    `剩余应还债权总额：${formatAmount(row.remainingDue)}`,
    `剩余债权本金：${formatAmount(row.syYhPrincipal)}`,
  ]);
}

// 表格列格式化：跟进人及跟进内容
function formatFlowInfo(row) {
  return joinLine([
    `操作人：${showText(row.flowUserName)}`,
    `案件跟进内容：${showText(row.flowDescription)}`,
  ]);
}

// 表格列格式化：法院审核信息
function formatCourtInfo(row) {
  return joinLine([
    `实际提交法院：${showText(row.realCourt)}`,
    `法院审核状态：${showText(row.courtstatus)}`,
    `法院审核描述：${showText(row.courtDescription)}`,
    `审核时间：${showText(row.courtstatusTime)}`,
  ]);
}

// 表格列格式化：诉前调/诉讼/执行案号与文书
function formatLitigationInfo(row) {
  return joinLine([
    `诉前调案号：${showText(row.suqiantiaoCaseno)}`,
    `诉讼案号：${showText(row.caseno)}`,
    `执行案号：${showText(row.zhixingCaseno)}`,
    `传票判决文书：${showText(row.chuanpiao)}/${showText(row.panjueshu)}`,
  ]);
}

// 拉取省市区级联数据（仅首次加载）
async function getProvince() {
  // 已加载过则直接复用，避免重复请求
  if (areaOptions.value.length) return;
  const res = await getCityOptions();
  const rows = res?.data || res || [];
  areaOptions.value = Array.isArray(rows) ? rows : [];
}

// 初始化查询条件下拉项（并发请求，提高首屏效率）
async function initQueryOptions() {
  // 使用 allSettled，单个接口失败不影响其他选项回填
  const [packRes, ownersRes, labelsRes, batchRes] = await Promise.allSettled([
    getPackName(),
    getOwners(),
    getLabels(),
    getEntrustingCaseBatchNums(),
  ]);
  if (packRes.status === "fulfilled") {
    const rows = packRes.value?.data || packRes.value || [];
    assetPackageOptions.value = mapPackageOptions(Array.isArray(rows) ? rows : []);
  }
  if (ownersRes.status === "fulfilled") {
    const rows = ownersRes.value?.data || ownersRes.value || [];
    transferPartyOptions.value = mapCodeInfoOptions(Array.isArray(rows) ? rows : []);
  }
  if (labelsRes.status === "fulfilled") {
    const rows = labelsRes.value?.data || labelsRes.value || [];
    labelOptions.value = mapCodeInfoOptions(Array.isArray(rows) ? rows : []);
  }
  if (batchRes.status === "fulfilled") {
    const rows = batchRes.value?.data || batchRes.value || [];
    entrustingBatchOptions.value = mapCodeInfoOptions(Array.isArray(rows) ? rows : []);
  }
}

// 查询列表数据并回填表格
async function getList() {
  loading.value = true;
  try {
    const params = {
      pageNum: queryParams.pageNum,
      pageSize: queryParams.pageSize,
    };
    const caseId = String(queryParams.caseId || "").trim();
    const clientName = String(queryParams.clientName || "").trim();
    const packageName = String(queryParams.packageName || "").trim();
    const clientIdcard = String(queryParams.clientIdcard || "").trim();
    const clientPhone = String(queryParams.clientPhone || "").trim();
    const ycContractNo = String(queryParams.ycContractNo || "").trim();
    const labelAsset = String(queryParams.labelAsset || "").trim();
    const entrustingCaseBatchNum = String(queryParams.entrustingCaseBatchNum || "").trim();
    const contractNo = String(queryParams.contractNo || "").trim();
    const registerListParam = registerAddressValues.value.join(",");

    // 仅传非空字段，避免把空字符串传给后端造成条件污染
    if (caseId) params.caseId = caseId;
    if (clientName) params.clientName = clientName;
    if (packageName) params.packageName = packageName;
    if (clientIdcard) params.clientIdcard = clientIdcard;
    if (clientPhone) params.clientPhone = clientPhone;
    if (ycContractNo) params.ycContractNo = ycContractNo;
    if (queryParams.ycIsDishonest !== "" && queryParams.ycIsDishonest !== undefined && queryParams.ycIsDishonest !== null) {
      params.ycIsDishonest = queryParams.ycIsDishonest;
    }
    if (labelAsset) params.labelAsset = labelAsset;
    if (entrustingCaseBatchNum) params.entrustingCaseBatchNum = entrustingCaseBatchNum;
    if (queryParams.entrustingPartyId !== "" && queryParams.entrustingPartyId !== undefined && queryParams.entrustingPartyId !== null) {
      params.entrustingPartyId = queryParams.entrustingPartyId;
    }
    if (contractNo) params.contractNo = contractNo;
    if (registerListParam) params.registerList = registerListParam;

    const res = await selectLawsuitCaseList(params);
    // 接口返回异常时兜底空数组，保证表格渲染稳定
    tableList.value = res?.rows || [];
    total.value = Number(res?.total) || 0;
  } finally {
    loading.value = false;
  }
}

// 触发搜索：重置到第一页并刷新列表
function handleQuery() {
  queryParams.pageNum = 1;
  getList();
}

// 重置查询条件并重新加载列表
function resetQuery() {
  proxy.resetForm("queryRef");
  Object.assign(queryParams, {
    pageNum: 1,
    pageSize: 10,
    caseId: "",
    clientName: "",
    packageName: "",
    clientIdcard: "",
    clientPhone: "",
    ycContractNo: "",
    ycIsDishonest: "",
    labelAsset: "",
    entrustingCaseBatchNum: "",
    entrustingPartyId: "",
    contractNo: "",
    registerList: "",
  });
  registerList.value = [];
  getList();
}

// “查看”按钮：跳转诉讼案件查看页（iframe详情）
function handleView(row) {
  const caseId = row?.caseId || row?.id;
  router.push({ path: `/assetLitigationManagement/litigationCaseList-view/caseIframe/${caseId}` });
}

// 案件ID点击：跳转案件管理详情页
function handleCaseDetail(row) {
  const caseId = row?.caseId || row?.id;
  // 无 caseId 时直接返回，防止拼接无效路由
  if (!caseId) return;
  router.push({ path: `/assets/caseManage-details/caseDetails/${caseId}` });
}

initQueryOptions();
getList();
</script>

<style scoped>
.form-content {
  overflow: hidden;
}

.query-actions {
  margin: 12px 0 8px;
}

.operation-revealing-area {
  position: relative;
  z-index: 1;
}

.h-50 {
  min-height: 50px;
  height: auto;
}

.h-auto {
  height: auto !important;
}

:deep(.multi-line-column .cell) {
  white-space: pre-line;
  line-height: 22px;
  text-align: left;
}

:deep(.el-table th .cell) {
  white-space: nowrap;
}
</style>
