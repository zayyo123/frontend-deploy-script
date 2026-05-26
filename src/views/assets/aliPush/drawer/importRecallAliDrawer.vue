<template>
  <el-drawer
    v-model="visible"
    :title="isSelectedMode ? '选中案件撤回' : '导入案件撤回'"
    direction="rtl"
    size="880px"
    append-to-body
    destroy-on-close
    :before-close="handleBeforeClose"
    class="import-push-ali-drawer"
  >
    <div class="drawer-inner">
      <el-steps :active="activeStep" finish-status="success" align-center class="steps-bar">
        <el-step title="上传文件" />
        <el-step title="数据校验" />
        <el-step title="操作完成" />
      </el-steps>

      <div class="drawer-body">
        <div v-show="activeStep === 0" class="step-panel">
          <div v-if="isSelectedMode" v-loading="stepLoading" class="selected-validating">
            正在加载中，请稍候…
          </div>
          <el-form v-else label-width="100px" label-position="left">
            <el-form-item label="模板下载">
              <el-link type="primary" @click="downTemplate">
                点击下载导入模板（支持5万条数据）
              </el-link>
            </el-form-item>
            <el-form-item label="上传文件">
              <ExclusiveAccountUpload
                :key="uploadKey"
                v-model="uploadFile"
                :max-files="1"
                accept=".xls,.xlsx"
                :max-file-bytes="100 * 1024 * 1024"
                accept-tip-text="支持扩展名：.xls、.xlsx，每次只能上传单个文件"
              />
            </el-form-item>
          </el-form>
        </div>

        <div
          v-show="activeStep === 1"
          class="step-panel validate-step-panel"
          v-loading="validateStepLoading"
          element-loading-text="正在校验，请稍候"
        >
          <template v-if="!validateStepLoading">
          <div class="validate-summary">
            <span>
              本次总导入数据量：{{ totalImport }}，校验成功数量：{{ successNum }}，校验失败数量：{{
                failNum
              }}
            </span>
            <CaseSelectionHintTooltip placement="top" inline>
              <p style="font-weight: 600">操作撤回阿里的案件，满足以下条件的不撤回：</p>
              <ol>
                <li>未推送阿里或已撤回的案件不撤回；</li>
                <li>案件的还款状态为结清还款、部分还款的案件不撤回；</li>
                <li>案件状态为停催的案件不撤回；</li>
                <li>案件的结清状态为已结清的案件不撤回；</li>
              </ol>
            </CaseSelectionHintTooltip>
            <el-button
              type="warning"
              plain
              class="export-fail-btn"
              :disabled="failNum <= 0 || !canExportFail"
              @click="exportValidateFail"
            >
              校验失败导出
            </el-button>
          </div>

          <el-table v-loading="tableLoading" :data="validateRows" border stripe max-height="420">
            <el-table-column label="行号" prop="rowNo" width="70" align="center" />
            <el-table-column label="案件ID" prop="caseId" min-width="110" align="center">
              <template #default="{ row }">
                <el-link v-if="row.caseId" type="primary" @click="toCaseDetail(row.caseId)">
                  {{ row.caseId }}
                </el-link>
                <span v-else>—</span>
              </template>
            </el-table-column>
            <el-table-column label="合同号" prop="ycContractNo" min-width="100" show-overflow-tooltip />
            <el-table-column label="借据号" prop="contractNo" min-width="100" show-overflow-tooltip />
            <el-table-column label="分配状态" prop="allocatedStateStr" min-width="100" show-overflow-tooltip />
            <el-table-column label="结清状态" prop="settlementStatusStr" min-width="90" show-overflow-tooltip />
            <el-table-column label="还款状态" prop="repaymentStatusStr" min-width="90" show-overflow-tooltip />
            <el-table-column label="产品类型" prop="productName" min-width="100" show-overflow-tooltip />
            <el-table-column label="资产包名称" prop="packageName" min-width="120" show-overflow-tooltip />
            <el-table-column label="校验结果" prop="validateResult" width="90" align="center">
              <template #default="{ row }">
                <span :class="row.validateResult === '成功' ? 'text-success' : 'text-danger'">
                  {{ row.validateResult || "失败" }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="原因" prop="reason" min-width="160" show-overflow-tooltip />
          </el-table>

          <pagination
            v-show="validateTotal > 0"
            :total="validateTotal"
            v-model:page="validatePage.pageNum"
            v-model:limit="validatePage.pageSize"
            @pagination="handleValidatePagination"
          />
          </template>
        </div>

        <div v-show="activeStep === 2" class="step-panel step-done">
          <el-result
            :icon="confirmResult.icon"
            :title="confirmResult.title"
            :sub-title="confirmResult.subTitle"
          >
            <template v-if="confirmResult.success" #extra>
              <el-link type="primary" @click="goRecord">立即前往</el-link>
            </template>
          </el-result>
        </div>
      </div>

      <div class="drawer-footer">
        <el-button v-if="activeStep < 2" @click="handleCancel">取 消</el-button>
        <el-button
          v-if="activeStep === 0 && !isSelectedMode"
          type="primary"
          :disabled="!fileUrl"
          :loading="stepLoading"
          @click="goValidate"
        >
          下一步
        </el-button>
        <template v-if="activeStep === 1">
          <el-button @click="prevStep">返回，重新上传</el-button>
          <el-button
            type="primary"
            :loading="commitLoading"
            :disabled="!isSelectedMode && !taskId"
            @click="submitCommit"
          >
            下一步，跳过失败数据
          </el-button>
        </template>
        <template v-if="activeStep === 2">
          <el-button @click="handleClose">关 闭</el-button>
          <el-button type="primary" @click="continueUpload">继续上传</el-button>
        </template>
      </div>
    </div>
  </el-drawer>
</template>

<script setup>
import { formatDate1 } from "@/utils/getTime";
import { downloadGet } from "@/utils/request";
import ExclusiveAccountUpload from "@/components/ExclusiveAccountUpload/index.vue";
import CaseSelectionHintTooltip from "@/components/CaseSelectionHintTooltip/index.vue";
import {
  externalRecallAlImportUpload,
  externalRecallAlImportSummary,
  externalRecallAlImportFailures,
  externalRecallAlImportFailuresExportUrl,
  externalRecallAlImportConfirm,
  externalRevokePushToAliImportValidateList,
  externalRevokePushToAliImportCommit,
  externalRevokePushToAliSelectValidate,
} from "@/api/assets/casemanage.js";

const { proxy } = getCurrentInstance();
const router = useRouter();
const emit = defineEmits(["getList", "goRecord"]);

const visible = ref(false);
const isSelectedMode = ref(false);
const selectedPayload = ref(null);
const activeStep = ref(0);
const stepLoading = ref(false);
const validateStepLoading = ref(false);
const commitLoading = ref(false);
const tableLoading = ref(false);

const fileUrl = ref("");
/** 与 ExclusiveAccountUpload 的 v-model 同步（内含 fileUrl） */
const uploadFile = ref({ fileUrl: undefined, originalFilename: undefined });
const uploadKey = ref(0);

watch(
  uploadFile,
  (val) => {
    fileUrl.value = val?.fileUrl || "";
  },
  { deep: true }
);

/** 校验任务 ID（upload 接口返回，用于查询失败明细与确认撤回） */
const taskId = ref("");
const importBatchId = ref("");
const useServerList = ref(false);
const cachedFailRows = ref([]);

const totalImport = ref(0);
const successNum = ref(0);
const failNum = ref(0);

const validateRows = ref([]);
const validateTotal = ref(0);
const validatePage = reactive({
  pageNum: 1,
  pageSize: 10,
});

const CONFIRM_SUCCESS_SUB_TITLE =
  "导入案件撤回的任务已生成，请前往【第三方案件-推送及撤回记录-案件撤回】页面查看撤回结果";

const confirmResult = ref({
  success: false,
  icon: "success",
  title: "操作成功",
  subTitle: CONFIRM_SUCCESS_SUB_TITLE,
});

const canExportFail = computed(() => {
  if (isSelectedMode.value) {
    return !!(importBatchId.value || cachedFailRows.value.length);
  }
  return !!(taskId.value && failNum.value > 0);
});

const TEMPLATE_EXPORT_URL = "/caseManage/allocation/export";

function buildSelectValidatePayload(source) {
  if (!source) return {};
  if (source.queryParams?.allQuery) {
    return { queryParams: { ...source.queryParams } };
  }
  const ids = source.caseIds ?? source.queryParams?.caseIds;
  if (Array.isArray(ids) && ids.length) {
    return { caseIds: ids };
  }
  return source;
}

function hasSelectPayload(payload) {
  if (!payload) return false;
  if (payload.queryParams?.allQuery) return true;
  const ids = payload.caseIds ?? payload.queryParams?.caseIds;
  return Array.isArray(ids) && ids.length > 0;
}

function reset() {
  isSelectedMode.value = false;
  selectedPayload.value = null;
  activeStep.value = 0;
  fileUrl.value = "";
  taskId.value = "";
  validateStepLoading.value = false;
  importBatchId.value = "";
  useServerList.value = false;
  cachedFailRows.value = [];
  totalImport.value = 0;
  successNum.value = 0;
  failNum.value = 0;
  validateRows.value = [];
  validateTotal.value = 0;
  validatePage.pageNum = 1;
  validatePage.pageSize = 10;
  uploadFile.value = { fileUrl: undefined, originalFilename: undefined };
  uploadKey.value += 1;
  confirmResult.value = {
    success: false,
    icon: "success",
    title: "操作成功",
    subTitle: CONFIRM_SUCCESS_SUB_TITLE,
  };
}

/** 导入模式：返回第一步并清空上传与校验数据 */
function resetToUploadStep() {
  activeStep.value = 0;
  fileUrl.value = "";
  taskId.value = "";
  importBatchId.value = "";
  uploadFile.value = { fileUrl: undefined, originalFilename: undefined };
  uploadKey.value += 1;
  validateStepLoading.value = false;
  stepLoading.value = false;
  commitLoading.value = false;
  tableLoading.value = false;
  useServerList.value = false;
  cachedFailRows.value = [];
  totalImport.value = 0;
  successNum.value = 0;
  failNum.value = 0;
  validateRows.value = [];
  validateTotal.value = 0;
  validatePage.pageNum = 1;
  validatePage.pageSize = 10;
}

function open(payload) {
  reset();
  visible.value = true;
  if (hasSelectPayload(payload)) {
    isSelectedMode.value = true;
    selectedPayload.value = payload;
    nextTick(() => runSelectedValidate());
  }
}

async function runSelectedValidate() {
  stepLoading.value = true;
  try {
    const response = await externalRevokePushToAliSelectValidate(
      buildSelectValidatePayload(selectedPayload.value)
    );
    applyValidatePayload(response.data ?? response);
    activeStep.value = 1;
    if (useServerList.value && importBatchId.value) {
      await loadValidateListFromServer();
    }
  } catch (error) {
    console.error(error);
    visible.value = false;
    reset();
  } finally {
    stepLoading.value = false;
  }
}

function downTemplate() {
  const suffix = formatDate1(new Date(), "yyyyMMdd");
  proxy.download(TEMPLATE_EXPORT_URL, {}, "撤回阿里案件模板_" + suffix + ".xlsx");
}

/** 确认撤回：taskId / fileUrl / originalFilename（均为 upload、summary 回填） */
function buildConfirmPayload() {
  const payload = {};
  if (taskId.value) payload.taskId = taskId.value;
  if (fileUrl.value) payload.fileUrl = fileUrl.value;
  const filename = uploadFile.value?.originalFilename;
  if (filename) payload.originalFilename = filename;
  return payload;
}

function setConfirmResultSuccess(data) {
  confirmResult.value = {
    success: true,
    icon: "success",
    title: "操作成功",
    subTitle:  CONFIRM_SUCCESS_SUB_TITLE,
  };
}

function setConfirmResultFail(message) {
  confirmResult.value = {
    success: false,
    icon: "warning",
    title: "提示",
    subTitle: message || "操作未完成，请重新选择",
  };
}

/** upload 接口：仅保存 taskId、文件信息（第二步统计由 summary 接口单独获取） */
function applyUploadMeta(record) {
  const data = record || {};
  taskId.value = data.taskId ?? "";
  importBatchId.value = taskId.value || data.importBatchId || data.batchId || "";
  if (data.fileUrl) fileUrl.value = data.fileUrl;
  if (data.fileName) {
    uploadFile.value = {
      ...uploadFile.value,
      originalFilename: data.fileName,
    };
  }
}

/** summary 接口 data：填充第二步顶部统计（total / successCount / failCount） */
function applySummaryPayload(record) {
  const data = record || {};
  if (data.taskId) taskId.value = data.taskId;
  if (data.fileUrl) fileUrl.value = data.fileUrl;
  if (data.fileName) {
    uploadFile.value = {
      ...uploadFile.value,
      originalFilename: data.fileName,
    };
  }
  totalImport.value = Number(data.total ?? 0);
  successNum.value = Number(data.successCount ?? 0);
  failNum.value = Number(data.failCount ?? 0);

  validatePage.pageNum = 1;
  validateRows.value = [];
  // 导入模式表格 total 由 failures 接口返回；选中模式沿用 failNum
  if (!isSelectedMode.value) {
    validateTotal.value = 0;
  } else {
    validateTotal.value = failNum.value > 0 ? failNum.value : 0;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** GET /caseManage/externalRecallAl/import/summary?taskId=xxx；RUNNING 时轮询直至 DONE */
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

/** 第二步：按 taskId 拉取 summary 并更新统计展示 */
async function loadImportStepSummary() {
  if (!taskId.value) {
    proxy.$modal.msgWarning("未获取到校验任务ID");
    return false;
  }
  const summaryData = await fetchSummaryUntilDone(taskId.value);
  applySummaryPayload(summaryData);
  return true;
}

/** 导入模式：GET /caseManage/externalRecallAl/import/failures 分页加载校验失败表格 */
async function loadImportFailureList() {
  if (!taskId.value) return;
  tableLoading.value = true;
  try {
    const response = await externalRecallAlImportFailures({
      taskId: taskId.value,
      pageNum: validatePage.pageNum,
      pageSize: validatePage.pageSize,
    });
    validateRows.value = response.rows ?? [];
    validateTotal.value = Number(response.total ?? 0);
  } finally {
    tableLoading.value = false;
  }
}

function applyValidatePayload(data) {
  const record = data || {};
  importBatchId.value = record.importBatchId ?? record.batchId ?? "";
  totalImport.value = Number(record.totalImport ?? record.total ?? record.totalCount ?? 0);
  successNum.value = Number(record.successNum ?? record.successCount ?? record.success ?? 0);
  failNum.value = Number(record.failNum ?? record.failCount ?? record.fail ?? 0);

  const rows = record.failRows ?? record.rows ?? record.list ?? [];
  if (Array.isArray(rows) && rows.length > 0) {
    useServerList.value = false;
    cachedFailRows.value = normalizeFailRows(rows);
    validateTotal.value = cachedFailRows.value.length;
    validatePage.pageNum = 1;
    sliceClientPage();
    return;
  }

  if (importBatchId.value) {
    useServerList.value = true;
    validateTotal.value = Number(
      record.failTotal ?? record.failNum ?? record.failCount ?? failNum.value ?? 0
    );
    validatePage.pageNum = 1;
    validateRows.value = [];
    return;
  }

  validateRows.value = [];
  validateTotal.value = 0;
}

function normalizeFailRows(rows) {
  return rows.map((item) => ({
    lineNum: item.lineNum ?? item.rowNo ?? item.rowNum ?? item.line ?? "",
    caseId: item.caseId ?? item.caseID ?? "",
    contractNo: item.contractNo ?? item.ycContractNo ?? "",
    loanNo: item.loanNo ?? item.ioNo ?? "",
    allocateStatus: item.allocateStatus ?? item.caseStateStr ?? "",
    settleStatus: item.settleStatus ?? item.settlementStatus ?? "",
    repaymentStatus: item.repaymentStatus ?? item.repaymentState ?? "",
    productType: item.productType ?? item.productName ?? "",
    packageName: item.packageName ?? item.assetPackageName ?? "",
    validateResult: item.validateResult ?? item.checkResult ?? "失败",
    reason: item.reason ?? item.failReason ?? item.msg ?? "",
  }));
}

function sliceClientPage() {
  const start = (validatePage.pageNum - 1) * validatePage.pageSize;
  validateRows.value = cachedFailRows.value.slice(start, start + validatePage.pageSize);
}

async function loadValidateListFromServer() {
  if (!importBatchId.value) return;
  tableLoading.value = true;
  try {
    const response = await externalRevokePushToAliImportValidateList({
      importBatchId: importBatchId.value,
      pageNum: validatePage.pageNum,
      pageSize: validatePage.pageSize,
    });
    const rows = response.rows ?? response.data?.rows ?? [];
    validateRows.value = normalizeFailRows(rows);
    const total = response.total ?? response.data?.total;
    if (total != null) validateTotal.value = Number(total);
  } finally {
    tableLoading.value = false;
  }
}

async function goValidate() {
  if (!fileUrl.value) {
    proxy.$modal.msgWarning("请先上传文件");
    return;
  }
  activeStep.value = 1;
  validateStepLoading.value = true;
  stepLoading.value = true;
  try {
    const uploadRes = await externalRecallAlImportUpload({
      fileUrl: fileUrl.value,
      originalFilename: uploadFile.value?.originalFilename || "",
    });
    applyUploadMeta(uploadRes.data);

    const summaryOk = await loadImportStepSummary();
    if (!summaryOk) {
      activeStep.value = 0;
      return;
    }

    await loadImportFailureList();
  } catch (error) {
    activeStep.value = 0;
    console.error(error);
  } finally {
    validateStepLoading.value = false;
    stepLoading.value = false;
  }
}

function handleValidatePagination() {
  if (isSelectedMode.value) {
    if (useServerList.value) {
      loadValidateListFromServer();
    } else {
      sliceClientPage();
    }
    return;
  }
  loadImportFailureList();
}

function prevStep() {
  if (isSelectedMode.value) {
    handleCancel();
    return;
  }
  resetToUploadStep();
}

/** 导入模式：GET externalRecallAl/import/failures/export，参数 taskId */
function exportImportValidateFail() {
  if (!taskId.value) {
    proxy.$modal.msgWarning("暂无校验失败数据");
    return;
  }
  const suffix = formatDate1(new Date(), "yyyyMMdd");
  downloadGet(
    externalRecallAlImportFailuresExportUrl,
    { taskId: taskId.value },
    "校验失败_" + suffix + ".xlsx"
  );
}

function exportValidateFail() {
  if (!isSelectedMode.value) {
    exportImportValidateFail();
    return;
  }
  if (importBatchId.value) {
    const suffix = formatDate1(new Date(), "yyyyMMdd");
    proxy.download(
      "/caseManage/case/manage/externalRevokePushToAlImport/exportValidateFail",
      { importBatchId: importBatchId.value },
      "校验失败_" + suffix + ".xlsx"
    );
    return;
  }
  if (cachedFailRows.value.length === 0) {
    proxy.$modal.msgWarning("暂无校验失败数据");
    return;
  }
  let csv = "";
  cachedFailRows.value.forEach((row) => {
    const reasonCell = '"' + String(row.reason || "").replace(/"/g, '""') + '"';
    csv +=
      "行号," +
      row.lineNum +
      ",案件ID," +
      row.caseId +
      ",合同号," +
      row.contractNo +
      ",借据号," +
      row.loanNo +
      ",分配状态," +
      row.allocateStatus +
      ",结清状态," +
      row.settleStatus +
      ",还款状态," +
      row.repaymentStatus +
      ",产品类型," +
      row.productType +
      ",资产包名称," +
      row.packageName +
      ",校验结果," +
      row.validateResult +
      ",原因," +
      reasonCell +
      "\n";
  });
  const bom = "\uFEFF";
  const blob = new Blob([bom + csv], {
    type: "text/csv;charset=utf-8",
  });
  const blobUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = blobUrl;
  anchor.download = "校验失败_" + formatDate1(new Date(), "yyyyMMdd") + ".csv";
  anchor.click();
  URL.revokeObjectURL(blobUrl);
}

async function submitCommit() {
  commitLoading.value = true;
  try {
    if (isSelectedMode.value) {
      const payload = importBatchId.value
        ? { importBatchId: importBatchId.value }
        : { fileUrl: fileUrl.value };
      await externalRevokePushToAliImportCommit(payload);
      setConfirmResultSuccess();
    } else {
      if (!taskId.value) {
        proxy.$modal.msgWarning("未获取到校验任务ID");
        return;
      }
      const res = await externalRecallAlImportConfirm(buildConfirmPayload());
      setConfirmResultSuccess(res);
    }
    activeStep.value = 2;
    emit("getList");
  } catch (error) {
    setConfirmResultFail(error?.message);
    activeStep.value = 2;
    console.error(error);
  } finally {
    commitLoading.value = false;
  }
}

/** 与 caseManage/index 一致：直跳详情；先关抽屉并清除 body 滚动锁，避免 append-to-body 导致空白页 */
function clearBodyPopupLock() {
  document.body.classList.remove("el-popup-parent--hidden");
  document.body.style.removeProperty("overflow");
  document.body.style.removeProperty("padding-right");
}

function toCaseDetail(caseId) {
  const id = String(caseId ?? "").trim();
  if (!id) return;
  if (!/^\d+$/.test(id)) {
    proxy.$modal.msgWarning("案件ID格式不正确，无法打开案件详情");
    return;
  }
  visible.value = false;
  nextTick(() => {
    clearBodyPopupLock();
    router.push({ path: `/assets/caseManage-details/caseDetails/${id}` });
  });
}

function goRecord() {
  visible.value = false;
  reset();
  emit("goRecord");
}

/** 第三步：回到第一步，重新上传导入 */
function continueUpload() {
  reset();
}

function handleClose() {
  visible.value = false;
  reset();
}

function handleCancel() {
  visible.value = false;
  reset();
}

function handleBeforeClose(done) {
  reset();
  done();
}

defineExpose({
  open,
});
</script>

<style lang="scss" scoped>
.import-push-ali-drawer {
  :deep(.el-drawer__header) {
    margin-bottom: 0;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }
}

.drawer-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 400px;
}

.steps-bar {
  margin-bottom: 24px;
}

.drawer-body {
  flex: 1;
  overflow: auto;
  padding-right: 4px;
}

.step-panel {
  padding-top: 8px;
}

.validate-step-panel {
  min-height: 320px;
}

.step-done {
  padding: 40px 0;
}

.selected-validating {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--el-text-color-secondary);
  font-size: 14px;
}

.validate-summary {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.export-fail-btn {
  margin-left: auto;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 16px;
  margin-top: 16px;
  border-top: 1px solid var(--el-border-color-lighter);
}

.text-danger {
  color: var(--el-color-danger);
}

.text-success {
  color: var(--el-color-success);
}

.el-icon--upload {
  font-size: 48px;
  color: var(--el-color-primary);
  margin-bottom: 8px;
}
</style>
