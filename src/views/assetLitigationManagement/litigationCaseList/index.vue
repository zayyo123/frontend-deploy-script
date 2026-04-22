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
      <el-form-item label="姓名" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="资产包名称" prop="assetPackageName">
        <el-select
          v-model="queryParams.assetPackageName"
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
      <el-form-item label="证件号码" prop="idCardNo">
        <el-input
          v-model="queryParams.idCardNo"
          placeholder="请输入"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="手机号" prop="phone">
        <el-input
          v-model="queryParams.phone"
          placeholder="请输入"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="合同号" prop="contractNo">
        <el-input
          v-model="queryParams.contractNo"
          placeholder="请输入"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="是否失信被执行人" prop="isDishonest">
        <el-select v-model="queryParams.isDishonest" placeholder="请选择" clearable style="width: 220px">
          <el-option v-for="item in isDishonestOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="标签" prop="labelAsset">
        <el-select v-model="queryParams.labelAsset" placeholder="请选择" clearable filterable style="width: 220px">
          <el-option v-for="item in labelOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="委案批次号" prop="entrustingBatchNums">
        <el-select v-model="queryParams.entrustingBatchNums" placeholder="请选择" clearable filterable style="width: 220px">
          <el-option v-for="item in entrustingBatchOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="转让方" prop="entrustingPartyId">
        <el-select v-model="queryParams.entrustingPartyId" placeholder="请选择" clearable filterable style="width: 220px">
          <el-option v-for="item in transferPartyOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="借据号" prop="groupNo">
        <el-input
          v-model="queryParams.groupNo"
          placeholder="请输入"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="户籍市区" prop="registerAddress">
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
        label="资产方/产品名称/委案批次/退案时间/分组"
        align="center"
        prop="assetInfo"
        min-width="260"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[1].visible"
        label="债务人/委托金额/管辖法院"
        align="center"
        prop="debtorInfo"
        min-width="220"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[2].visible"
        label="地址类型信息-省份/直辖市-城市-区县"
        align="center"
        prop="addressInfo"
        min-width="260"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[3].visible"
        label="操作人/案件跟进内容/诉讼平台反馈意见"
        align="center"
        prop="caseAddressInfo"
        min-width="260"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[4].visible"
        label="实际提交法院/法院审核状态/法院审核描述/审核时间"
        align="center"
        prop="serviceInfo"
        min-width="260"
        show-overflow-tooltip
      />
      <el-table-column
        v-if="columns[5].visible"
        label="诉前调/诉讼/执行案号/传票判决文书"
        align="center"
        prop="litigationInfo"
        min-width="260"
        show-overflow-tooltip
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
  name: "",
  idCardNo: "",
  phone: "",
  contractNo: "",
  isDishonest: "",
  labelAsset: "",
  entrustingBatchNums: "",
  entrustingPartyId: "",
  groupNo: "",
  registerAddress: "",
  assetPackageName: "",
});

const columns = ref([
  { key: 0, label: "资产户名/身份证号/案件进度状态/分包", visible: true },
  { key: 1, label: "债务人/身份证号/电话", visible: true },
  { key: 2, label: "地址类型（旧址/新址）省 市 区县", visible: true },
  { key: 3, label: "案件入库地址内容/诉讼字号和案号", visible: true },
  { key: 4, label: "实际送达方式/法院邮寄地址（详细到）", visible: true },
  { key: 5, label: "诉讼编码/债务人签约/补齐补充文书", visible: true },
]);

const originList = ref([
  {
    id: 1,
    caseId: 10001,
    name: "张一天",
    idCardNo: "441900199101019310",
    phone: "13313712371",
    contractNo: "HT-2026-0001",
    isDishonest: "0",
    labelAsset: "A",
    entrustingBatchNums: "WAB-20260416-001",
    entrustingPartyId: "OWNER_A",
    groupNo: "一组",
    registerAddress: "广东省东莞市",
    assetPackageName: "招商资产包-1",
    assetInfo: "招商资产包-1 / 441900199101019310 / 已立案 / 一包",
    debtorInfo: "张一天 / 441900199101019310 / 13313712371",
    addressInfo: "旧址 / 广东省 东莞市 南城区",
    caseAddressInfo: "入库地址：南城街道众创金融街808室 /（2026）粤1971民初123号",
    serviceInfo: "邮寄送达 / 广东省东莞市南城区众创金融街808室",
    litigationInfo: "LIT-20260416-001 / 已签约 / 已补齐",
  },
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
  registerList.value.map((item) => (Array.isArray(item) ? item.join("") : String(item || ""))).filter(Boolean)
);

function mapCodeInfoOptions(rows = []) {
  return rows.map((item) => ({
    label: item?.info ?? item?.label ?? "",
    value: item?.code ?? item?.value ?? "",
  })).filter((item) => item.label || item.value);
}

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

async function getProvince() {
  if (areaOptions.value.length) return;
  const res = await getCityOptions();
  const rows = res?.data || res || [];
  areaOptions.value = Array.isArray(rows) ? rows : [];
}

async function initQueryOptions() {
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

function getList() {
  loading.value = true;
  const caseId = queryParams.caseId.trim();
  const name = queryParams.name.trim();
  const idCardNo = queryParams.idCardNo.trim();
  const phone = queryParams.phone.trim();
  const contractNo = queryParams.contractNo.trim();
  const groupNo = queryParams.groupNo.trim();
  const assetPackageName = queryParams.assetPackageName;
  const isDishonest = queryParams.isDishonest;
  const labelAsset = queryParams.labelAsset;
  const entrustingBatchNums = queryParams.entrustingBatchNums;
  const entrustingPartyId = queryParams.entrustingPartyId;
  const registerAddressList = registerAddressValues.value;

  const filtered = originList.value.filter((item) => {
    const matchCaseId = !caseId || String(item.caseId || "").includes(caseId);
    const matchName = !name || String(item.name || "").includes(name);
    const matchIdCardNo = !idCardNo || String(item.idCardNo || "").includes(idCardNo);
    const matchPhone = !phone || String(item.phone || "").includes(phone);
    const matchContractNo = !contractNo || String(item.contractNo || "").includes(contractNo);
    const matchGroupNo = !groupNo || String(item.groupNo || "").includes(groupNo);
    const matchRegisterAddress =
      !registerAddressList.length ||
      registerAddressList.some((addr) => String(item.registerAddress || "").includes(addr));
    const matchPackage = !assetPackageName || item.assetPackageName === assetPackageName;
    const matchDishonest = !isDishonest || String(item.isDishonest || "") === String(isDishonest);
    const matchLabel = !labelAsset || String(item.labelAsset || "") === String(labelAsset);
    const matchEntrustingBatch = !entrustingBatchNums || String(item.entrustingBatchNums || "") === String(entrustingBatchNums);
    const matchEntrustingParty = !entrustingPartyId || String(item.entrustingPartyId || "") === String(entrustingPartyId);
    return (
      matchCaseId &&
      matchName &&
      matchIdCardNo &&
      matchPhone &&
      matchContractNo &&
      matchGroupNo &&
      matchRegisterAddress &&
      matchPackage &&
      matchDishonest &&
      matchLabel &&
      matchEntrustingBatch &&
      matchEntrustingParty
    );
  });

  total.value = filtered.length;
  const start = (queryParams.pageNum - 1) * queryParams.pageSize;
  const end = start + queryParams.pageSize;
  tableList.value = filtered.slice(start, end);
  loading.value = false;
}

function handleQuery() {
  queryParams.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.resetForm("queryRef");
  Object.assign(queryParams, {
    pageNum: 1,
    pageSize: 10,
    caseId: "",
    name: "",
    idCardNo: "",
    phone: "",
    contractNo: "",
    isDishonest: "",
    labelAsset: "",
    entrustingBatchNums: "",
    entrustingPartyId: "",
    groupNo: "",
    registerAddress: "",
    assetPackageName: "",
  });
  registerList.value = [];
  getList();
}

function handleView(row) {
  const caseId = row?.caseId || row?.id;
  router.push({ path: `/assetLitigationManagement/litigationCaseList-view/caseIframe/${caseId}` });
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
</style>
