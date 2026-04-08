<template>
  <div class="app-container deposit-manage">
    <div class="page-title">保证金管理</div>

    <el-row class="mb10">
      <el-col :span="12">
        <el-button type="primary" plain icon="Plus" @click="addDeposit">
          添加
        </el-button>
      </el-col>

        <!-- <right-toolbar
          v-model:showSearch="showSearch"
          :columns="columns"
          @queryTable="noop"
        /> -->

    </el-row>

    <el-table :data="tableData" >
      <el-table-column type="index" label="序号" width="60" align="center" />

      <el-table-column
        v-if="columns[0].visible"
        label="要求缴纳保证金金额"
        prop="requiredAmount"
        align="center"
        min-width="160"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.requiredAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        v-if="columns[1].visible"
        label="实际缴纳保证金金额"
        prop="actualAmount"
        align="center"
        min-width="160"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.actualAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        v-if="columns[2].visible"
        label="保证金缴纳时间"
        prop="depositDate"
        align="center"
        min-width="140"
      >
        <template #default="{ row }">
          {{ row.depositDate || '--' }}
        </template>
      </el-table-column>

      <el-table-column
        v-if="columns[3].visible"
        label="保证金缴纳电子凭证"
        align="center"
        min-width="160"
      >
        <template #default="{ row }">
          <el-popover
            v-if="row.voucherFiles?.length"
            placement="bottom"
            trigger="click"
            popper-class="attachment-popper"
          >
            <template #reference>
              <el-button type="primary" link size="small">查看</el-button>
            </template>
            <div class="attachment-popover">
              <div
                v-for="(file, idx) in row.voucherFiles"
                :key="file.id || file.fileId || file.url || file.fileUrl || `${row.id}-voucher-${idx}`"
                class="attachment-popover__item"
              >
                <el-link
                  type="primary"
                  :underline="false"
                  @click.prevent="downloadAttachment(file)"
                >
                  {{ file.name || file.fileName || `附件${idx + 1}` }}
                </el-link>
              </div>
            </div>
          </el-popover>
          <span v-else>-</span>
        </template>
      </el-table-column>

      <el-table-column
        v-if="columns[4].visible"
        label="保证金收据"
        align="center"
        min-width="140"
      >
        <template #default="{ row }">
          <el-popover
            v-if="row.receiptFiles?.length"
            placement="bottom"
            trigger="click"
            popper-class="attachment-popper"
          >
            <template #reference>
              <el-button type="primary" link size="small">查看</el-button>
            </template>
            <div class="attachment-popover">
              <div
                v-for="(file, idx) in row.receiptFiles"
                :key="file.id || file.fileId || file.url || file.fileUrl || `${row.id}-receipt-${idx}`"
                class="attachment-popover__item"
              >
                <el-link
                  type="primary"
                  :underline="false"
                  @click.prevent="downloadAttachment(file)"
                >
                  {{ file.name || file.fileName || `附件${idx + 1}` }}
                </el-link>
              </div>
            </div>
          </el-popover>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column
        v-if="columns[5].visible"
        label="特殊报备附件"
        align="center"
        min-width="140"
      >
        <template #default="{ row }">
          <el-popover
            v-if="row.reportingAttachment?.length"
            placement="bottom"
            trigger="click"
            popper-class="attachment-popper"
          >
            <template #reference>
              <el-button type="primary" link size="small">查看</el-button>
            </template>
            <div class="attachment-popover">
              <div
                v-for="(file, idx) in row.reportingAttachment"
                :key="file.id || file.fileId || file.url || file.fileUrl || `${row.id}-report-${idx}`"
                class="attachment-popover__item"
              >
                <el-link
                  type="primary"
                  :underline="false"
                  @click.prevent="downloadAttachment(file)"
                >
                  {{ file.name || file.fileName || `附件${idx + 1}` }}
                </el-link>
              </div>
            </div>
          </el-popover>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column
        v-if="columns[6].visible"
        label="备注"
        prop="remark"
        align="center"
        min-width="180"
      >
        <template #default="{ row }">
          {{ row.remark || "--" }}
        </template>
      </el-table-column>

      <el-table-column
        label="操作"
        align="center"
        min-width="140"
        fixed="right"
      >
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="handleDetail(row)">
            详情
          </el-button>
          <el-button type="primary" link size="small" @click="handleEdit(row)">
            编辑
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <AddDepositDrawer
      v-model="addDepositDrawerVisible"
      :team-id="teamId"
      :teamName="defaultTeamName"
      :record="editingRecord"
      @saved="handleDepositSaved"
    />

    <DepositDetailDrawer
      v-model="detailDrawerVisible"
      :deposit-id="detailDepositId"
      :team-name="defaultTeamName"
    />
  </div>
</template>

<script setup name="TeamDepositManage">
import { ref, getCurrentInstance, onMounted } from "vue";
import { useRoute } from "vue-router";
import AddDepositDrawer from "../drawer/AddDepositDrawer.vue";
import DepositDetailDrawer from "../drawer/DepositDetailDrawer.vue";
import { getTeamDepositList, getTeamDepositById } from "@/api/team/deposit";

const { proxy } = getCurrentInstance();
const route = useRoute();

const showSearch = ref(false);
const columns = ref([
  { key: "requiredAmount", label: "要求缴纳保证金金额", visible: true },
  { key: "actualAmount", label: "实际缴纳保证金金额", visible: true },
  { key: "depositDate", label: "保证金缴纳时间", visible: true },
  { key: "voucherFiles", label: "保证金缴纳电子凭证", visible: true },
  { key: "receiptFiles", label: "保证金收据", visible: true },
  { key: "reportingAttachment", label: "报备附件", visible: true },
  { key: "remark", label: "备注", visible: true },
]);

const tableData = ref([]);

function noop() {}

const addDepositDrawerVisible = ref(false);
const passedTeamName = ref(String(route.query.teamName || ""));
const defaultTeamName = ref(passedTeamName.value);
const teamId = ref(route.params.teamId ? Number(route.params.teamId) : undefined);
const editingRecord = ref(null);
const detailDrawerVisible = ref(false);
const detailDepositId = ref("");

function normalizeRow(row = {}) {
  return {
    ...row,
    depositDate: row.payTime || "",
    voucherFiles: row.marginPayVouchers || [],
    receiptFiles: row.marginReceipts || [],
    reportingAttachment: row.reportingAttachment || row.marginRefundVouchers || [],
    remark: row.remark ?? row.notes ?? "",
  };
}

async function fetchTableData() {
  const params = {
    pageNum: 1,
    pageSize: 1000,
    teamId: teamId.value,
  };
  try {
    const res = await getTeamDepositList(params);
    const rows = Array.isArray(res?.rows) ? res.rows : [];
    tableData.value = rows.map(normalizeRow);
    if (!defaultTeamName.value) {
      defaultTeamName.value = tableData.value?.[0]?.teamName || "";
    }
  } catch (error) {
    tableData.value = [];
  }
}

function addDeposit() {
  editingRecord.value = null;
  addDepositDrawerVisible.value = true;
}

function handleDetail(row) {
  detailDepositId.value = row?.id;
  detailDrawerVisible.value = true;
}

async function handleEdit(row) {
  if (!row?.id) return;
  try {
    const res = await getTeamDepositById({ id: row.id });
    const data = res?.data || {};
    const payFiles = data.marginPayVouchers || [];
    const receiptFiles = data.marginReceipts || [];
    const refundFiles = data.marginRefundVouchers || [];
    editingRecord.value = {
      id: data.id,
      teamId: data.teamId,
      teamName: row.teamName || defaultTeamName.value,
      needDeposit: data.needDeposit,
      isMainSubject: data.changeSubject,
      requiredAmount: data.requiredAmount,
      actualAmount: data.actualAmount,
      depositSubject: data.paySubject,
      depositMethod: data.payMethod,
      depositDate: data.payTime,
      depositNeedReceipt: data.needReceipt,
      depositReceiptProcessDate: data.receiptProcessTime,
      receivedAccountCleanupDoc: data.receivedClearance,
      receivedAccountCleanupDocDate: data.clearanceReceiveTime,
      depositVoucherFiles: payFiles,
      depositReceiptFiles: receiptFiles,
      reportingAttachment: refundFiles,
      depositRefundVoucherFiles: refundFiles,
      remark: data.remark ?? data.notes ?? "",
    };
    addDepositDrawerVisible.value = true;
  } catch (error) {
    proxy?.$modal?.msgError?.("获取保证金数据失败");
  }
}

function downloadAttachment(file) {
  const url = file?.url || file?.fileUrl;
  if (url) {
    window.open(url);
    return;
  }

  const id = file?.id || file?.fileId;
  if (id && proxy?.download) {
    const name = file?.name || file?.fileName || "附件";
    const api = file?.downloadApi || "/team/deposit/download";
    proxy.download(api, { id }, name);
    return;
  }

  proxy?.$modal?.msgWarning?.("该附件缺少下载地址");
}

function handleDepositSaved() {
  fetchTableData();
}

onMounted(() => {
  fetchTableData();
});
</script>

<style scoped>
.deposit-manage .page-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
}

.top-right-btn {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.attachment-popover {
  max-height: 260px;
  overflow-y: auto;
}

.attachment-popover__item {
  padding: 8px 6px;
  line-height: 1.2;
  word-break: break-all;
  border-bottom: 1px solid #ebeef5;
  text-align: center;
}

.attachment-popover__item:last-child {
  border-bottom: none;
}

.attachment-popover__item:hover {
  background: #f5f7fa;
  border-radius: 4px;
}
</style>

