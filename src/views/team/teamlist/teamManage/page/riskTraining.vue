<template>
  <div class="app-container risk-training">
    <div class="page-title">风控合规培训</div>

    <el-row class="mb10">
      <el-col :span="12">
        <el-button type="primary" plain icon="Plus" @click="addTraining">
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
        label="完成时间"
        prop="finishTime"
        align="center"
        min-width="140"
      />
      <el-table-column
        v-if="columns[2].visible"
        label="录入时间"
        prop="createTime"
        align="center"
        min-width="140"
      />

      <el-table-column
        v-if="columns[3].visible"
        label="附件"
        align="center"
        min-width="140"
      >
        <template #default="{ row }">
          <el-popover
            v-if="row.riskTrainingFile?.length"
            placement="bottom"
            trigger="click"
            popper-class="attachment-popper"
          >
            <template #reference>
              <el-button type="primary" link size="small">查看</el-button>
            </template>
            <div class="attachment-popover">
              <div
                v-for="(file, idx) in row.riskTrainingFile"
                :key="file.id || file.fileId || file.url || file.fileUrl || `${row.id}-file-${idx}`"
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

    <AddRiskTrainingDrawer
      v-model="addDrawerVisible"
      :team-id="teamId"
      :teamName="defaultTeamName"
      :record="editingRecord"
      @saved="handleSaved"
    />

    <RiskTrainingDetailDrawer
      v-model="detailDrawerVisible"
      :risk-id="detailRiskId"
      :team-name="defaultTeamName"
    />
  </div>
</template>

<script setup name="TeamRiskTraining">
import { ref, getCurrentInstance, onMounted } from "vue";
import { useRoute } from "vue-router";
import AddRiskTrainingDrawer from "../drawer/AddRiskTrainingDrawer.vue";
import RiskTrainingDetailDrawer from "../drawer/RiskTrainingDetailDrawer.vue";
import {
  getTeamRiskTrainingList,
  getTeamRiskTrainingById,
} from "@/api/team/riskTraining";

const { proxy } = getCurrentInstance();
const route = useRoute();

const showSearch = ref(false);
const columns = ref([
  { key: "teamName", label: "机构名称", visible: true },
  { key: "finishTime", label: "完成时间", visible: true },
  { key: "createTime", label: "录入时间", visible: true },
  { key: "riskTrainingFile", label: "附件", visible: true },
]);

const tableData = ref([]);

const addDrawerVisible = ref(false);
const passedTeamName = ref(String(route.query.teamName || ""));
const defaultTeamName = ref(passedTeamName.value);
const teamId = ref(route.params.teamId ? Number(route.params.teamId) : undefined);
const editingRecord = ref(null);
const detailDrawerVisible = ref(false);
const detailRiskId = ref("");

function normalizeRow(row = {}) {
  return {
    ...row,
    riskTrainingFile: row.riskTrainingFile || [],
  };
}

async function fetchTableData() {
  const params = {
    pageNum: 1,
    pageSize: 1000,
    teamId: teamId.value,
  };
  try {
    const res = await getTeamRiskTrainingList(params);
    const rows = Array.isArray(res?.rows) ? res.rows : [];
    tableData.value = rows.map(normalizeRow);
    if (!defaultTeamName.value) {
      defaultTeamName.value = tableData.value?.[0]?.teamName || "";
    }
  } catch (error) {
    tableData.value = [];
  }
}

function addTraining() {
  editingRecord.value = null;
  addDrawerVisible.value = true;
}

function handleDetail(row) {
  detailRiskId.value = row?.id;
  detailDrawerVisible.value = true;
}

async function handleEdit(row) {
  if (!row?.id) return;
  try {
    const res = await getTeamRiskTrainingById({ id: row.id });
    const data = res?.data || {};
    editingRecord.value = {
      id: data.id,
      teamId: data.teamId,
      teamName: row.teamName || defaultTeamName.value,
      trainingName: data.trainingName,
      finishTime: data.finishTime,
      files: data.riskTrainingFile || [],
    };
    addDrawerVisible.value = true;
  } catch (error) {
    proxy?.$modal?.msgError?.("获取数据失败");
  }
}

function handleSaved() {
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
    const api = file?.downloadApi || "/team/riskTraining/download";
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
.risk-training .page-title {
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

