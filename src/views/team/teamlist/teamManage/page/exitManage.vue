<template>
  <div class="app-container exit-manage">
    <div class="page-title">退出管理</div>

    <el-row class="mb10">
      <el-col :span="12">
        <el-button type="primary" plain icon="Plus" @click="addExit">
          添加
        </el-button>
      </el-col>
      <!-- <el-col :span="12" class="top-right-btn">
        <right-toolbar
          v-model:showSearch="showSearch"
          :columns="columns"
          @queryTable="fetchTableData"
        />
      </el-col> -->
    </el-row>

    <el-table :data="tableData">
      <el-table-column type="index" label="序号" width="60" align="center" />

      <el-table-column
        v-if="columns[0].visible"
        label="机构名称"
        prop="teamName"
        align="center"
        min-width="160"
      />
      <el-table-column
        v-if="columns[1].visible"
        label="退保证金期限"
        prop="refundDepositTermText"
        align="center"
        min-width="140"
      />
      <el-table-column
        v-if="columns[2].visible"
        label="退保证金剩余天数"
        prop="refundDepositDays"
        align="center"
        min-width="160"
      />
      <el-table-column
        v-if="columns[3].visible"
        label="添加时间"
        prop="createTime"
        align="center"
        min-width="140"
      />

      <el-table-column
        v-if="columns[4].visible"
        label="机构无欠税证明"
        align="center"
        min-width="160"
      >
        <template #default="{ row }">
          <el-popover
            v-if="row.exitNoTaxCertList?.length"
            placement="bottom"
            trigger="click"
            popper-class="attachment-popper"
          >
            <template #reference>
              <el-button type="primary" link size="small">查看</el-button>
            </template>
            <div class="attachment-popover">
              <div
                v-for="(file, idx) in row.exitNoTaxCertList"
                :key="file.id || file.fileId || file.url || file.fileUrl || `${row.id}-tax-${idx}`"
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
        label="清理承诺书"
        align="center"
        min-width="140"
      >
        <template #default="{ row }">
          <el-popover
            v-if="row.clearCommitList?.length"
            placement="bottom"
            trigger="click"
            popper-class="attachment-popper"
          >
            <template #reference>
              <el-button type="primary" link size="small">查看</el-button>
            </template>
            <div class="attachment-popover">
              <div
                v-for="(file, idx) in row.clearCommitList"
                :key="file.id || file.fileId || file.url || file.fileUrl || `${row.id}-cleanup-${idx}`"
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
            修改
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <AddExitDrawer
      v-model="addExitDrawerVisible"
      :team-id="teamId"
      :teamName="defaultTeamName"
      :record="editingRecord"
      @saved="handleExitSaved"
    />

    <ExitDetailDrawer
      v-model="detailDrawerVisible"
      :exit-id="detailExitId"
      :team-name="defaultTeamName"
    />
  </div>
</template>

<script setup name="TeamExitManage">
import { ref, getCurrentInstance, onMounted } from "vue";
import { useRoute } from "vue-router";
import AddExitDrawer from "../drawer/AddExitDrawer.vue";
import ExitDetailDrawer from "../drawer/ExitDetailDrawer.vue";
import {
  getTeamExitManage,
  getTeamExitManageById,
} from "@/api/team/exitManage";

const { proxy } = getCurrentInstance();
const route = useRoute();

const showSearch = ref(false);
const columns = ref([
  { key: "teamName", label: "机构名称", visible: true },
  { key: "refundDepositTerm", label: "退保证金期限", visible: true },
  { key: "refundDepositDays", label: "退保证金剩余天数", visible: true },
  { key: "createTime", label: "添加时间", visible: true },
  { key: "exitNoTaxCertList", label: "机构无欠税证明", visible: true },
  { key: "clearCommitList", label: "清理承诺书", visible: true },
]);

const tableData = ref([]);

const addExitDrawerVisible = ref(false);
const passedTeamName = ref(String(route.query.teamName || ""));
const defaultTeamName = ref(passedTeamName.value);
const teamId = ref(route.params.teamId ? Number(route.params.teamId) : undefined);
const editingRecord = ref(null);
const detailDrawerVisible = ref(false);
const detailExitId = ref("");

function normalizeRow(row = {}) {
  return {
    ...row,
    refundDepositTermText:
      row.refundDepositTerm === 0 || row.refundDepositTerm
        ? `${row.refundDepositTerm}个月`
        : "--",
    exitNoTaxCertList: row.exitNoTaxCertList || [],
    clearCommitList: row.clearCommitList || [],
  };
}

async function fetchTableData() {
  const params = {
    pageNum: 1,
    pageSize: 1000,
    teamId: teamId.value,
  };
  try {
    const res = await getTeamExitManage(params);
    const rows = Array.isArray(res?.rows) ? res.rows : [];
    tableData.value = rows.map(normalizeRow);
    if (!defaultTeamName.value) {
      defaultTeamName.value = tableData.value?.[0]?.teamName || "";
    }
  } catch (error) {
    tableData.value = [];
  }
}

function addExit() {
  editingRecord.value = null;
  addExitDrawerVisible.value = true;
}

function handleDetail(row) {
  detailExitId.value = row?.id;
  detailDrawerVisible.value = true;
}

async function handleEdit(row) {
  if (!row?.id) return;
  try {
    const res = await getTeamExitManageById({ id: row.id });
    const data = res?.data || {};
    editingRecord.value = {
      id: data.id,
      teamId: data.teamId,
      teamName: row.teamName || defaultTeamName.value,
      refundDepositTerm: data.refundDepositTerm,
      taxClearanceFiles: data.exitNoTaxCertList || [],
      cleanupCommitmentFiles: data.clearCommitList || [],
    };
    addExitDrawerVisible.value = true;
  } catch (error) {
    proxy?.$modal?.msgError?.("获取退出管理数据失败");
  }
}

function handleExitSaved() {
  fetchTableData();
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
    const api = file?.downloadApi || "/team/exit/download";
    proxy.download(api, { id }, name);
    return;
  }

  proxy?.$modal?.msgWarning?.("该附件缺少下载地址");
}

onMounted(() => {
  fetchTableData();
});
</script>

<style scoped>
.exit-manage .page-title {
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

