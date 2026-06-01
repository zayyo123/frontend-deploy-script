<template>
  <el-drawer
    v-model="visible"
    title="导入案件推送至阿里"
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
          <el-form label-width="100px" label-position="left">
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
          element-loading-text=" 正在加载中，请稍候…"
        >
          <template v-if="!validateStepLoading">
          <div class="validate-summary">
            <span>
              本次总导入数据量：{{ totalImport }}，校验成功数量：{{ successNum }}，校验失败数量：{{
                failNum
              }}
            </span>
            <CaseSelectionHintTooltip placement="top" inline>
              <p style="font-weight: 600">操作推送至阿里的案件，满足以下条件的不推送：</p>
              <ol>
                <li>已推送阿里且未撤回的案件不推送；</li>
                <li>案件的还款状态为结清还款、部分还款的案件不推送；</li>
                <li>案件状态为停催的案件不推送；</li>
                <li>案件的结清状态为已结清的案件不推送；</li>
                <li>案件已委案机构-【停催库】的案件不推送；</li>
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
        <el-button v-if="activeStep === 0" type="primary" :disabled="!fileUrl" :loading="stepLoading" @click="goValidate">
          下一步
        </el-button>
        <template v-if="activeStep === 1">
          <el-button @click="prevStep">返回，重新上传</el-button>
          <el-button type="primary" :loading="commitLoading" @click="submitCommit">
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
  externalPushToAliImportUpload,
  externalPushToAliImportSummary,
  externalPushToAliImportFailures,
  externalPushToAliImportConfirm,
} from "@/api/assets/casemanage.js";

const { proxy } = getCurrentInstance();
const router = useRouter();
const emit = defineEmits(["getList", "goRecord"]);

const visible = ref(false);
const activeStep = ref(0);
const stepLoading = ref(false);
const validateStepLoading = ref(false);
const commitLoading = ref(false);
const tableLoading = ref(false);

const fileUrl = ref("");
/** 与 ExclusiveAccountUpload 的 v-model 同步（内含 fileUrl） */
const uploadFile = ref({ fileUrl: undefined, originalFilename: undefined });
/** 变更 key 强制重置上传组件展示 */
const uploadKey = ref(0);

watch(
  uploadFile,
  (val) => {
    fileUrl.value = val?.fileUrl || "";
  },
  { deep: true }
);

/** 校验任务 ID（upload 接口返回，用于查询失败明细与确认推送） */
const taskId = ref("");
const importBatchId = ref("");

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
  "导入案件推送至阿里的任务已生成，请前往【第三方案件-推送及撤回记录-案件推送】页面查看推送结果";

const confirmResult = ref({
  success: false,
  icon: "success",
  title: "操作成功",
  subTitle: CONFIRM_SUCCESS_SUB_TITLE,
});

const canExportFail = computed(() => {
  return !!(taskId.value && failNum.value > 0);
});

const TEMPLATE_EXPORT_URL = "/caseManage/allocation/export";

function reset() {
  activeStep.value = 0;
  fileUrl.value = "";
  taskId.value = "";
  importBatchId.value = "";
  validateStepLoading.value = false;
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
    subTitle: CONFIRM_SUCCESS_SUB_TITLE,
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

function open() {
  reset();
  visible.value = true;
}

function downTemplate() {
  const suffix = formatDate1(new Date(), "yyyyMMdd");
  proxy.download(TEMPLATE_EXPORT_URL, {}, "推送至阿里案件模板_" + suffix + ".xlsx");
}

/** upload 接口：仅保存 taskId、文件信息 */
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

/** summary 接口：填充顶部统计与失败列表策略 */
function applySummaryPayload(record) {
  const data = record || {};
  if (data.fileUrl) fileUrl.value = data.fileUrl;
  if (data.fileName) {
    uploadFile.value = {
      ...uploadFile.value,
      originalFilename: data.fileName,
    };
  }
  totalImport.value = Number(data.total ?? data.totalImport ?? data.totalCount ?? 0);
  successNum.value = Number(data.successCount ?? data.successNum ?? data.success ?? 0);
  failNum.value = Number(data.failCount ?? data.failNum ?? data.fail ?? 0);

  validatePage.pageNum = 1;
  validateRows.value = [];
  validateTotal.value = failNum.value > 0 ? failNum.value : 0;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** upload 完成后按 taskId 拉取汇总；RUNNING 时轮询直至 DONE */
async function fetchSummaryUntilDone(id) {
  const maxAttempts = 120;
  const intervalMs = 1500;
  let lastData = null;

  for (let i = 0; i < maxAttempts; i++) {
    const response = await externalPushToAliImportSummary({ taskId: id });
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

/** 校验失败明细分页：GET externalPushAl/import/failures */
async function loadFailureList() {
  if (!taskId.value) return;
  tableLoading.value = true;
  try {
    const response = await externalPushToAliImportFailures({
      taskId: taskId.value,
      pageNum: validatePage.pageNum,
      pageSize: validatePage.pageSize,
    });
    validateRows.value = response.rows ?? [];
    if (response.total != null) {
      validateTotal.value = Number(response.total);
    }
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
    const uploadRes = await externalPushToAliImportUpload({
      fileUrl: fileUrl.value,
      originalFilename: uploadFile.value?.originalFilename || "",
    });
    applyUploadMeta(uploadRes.data);

    if (!taskId.value) {
      proxy.$modal.msgWarning("未获取到校验任务ID");
      activeStep.value = 0;
      return;
    }

    const summaryData = await fetchSummaryUntilDone(taskId.value);
    applySummaryPayload(summaryData);

    if (failNum.value > 0 && taskId.value) {
      await loadFailureList();
    }
  } catch (error) {
    activeStep.value = 0;
    console.error(error);
  } finally {
    validateStepLoading.value = false;
    stepLoading.value = false;
  }
}

function handleValidatePagination() {
  loadFailureList();
}

/** 返回第一步：清空已上传文件与校验数据 */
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
  totalImport.value = 0;
  successNum.value = 0;
  failNum.value = 0;
  validateRows.value = [];
  validateTotal.value = 0;
  validatePage.pageNum = 1;
  validatePage.pageSize = 10;
}

function prevStep() {
  resetToUploadStep();
}

function exportValidateFail() {
  if (!taskId.value) {
    proxy.$modal.msgWarning("暂无校验失败数据");
    return;
  }
  const suffix = formatDate1(new Date(), "yyyyMMdd");
  downloadGet(
    "/caseManage/externalPushAl/import/failures/export",
    { taskId: taskId.value },
    "校验失败_" + suffix + ".xlsx"
  );
}

async function submitCommit() {
  commitLoading.value = true;
  try {
    const res = await externalPushToAliImportConfirm(buildConfirmPayload());
    setConfirmResultSuccess(res);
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
