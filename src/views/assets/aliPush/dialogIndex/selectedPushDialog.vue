<template>
  <el-dialog
    v-model="open"
    title="选中案件推送"
    width="900px"
    append-to-body
    :close-on-click-modal="false"
    :before-close="handleBeforeClose"
  >
    <div v-loading="previewLoading" class="selected-push-body">
      <div class="case-info-bar">案件信息</div>
      <el-table :data="tableRows" border class="case-info-table" size="default">
        <el-table-column prop="selectedCaseCount" label="所选案件总量" align="center" min-width="120" />
        <el-table-column prop="estimatedPushSuccessCount" label="预计推送成功数量" align="center" min-width="140" />
        <el-table-column align="center" min-width="160">
          <template #header>
            <span class="fail-count-header">
              <span>预计推送失败数量</span>
              <CaseSelectionHintTooltip placement="top" inline :show-leading-icon="false">
                <p class="push-rule-title">推送至阿里的案件，满足以下条件的不分配：</p>
                <ol>
                  <li>已推送至阿里且未撤回的案件；</li>
                  <li>还款状态为部分还款 / 结清还款的案件不分配；</li>
                  <li>状态为停催的案件不分配；</li>
                  <li>结清状态为已结清的案件不分配；</li>
                  <li>已委案到机构——【停催库】的案件不分配；</li>
                </ol>
              </CaseSelectionHintTooltip>
            </span>
          </template>
          <template #default="{ row }">{{ row.estimatedPushFailCount }}</template>
        </el-table-column>
        <el-table-column prop="estimatedEntrustAmountText" label="预计成功委托总金额" align="center" min-width="180" />
      </el-table>
      <p class="warn-tip">此操作将会对案件进行推送，是否继续？</p>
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
  externalPushToAliSelectValidate,
  externalPushToAliImportSummary,
  externalPushToAliImportConfirm,
} from "@/api/assets/casemanage.js";

const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList"]);

const open = ref(false);
const previewLoading = ref(false);
const submitting = ref(false);
const taskId = ref("");

const summary = ref({
  selectedCaseCount: 0,
  estimatedPushSuccessCount: 0,
  estimatedPushFailCount: 0,
  estimatedSuccessEntrustAmount: 0,
});

const tableRows = computed(() => [
  {
    selectedCaseCount: summary.value.selectedCaseCount,
    estimatedPushSuccessCount: summary.value.estimatedPushSuccessCount,
    estimatedPushFailCount: summary.value.estimatedPushFailCount,
    estimatedEntrustAmountText: proxy.numFilter(summary.value.estimatedSuccessEntrustAmount || 0),
  },
]);

/** 转为 select/validate 请求体 */
function buildSelectValidatePayload(source) {
  if (!source) return {};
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

function mapValidateData(data) {
  const record = data || {};
  return {
    selectedCaseCount: Number(record.total ?? 0),
    estimatedPushSuccessCount: Number(record.successCount ?? 0),
    estimatedPushFailCount: Number(record.failCount ?? 0),
    estimatedSuccessEntrustAmount: Number(record.totalAmount ?? 0),
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchSummaryUntilDone(id) {
  const maxAttempts = 120;
  const intervalMs = 1500;
  let lastData = null;

  for (let i = 0; i < maxAttempts; i++) {
    const response = await externalPushToAliImportSummary({ taskId: id });
    lastData = response.data || response || {};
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
  try {
    const response = await externalPushToAliSelectValidate(buildSelectValidatePayload(sourcePayload));
    const data = response.data || response || {};
    taskId.value = data.taskId ?? "";

    if (!taskId.value) {
      proxy.$modal.msgWarning("未获取到校验任务ID");
      return;
    }

    let summaryData = data;
    if (data.status === "RUNNING") {
      summaryData = await fetchSummaryUntilDone(taskId.value);
    }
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
    await externalPushToAliImportConfirm({ taskId: taskId.value });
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

.push-rule-title {
  margin: 0 0 8px;
  font-weight: 600;
}

.warn-tip {
  margin: 16px 0 0;
  color: #f56c6c;
  font-size: 14px;
}

.selected-push-body {
  min-height: 120px;
}
</style>
