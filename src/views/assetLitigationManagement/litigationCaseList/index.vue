<template>
  <div class="app-container">
    <el-form
      ref="queryRef"
      :model="queryParams" 
      :inline="true"
      class="form-content h-50 mt20"
      :class="{ 'h-auto': showSearch }"  
      label-width="80px"
    >
      <el-form-item label="姓名" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="地址" prop="address">
        <el-input
          v-model="queryParams.address"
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
          style="width: 220px"
        >
          <el-option
            v-for="item in assetPackageOptions"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="text-center query-actions">
      <el-button type="primary" icon="Search" @click="handleQuery">
        搜索
      </el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </div>

    <el-row :gutter="10" class="mb8">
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
const { proxy } = getCurrentInstance();
const router = useRouter();

const queryRef = ref(null);
const loading = ref(false);
const showSearch = ref(false);
const total = ref(0);
const tableList = ref([]);

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  name: "",
  address: "",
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
    address: "广东省东莞市南城区众创金融街808室",
    assetPackageName: "招商资产包-1",
    assetInfo: "招商资产包-1 / 441900199101019310 / 已立案 / 一包",
    debtorInfo: "张一天 / 441900199101019310 / 13313712371",
    addressInfo: "旧址 / 广东省 东莞市 南城区",
    caseAddressInfo: "入库地址：南城街道众创金融街808室 /（2026）粤1971民初123号",
    serviceInfo: "邮寄送达 / 广东省东莞市南城区众创金融街808室",
    litigationInfo: "LIT-20260416-001 / 已签约 / 已补齐",
  },
]);

const assetPackageOptions = computed(() => {
  const set = new Set(originList.value.map((item) => item.assetPackageName).filter(Boolean));
  return Array.from(set);
});

function getList() {
  loading.value = true;
  const name = queryParams.name.trim();
  const address = queryParams.address.trim();
  const assetPackageName = queryParams.assetPackageName;

  const filtered = originList.value.filter((item) => {
    const matchName = !name || String(item.name || "").includes(name);
    const matchAddress = !address || String(item.address || "").includes(address);
    const matchPackage = !assetPackageName || item.assetPackageName === assetPackageName;
    return matchName && matchAddress && matchPackage;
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
    name: "",
    address: "",
    assetPackageName: "",
  });
  getList();
}

function handleView(row) {
  const caseId = row?.caseId || row?.id;
  router.push({ path: `/assetLitigationManagement/litigationCaseList-view/caseIframe/${caseId}` });
}

getList();
</script>

<style scoped>
.form-content {
  overflow: hidden;
}

.query-actions {
  margin: 12px 0 8px;
}

.h-50 {
  height: 50px;
}

.h-auto {
  height: auto !important;
}
</style>
