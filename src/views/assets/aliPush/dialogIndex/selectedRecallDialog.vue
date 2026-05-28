<template>
  <el-dialog
    v-model="open"
    title="选中案件撤回"
    width="900px"
    append-to-body
    :close-on-click-modal="false"
    :before-close="handleBeforeClose"
  >
    <div v-loading="previewLoading" class="selected-recall-body">
      <div class="case-info-bar">案件信息</div>
      <el-table :data="tableRows" border class="case-info-table" size="default">
        <el-table-column prop="selectedCaseCount" label="所选案件总量" align="center" min-width="120" />
        <el-table-column prop="estimatedRecallSuccessCount" label="预计撤回成功数量" align="center" min-width="140" />
        <el-table-column align="center" min-width="160">
          <template #header>
            <span class="fail-count-header">
              <span>预计撤回失败数量</span>
              <CaseSelectionHintTooltip placement="top" inline :show-leading-icon="false">
                <p class="recall-rule-title">操作撤回阿里的案件，满足以下条件的不撤回：</p>
                <ol>
                  <li>未推送阿里或已撤回的案件不撤回；</li>
                  <li>案件的还款状态为结清还款、部分还款的案件不撤回；</li>
                  <li>案件状态为停催的案件不撤回；</li>
                  <li>案件的结清状态为已结清的案件不撤回；</li>
                  <li>案件的第三方逾期天数小于或等于10天的案件不撤回；</li>
                </ol>
              </CaseSelectionHintTooltip>
            </span>
          </template>
          <template #default="{ row }">{{ row.estimatedRecallFailCount }}</template>
        </el-table-column>
        <el-table-column prop="estimatedEntrustAmountText" label="预计成功委托总金额" align="center" min-width="180" />
      </el-table>
      <p class="warn-tip">此操作将会对案件进行撤回，是否继续？</p>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" :loading="submitting" @click="submit">确 定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import CaseSelectionHintTooltip from "@/components/CaseSelectionHintTooltip/index.vue";
import {
  externalRecallAlSelectValidate,
  externalRecallAlImportSummary,
  externalRecallAlImportConfirm,
} from "@/api/assets/casemanage.js";

const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList"]);

const open = ref(false);
const previewLoading = ref(false);
const submitting = ref(false);
const taskId = ref("");
const fileUrl = ref("");
const originalFilename = ref("");

const summary = ref({
  selectedCaseCount: 0,
  estimatedRecallSuccessCount: 0,
  estimatedRecallFailCount: 0,
  estimatedSuccessEntrustAmount: 0,
});

const tableRows = computed(() => [
  {
    selectedCaseCount: summary.value.selectedCaseCount,
    estimatedRecallSuccessCount: summary.value.estimatedRecallSuccessCount,
    estimatedRecallFailCount: summary.value.estimatedRecallFailCount,
    estimatedEntrustAmountText: proxy.numFilter(summary.value.estimatedSuccessEntrustAmount || 0),
  },
]);

/** 转为 select/validate 请求体（与选中推送一致） */
function buildSelectValidatePayload(source) {
  if (!source) return {};
  if (source.queryParams?.allQuery) {
    return { queryParams: { ...source.queryParams } };
  }
  if (source.allQuery && source.queryParams) {
    return {
      queryParams: {
        allQuery: source.allQuery,
        ...source.queryParams,
      },
    };
  }
  const ids = source.caseIds ?? source.queryParams?.caseIds;
  if (Array.isArray(ids) && ids.length) {
    return { caseIds: ids };
  }
  return source;
}

/** summary / validate 返回映射为表格展示字段 */
function mapValidateData(data) {
  const record = data || {};
  return {
    selectedCaseCount: Number(record.total ?? 0),
    estimatedRecallSuccessCount: Number(record.successCount ?? 0),
    estimatedRecallFailCount: Number(record.failCount ?? 0),
    estimatedSuccessEntrustAmount: Number(record.totalAmount ?? 0),
  };
}

function applyConfirmMeta(record) {
  const data = record || {};
  if (data.taskId) taskId.value = data.taskId;
  if (data.fileUrl) fileUrl.value = data.fileUrl;
  if (data.fileName) originalFilename.value = data.fileName;
}

function buildConfirmPayload() {
  const payload = {};
  if (taskId.value) payload.taskId = taskId.value;
  if (fileUrl.value) payload.fileUrl = fileUrl.value;
  if (originalFilename.value) payload.originalFilename = originalFilename.value;
  return payload;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** GET summary，RUNNING 时轮询直至 DONE */
async function fetchSummaryUntilDone(id) {
  const maxAttempts = 120;
  const intervalMs = 1500;
  let lastData = null;

  for (let i = 0; i < maxAttempts; i++) {
    const response = await externalRecallAlImportSummary({ taskId: id });
    lastData = response.data || {};
    if (lastData.status === "DONE") {
      return lastData;
    }
    if (lastData.status && lastData.status !== "RUNNING") {
      return lastData;
    }
    await sleep(intervalMs);
  }

  if (lastData) return lastData;
  throw new Error("校验任务汇总查询超时");
}

async function fetchPreview(sourcePayload) {
  previewLoading.value = true;
  taskId.value = "";
  fileUrl.value = "";
  originalFilename.value = "";
  try {
    const response = await externalRecallAlSelectValidate(buildSelectValidatePayload(sourcePayload));
    const data = response.data || {};
    applyConfirmMeta(data);

    if (!taskId.value) {
      proxy.$modal.msgWarning("未获取到校验任务ID");
      return;
    }

    let summaryData = data;
    if (data.status === "RUNNING") {
      summaryData = await fetchSummaryUntilDone(taskId.value);
    }
    applyConfirmMeta(summaryData);
    summary.value = mapValidateData(summaryData);
  } catch (error) {
    console.error(error);
    open.value = false;
  } finally {
    previewLoading.value = false;
  }
}

function opendialog(payload) {
  open.value = true;
  fetchPreview(payload);
}

function cancel() {
  open.value = false;
  taskId.value = "";
  fileUrl.value = "";
  originalFilename.value = "";
}

function handleBeforeClose(done) {
  if (submitting.value) return;
  done();
}

async function submit() {
  if (!taskId.value) {
    proxy.$modal.msgWarning("校验任务不存在，请关闭后重试");
    return;
  }
  submitting.value = true;
  try {
    await externalRecallAlImportConfirm(buildConfirmPayload());
    proxy.$modal.msgSuccess("操作成功");
    cancel();
    await nextTick();
    emit("getList");
  } catch (error) {
    console.error(error);
  } finally {
    submitting.value = false;
  }
}

defineExpose({ opendialog });
</script>

<style lang="scss" scoped>
.case-info-bar {
  background: #f5f7fa;
  padding: 8px 12px;
  font-weight: 600;
  color: #606266;
  border: 1px solid #ebeef5;
  border-bottom: none;
}

.case-info-table {
  width: 100%;
}

.fail-count-header {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 4px;
}

.recall-rule-title {
  margin: 0 0 8px;
  font-weight: 600;
}

.warn-tip {
  margin: 16px 0 0;
  color: #f56c6c;
  font-size: 14px;
}

.selected-recall-body {
  min-height: 120px;
}
</style>
