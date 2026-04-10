<template>
  <div class="app-container contract-manage">
    <div class="page-title">合同管理</div>

    <!-- 搜索区域 -->
    <el-form
      :model="queryParams"
      class="filter-form"
      inline
      label-width="100px"
    >
      <el-form-item label="合同号">
        <el-input
          v-model="queryParams.contractNo"
          placeholder="请输入合同编号"
          clearable
          style="width: 220px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="是否完成签约">
        <el-select
          v-model="queryParams.signedFlag"
          placeholder="请选择"
          clearable
          style="width: 180px"
        >
          <el-option label="是" :value="1" />
          <el-option label="否" :value="0" />
        </el-select>
      </el-form-item>
    </el-form>

    <div class="text-center mb10">
      <el-button type="primary" icon="Search" @click="handleQuery">
        搜索
      </el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </div>

    <!-- 顶部工具栏 -->
    <el-row class="mb10">
      <el-col :span="12">
        <el-button type="primary" plain icon="Plus" @click="addContract">
          添加合同
        </el-button>
      </el-col>

        <right-toolbar
          v-model:showSearch="showSearch"
          :columns="columns"
          @queryTable="handleQuery"
        />

    </el-row>

    <!-- 状态 Tab -->
    <!-- <el-tabs v-model="statusTab" class="mb10" @tab-change="handleStatusChange">
      <el-tab-pane label="全部" name="all" />
      <el-tab-pane label="正常" name="normal" />
      <el-tab-pane label="已作废" name="void" />
    </el-tabs> -->

    <!-- 合同列表 -->
    <el-table :data="tableData" >
      <el-table-column type="index" label="序号" width="60" align="center" />
      <el-table-column
        label="机构名称"
        prop="teamName"
        align="center"
        min-width="140"
      />
      <el-table-column
        label="合同号"
        prop="contractNo"
        align="center"
        min-width="140"
        />
      <el-table-column
        label="合同状态"
        prop="contractStatus"
        align="center"
        min-width="100"
      >
        <template #default="{ row }">
          <span :style="{ color: Number(row.contractStatus) === 1 ? '#f56c6c' : '#409eff' }">
            {{ getStatusLabel(row.contractStatus) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        label="合同主体"
        prop="contractTopic"
        align="center"
        min-width="140"
      />
      <el-table-column
        label="合同签约日期"
        prop="signDate"
        align="center"
        min-width="120"
      />
      <el-table-column
        label="合同到期日"
        prop="endDate"
        align="center"
        min-width="120"
      />
      <el-table-column
        label="距合同到期剩余天数"
        prop="remainDays"
        align="center"
        min-width="150"
      />
      <el-table-column
        label="是否完成签约"
        prop="signedFlag"
        align="center"
        min-width="120"
      >
        <template #default="{ row }">
          <span>{{ isSigned(row) ? "是" : "否" }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="合同附件"
        align="center"
        min-width="120"
      >
        <template #default="{ row }">
          <el-popover
            v-if="row.teamAttachments && row.teamAttachments.length"
            placement="bottom"
            trigger="click"

            popper-class="attachment-popper"
          >
            <template #reference>
              <el-button type="primary" link size="small">查看</el-button>
            </template>
            <div class="attachment-popover">
              <div
                v-for="(file, idx) in row.teamAttachments"
                :key="file.id || file.fileId || file.url || file.fileUrl || `${row.id}-${idx}`"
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
        min-width="160"
        fixed="right"
      >
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="handleDetail(row)">
            详情
          </el-button>
          <el-button 
            type="primary" 
            link 
            size="small" 
            v-if="Number(row.contractStatus) !== 1"
            @click="handleEdit(row)"
          >
            编辑
          </el-button>
          <el-button
            type="danger"
            link
            size="small"
            v-if="Number(row.contractStatus) !== 1"
            @click="handleVoid(row)"
          >
            作废
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <AddContractDrawer
      v-model="addContractDrawerVisible"
      :team-id="teamId"
      :teamName="defaultTeamName"
      :record="editingRecord"
      @saved="handleContractSaved"
    />

    <ContractDetailDrawer
      v-model="detailDrawerVisible"
      :contract-id="detailContractId"
    />

    <el-dialog
      v-model="voidDialogVisible"
      title="提示"
      width="520px"
      append-to-body
    >
      <div class="void-dialog__content">
        <el-icon class="void-dialog__icon"><WarningFilled /></el-icon>
        <div class="void-dialog__texts">
          <div class="void-dialog__title">
            合同状态操作为“已作废”状态，是否继续？
          </div>
          <div class="void-dialog__desc">点击确认后合同会置为作废状态</div>
        </div>
      </div>
      <template #footer>
        <el-button @click="cancelVoid">取消</el-button>
        <el-button type="primary" @click="confirmVoid">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="TeamContractManage">
import { ref, reactive, getCurrentInstance, onMounted } from "vue";
import { useRoute } from "vue-router";
import { WarningFilled } from "@element-plus/icons-vue";
import AddContractDrawer from "../drawer/AddContractDrawer.vue";
import ContractDetailDrawer from "../drawer/ContractDetailDrawer.vue";
import {
  getTeamContractList,
  getTeamContractById,
  revokeTeamContract,
} from "@/api/team/contract";

const { proxy } = getCurrentInstance();
const route = useRoute();

const showSearch = ref(true);
const queryParams = reactive({
  contractNo: "",
  signedFlag: "",
});

const statusTab = ref("all");
const tableData = ref([]);

const columns = ref([
  { key: "teamName", label: "机构名称", visible: true },
  { key: "contractNo", label: "合同号", visible: true },
  { key: "contractStatus", label: "合同状态", visible: true },
  { key: "contractTopic", label: "合同主体", visible: true },
  { key: "signDate", label: "合同签约日期", visible: true },
  { key: "endDate", label: "合同到期日", visible: true },
  { key: "remainDays", label: "距合同到期剩余天数", visible: true },
  { key: "signedFlag", label: "是否完成签约", visible: true },
  { key: "teamAttachments", label: "合同附件", visible: true },
]);

const addContractDrawerVisible = ref(false);
const passedTeamName = ref(String(route.query.teamName || ""));
const defaultTeamName = ref(passedTeamName.value);
const editingRecord = ref(null);
const detailDrawerVisible = ref(false);
const detailContractId = ref("");
const teamId = ref(route.params.teamId ? Number(route.params.teamId) : undefined);

function getStatusLabel(value) {
  // contractStatus：0-正常，1-已作废
  return Number(value) === 1 ? "已作废" : "正常";
}

function isSigned(row) {
  // signedFlag：0-否，1-是（列表接口可能没有 signedFlag 字段时，会在 normalizeRow 里兜底补齐）
  return Number(row?.signedFlag) === 1;
}

function normalizeRow(row = {}) {
  // 统一前端展示字段口径，避免模板里到处判断不同字段名
  return {
    ...row,
    remainDays: row.remainDays ?? "--",
    // 对齐页面“是否完成签约”的字段口径：signedFlag(0/1)
    signedFlag:
      row.signedFlag !== undefined && row.signedFlag !== null
        ? Number(row.signedFlag)
        : Number(row.hasContractAttachment),
    teamAttachments: row.teamAttachments || [],
  };
}

async function fetchTableData() {
  // tab=全部时不传 contractStatus；tab=正常/已作废时按接口约定传 0/1
  // 由于 tab 已被注释，固定不传 contractStatus
  const params = {
    pageNum: 1,
    pageSize: 10,
    contractNo: queryParams.contractNo?.trim() || undefined,
    signedFlag:
      queryParams.signedFlag === "" ? undefined : Number(queryParams.signedFlag) || undefined,
    teamId: teamId.value,
    // 移除 statusTab 相关逻辑，固定不传 contractStatus
  };

  try {
    const res = await getTeamContractList(params);
    const rows = Array.isArray(res?.rows) ? res.rows : [];
    tableData.value = rows.map(normalizeRow);
    // 如果是从`团队列表`透传进入，则优先使用透传的机构名称；否则兜底使用接口首行
    if (!defaultTeamName.value) {
      defaultTeamName.value = tableData.value?.[0]?.teamName || "";
    }
  } catch (error) {
    tableData.value = [];
  }
}

function handleQuery() {
  fetchTableData();
}

function resetQuery() {
  queryParams.contractNo = "";
  queryParams.signedFlag = "";
  statusTab.value = "all";
  fetchTableData();
}

// 由于状态 Tab 已被注释，此函数暂时不使用
// function handleStatusChange() {
//   fetchTableData();
// }

function addContract() {
  // 从表格“机构名称”列取值：默认取当前列表第一行
  // 若列表为空，保留当前默认值，避免抽屉内机构名称被置空
  if (!defaultTeamName.value) {
    defaultTeamName.value = tableData.value?.[0]?.teamName || "";
  }
  editingRecord.value = null;
  addContractDrawerVisible.value = true;
}

function handleDetail(row) {
  detailContractId.value = row?.id;
  detailDrawerVisible.value = true;
}

async function handleEdit(row) {
  if (!row?.id) return;
  try {
    const res = await getTeamContractById({ id: row.id });
    const data = res?.data || {};
    editingRecord.value = {
      id: data.id,
      teamId: data.teamId,
      teamName: row.teamName || defaultTeamName.value,
      contractNo: data.contractNo,
      contractAddress: data.contractAddress,
      contractTopic: data.contractTopic,
      contractPeriod: data.contractTerm,
      signDate: data.signDate,
      endDate: data.endDate,
      contractStatus: data.contractStatus,
      contractFiles: data.teamAttachments || [],
    };
    if (!defaultTeamName.value) {
      defaultTeamName.value = row.teamName || "";
    }
    addContractDrawerVisible.value = true;
  } catch (error) {
    proxy?.$modal?.msgError?.("获取合同数据失败");
  }
}

const voidDialogVisible = ref(false);
const voidingRow = ref(null);

function handleVoid(row) {
  if (!row?.id) return;
  // 已作废的记录不允许再次作废
  if (Number(row.contractStatus) === 1) {
    proxy?.$modal?.msgWarning?.("该合同已作废");
    return;
  }
  voidingRow.value = row;
  voidDialogVisible.value = true;
}

async function confirmVoid() {
  const row = voidingRow.value;
  if (!row?.id) {
    voidDialogVisible.value = false;
    return;
  }
  try {
    await revokeTeamContract({ id: row.id });
    proxy?.$modal?.msgSuccess?.("作废成功");
    fetchTableData();
  } finally {
    voidDialogVisible.value = false;
    voidingRow.value = null;
  }
}

function cancelVoid() {
  voidDialogVisible.value = false;
  voidingRow.value = null;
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
    // 约定：如果后端提供下载接口，可在附件对象上带 downloadApi；否则使用默认值（按需改成实际接口）
    const api = file?.downloadApi || "/team/contract/download";
    proxy.download(api, { id }, name);
    return;
  }

  proxy?.$modal?.msgWarning?.("该附件缺少下载地址");
}

function handleContractSaved() {
  fetchTableData();
}

onMounted(() => {
  fetchTableData();
});
</script>

<style scoped>
.contract-manage .page-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
}

.filter-form {
  margin-bottom: 12px;
}

.top-right-btn {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.link-text {
  color: var(--theme, #409eff);
  cursor: pointer;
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
  text-align: center
}

.attachment-popover__item:last-child {
  border-bottom: none;
}

.attachment-popover__item:hover {
  background: #f5f7fa;
  border-radius: 4px;
}

.void-dialog__content {
  padding: 6px 4px;
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.void-dialog__icon {
  font-size: 33px;
  color: #ffbe5c;
  flex: 0 0 auto;
  margin-top: 2px;
}

.void-dialog__texts {
  flex: 1 1 auto;
}

.void-dialog__title {
  color: #303133;
  font-size: 14px;
  line-height: 22px;
}

.void-dialog__desc {
  margin-top: 6px;
  color: #909399;
  font-size: 13px;
  line-height: 20px;
}
</style>
