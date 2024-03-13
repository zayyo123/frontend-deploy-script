<template>
  <div>
    <el-form class="mt20" :model="queryParams" ref="queryRef" inline label-width="82px">
      <el-form-item label="借据号" prop="contractNo">
        <el-input
          v-model="queryParams.contractNo"
          placeholder="请输入借据号"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="姓名" prop="clientName">
        <el-input
          v-model="queryParams.clientName"
          placeholder="请输入姓名"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="证件号码" prop="clientIdcard">
        <el-input
          v-model="queryParams.clientIdcard"
          placeholder="请输入证件号码"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="申请时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          style="width: 240px"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="审核时间" prop="approveTime">
        <el-date-picker
          v-model="queryParams.approveTime"
          style="width: 240px"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button
          :loading="loading"
          type="primary"
          icon="Search"
          @click="antiShake(handleQuery)"
          >搜索</el-button
        >
        <el-button :loading="loading" icon="Refresh" @click="antiShake(resetQuery)"
          >重置</el-button
        >
      </el-form-item>
    </el-form>

    <div class="operation-area">
      <el-button
        :loading="loading"
        type="success"
        plain
        :disabled="ids.length == 0"
        v-if="activeTab == 2 && checkPermi(['assets:clearanceCertificate:pass'])"
        @click="handle(1)"
        >通过</el-button
      >
      <el-button
        :loading="loading"
        type="warning"
        plain
        :disabled="ids.length == 0"
        v-if="activeTab == 2 && checkPermi(['assets:clearanceCertificate:notpass'])"
        @click="handle(0)"
        >不通过</el-button
      >
      <right-toolbar
        :columns="columns"
        v-model:showSearch="showSearch"
        @queryTable="getList"
      ></right-toolbar>
    </div>
    <el-tabs class="mb8" v-model="activeTab" @tab-click="handleQuery">
      <el-tab-pane label="待处理" name="2"></el-tab-pane>
      <el-tab-pane label="已同意" name="0"></el-tab-pane>
      <el-tab-pane label="未同意" name="1"></el-tab-pane>
      <el-tab-pane label="全部" name="all"></el-tab-pane>
    </el-tabs>
    <el-table
      v-loading="loading"
      ref="multipleTableRef"
      :data="dataList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="30" align="right" />
      <el-table-column
        label="案件ID"
        align="left"
        width="80px"
        key="caseId"
        v-if="columns[0].visible"
      >
        <template #default="scope">
          <router-link
            class="text-primary"
            :to="`/assets/caseManage-details/caseDetails/${scope.row.caseId}`"
          >
            {{ scope.row.caseId }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column
        label="借据号"
        align="center"
        key="contractNo"
        prop="contractNo"
        width="120px"
        v-if="columns[1].visible"
      />
      <el-table-column
        label="借款人"
        align="center"
        key="clientName"
        prop="clientName"
        width="100px"
        v-if="columns[2].visible"
      />
      <el-table-column
        label="证件号码"
        align="center"
        key="clientIdcard"
        prop="clientIdcard"
        width="200px"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="手机号码"
        align="center"
        key="clientPhone"
        prop="clientPhone"
        width="120px"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="结清金额"
        align="center"
        key="settlementAmount"
        prop="settlementAmount"
        width="100px"
        v-if="columns[5].visible"
      />
      <el-table-column
        label="结清时间"
        align="center"
        key="repaymentDate"
        prop="repaymentDate"
        width="160px"
        v-if="columns[6].visible"
      />
      <el-table-column
        label="申请时间"
        align="center"
        key="applicationTime"
        prop="applicationTime"
        width="160px"
        :formatter="(row) => formatTime(row.applicationTime)"
        v-if="columns[7].visible"
      />
      <el-table-column
        label="操作时间"
        align="center"
        key="examineTime"
        prop="examineTime"
        width="160px"
        v-if="columns[8].visible"
      />
      <el-table-column
        label="操作人"
        align="center"
        key="examineBy"
        prop="examineBy"
        width="100px"
        v-if="columns[9].visible"
      />
      <el-table-column
        label="状态"
        align="center"
        key="examineState"
        prop="examineState"
        :formatter="statusFor"
        width="100px"
        v-if="columns[10].visible"
      />
      <el-table-column label="操作" fixed="right" width="320px">
        <template #default="{ row }">
          <el-button
            v-if="
              row.examineState == 2 && checkPermi(['assets:clearanceCertificate:pass'])
            "
            type="primary"
            link
            :disabled="loading || row.authority == 0"
            @click="handle(1, row)"
            >通过</el-button
          >
          <el-button
            v-if="
              row.examineState == 2 && checkPermi(['assets:clearanceCertificate:notpass'])
            "
            type="primary"
            link
            :disabled="loading || row.authority == 0"
            @click="handle(0, row)"
            >不通过</el-button
          >
          <el-button
            v-if="
              row.settleCertificateUrl &&
              checkPermi(['assets:clearanceCertificate:download'])
            "
            type="primary"
            link
            :disabled="loading"
            @click="handleDownload(row)"
            >下载结清证明</el-button
          >
          <el-button
            v-if="
              row.examineState == 0 && checkPermi(['assets:clearanceCertificate:issue'])
            "
            type="primary"
            link
            :disabled="loading"
            @click="handleIssue(row)"
            >下发结清证明</el-button
          >
          <reasonTable
            :gridData="gridData"
            v-if="
              row.examineState != 2 && checkPermi(['assets:clearanceCertificate:reason'])
            "
          >
            <template #referenceTip>
              <el-button
                type="primary"
                link
                :disabled="loading"
                @click="handleReason(row)"
                >原因</el-button
              >
            </template>
          </reasonTable>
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
    <notPass ref="notPassRef" :getList="getList" />
  </div>
</template>
<script setup>
import { ElLoading } from "element-plus";
import notPass from "@/views/approve/caseApprove/dialog/notPass";
import reasonTable from "../popover/reasonTable";
import { checkPermi } from "@/utils/permission";
import {
  settleList,
  settlePass,
  settleProce,
  settleRecordCertificate,
} from "@/api/assets/caseApprove/clearanceCertificate";
const rangFields = ["createTime", "approveTime"]; //范围字段
const { proxy } = getCurrentInstance();
const route = useRoute();
const showSearch = ref(false);
const loading = ref(false);
const activeTab = ref("2");
// 表格数据
const ids = ref([]);
const gridData = ref([]);
const total = ref(0);
const dataList = ref([]);

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    contractNo: undefined,
    clientName: undefined,
    clientIdcard: undefined,
    createTime: undefined,
    approveTime: undefined,
  },
});
const columns = ref([
  { key: 0, label: `案件ID`, visible: true },
  { key: 1, label: `借据号`, visible: true },
  { key: 2, label: `借款人`, visible: true },
  { key: 3, label: `证件号码`, visible: true },
  { key: 4, label: `手机号码`, visible: true },
  { key: 5, label: `结清金额`, visible: true },
  { key: 6, label: `结清时间`, visible: true },
  { key: 7, label: `申请时间`, visible: true },
  { key: 8, label: `操作时间`, visible: true },
  { key: 9, label: `操作人`, visible: true },
  { key: 10, label: `状态`, visible: true },
]);
const { queryParams } = toRefs(data);

//获取列表
function getList() {
  loading.value = true;
  const reqForm = proxy.addFieldsRange(queryParams.value, rangFields);
  reqForm.approveState = activeTab.value == "all" ? undefined : activeTab.value;
  settleList(JSON.parse(JSON.stringify(reqForm)))
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => (loading.value = false));
}
getList();

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  nextTick(() => {
    getList();
  });
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  handleQuery();
}

//选择列表
function handleSelectionChange(selection) {
  ids.value = selection.map((item) => item.id);
}
// 通过、不通过
function handle(type, row) {
  const query = { allQuery: false };
  query.ids = row ? [row.id] : ids.value;
  if (type == 1) {
    const content = `
        <div>
            <div style="font-weight:bold;">是否审核通过申请？</div>
            <div style="font-size:12px;">通过后将不可撤销</div>
        </div>`;
    proxy.$modal.confirm(content, "通过").then(() => {
      loading.value = true;
      settlePass(query)
        .then((res) => {
          if (res.code == 200) {
            getList();
            proxy.$modal.msgSuccess("操作成功");
          }
        })
        .finally(() => (loading.value = false));
    });
    return false;
  }
  proxy.$refs["notPassRef"].opendialog(query);
}
// 下载结清证明
function handleDownload(row) {
  if (!row.settleCertificateUrl) {
    return false;
  }
  window.open(row.settleCertificateUrl, "_blank");
}
// 下发结清证明
function handleIssue(row) {
  let LoadingInstance = ElLoading.service({
    text: "下发结清证明中...",
    background: "rgba(0, 0, 0, 0.7)",
  });
  try {
    const query = { ids: [row.id] };
    proxy.$modal
      .confirm(`是否确认为该案件生成结清证明!`)
      .then(() => {
        loading.value = true;
        return settleRecordCertificate(query);
      })
      .then((res) => {
        getList();
        proxy.$modal.msgSuccess(res.msg);
      })
      .finally(() => {
        loading.value = false;
        LoadingInstance.close();
      });
  } catch (error) {
    console.log(error);
    LoadingInstance.close();
  }
}
// 原因
function handleReason(row) {
  gridData.value = [row];
}

function statusFor(row) {
  const obj = { 1: "未通过", 0: "通过", 2: "待审核" };
  return obj[row.examineState];
}
function formatTime(time) {
  if (!time) return false;
  const date = new Date(time);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  const s = String(date.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${h}:${m}:${s}`;
}
</script>
<style lang="scss" scoped>
.operation-area {
  height: 32px;
  position: relative;

  .top-right-btn {
    top: 0;
  }
}

.form-content {
  overflow: hidden;
}

.h-50 {
  height: 50px;
}

.h-auto {
  height: auto !important;
}
</style>
