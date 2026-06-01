<template>
  <el-drawer
    v-model="visible"
    title="导入/更新公共档案"
    direction="rtl"
    size="880px"
    append-to-body
    destroy-on-close
    :before-close="handleBeforeClose"
    class="import-push-ali-drawer"
  >
    <div class="drawer-inner">
      <!-- <el-steps :active="activeStep" finish-status="success" align-center class="steps-bar">
        <el-step title="上传文件" />
        <el-step title="数据校验" />
        <el-step title="操作完成" />
      </el-steps> -->

      <div class="drawer-body">
        <div v-show="activeStep === 0" class="step-panel">
          <el-form label-width="100px" label-position="left">
            <el-form-item label="模板下载">
              <el-link type="primary" @click="downTemplate">
                点击下载导入模板
              </el-link>
            </el-form-item>
            <el-form-item label="上传文件">
              <ExclusiveAccountUpload
                v-model="uploadFile"
                :max-files="1"
                accept=".xls,.xlsx"
                :max-file-bytes="100 * 1024 * 1024"
                accept-tip-text="支持扩展名：.xls、.xlsx，每次只能上传单个文件"
              />
            </el-form-item>
          </el-form>
        </div>

        <!-- <div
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
        </div> -->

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
        <el-button v-if="activeStep === 0" type="primary" :disabled="!fileUrl" :loading="stepLoading" @click="handleImport">
          导 入
        </el-button>
        <!-- <template v-if="activeStep === 1">
          <el-button @click="prevStep">返回，重新上传</el-button>
          <el-button type="primary" :loading="commitLoading" @click="submitCommit">
            下一步，跳过失败数据
          </el-button>
        </template> -->
        <template v-if="activeStep === 2">
          <el-button @click="handleClose">关 闭</el-button>
          <el-button type="primary" @click="continueUpload">继续上传</el-button>
        </template>
      </div>
    </div>
  </el-drawer>
</template>

<script setup>
import ExclusiveAccountUpload from "@/components/ExclusiveAccountUpload/index.vue";
import { importLawsuitArchiveExcel } from "@/api/assets/casemanage/publicArchive";

/** 导入/更新公共档案模板类型（与 downloadTemplateByType 接口约定一致） */
const ARCHIVE_IMPORT_TEMPLATE_TYPE = 1;

const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList", "goRecord"]);

const visible = ref(false);
const activeStep = ref(0);
const stepLoading = ref(false);

const fileUrl = ref("");
/** 与 ExclusiveAccountUpload 的 v-model 同步（内含 fileUrl） */
const uploadFile = ref({ fileUrl: undefined, originalFilename: undefined });

watch(
  uploadFile,
  (val) => {
    fileUrl.value = val?.fileUrl || "";
  },
  { deep: true }
);

const CONFIRM_SUCCESS_SUB_TITLE = "导入/更新公共档案的任务已生成，请前往【资产管理-导入日志-导入档案】页面查看导入结果";

const confirmResult = ref({
  success: false,
  icon: "success",
  title: "操作成功",
  subTitle: CONFIRM_SUCCESS_SUB_TITLE,
});

function reset() {
  activeStep.value = 0;
  fileUrl.value = "";
  uploadFile.value = { fileUrl: undefined, originalFilename: undefined };
  confirmResult.value = {
    success: false,
    icon: "success",
    title: "操作成功",
    subTitle: CONFIRM_SUCCESS_SUB_TITLE,
  };
}

function open() {
  reset();
  visible.value = true;
}

function downTemplate() {
  proxy.downloadforjson(
    "/caseManage/lawsuitArchive/downloadTemplateByType",
    { type: ARCHIVE_IMPORT_TEMPLATE_TYPE },
    "公共档案导入模板.xlsx"
  );
}

async function handleImport() {
  if (!fileUrl.value) {
    proxy.$modal.msgWarning("请先上传文件");
    return;
  }
  const originalFilename = uploadFile.value?.originalFilename;
  if (!originalFilename) {
    proxy.$modal.msgWarning("缺少文件名称，请重新上传");
    return;
  }
  stepLoading.value = true;
  try {
    await importLawsuitArchiveExcel({
      fileUrl: fileUrl.value,
      originalFilename,
    });
    confirmResult.value = {
      success: true,
      icon: "success",
      title: "操作成功",
      subTitle: CONFIRM_SUCCESS_SUB_TITLE,
    };
    activeStep.value = 2;
    emit("getList");
  } finally {
    stepLoading.value = false;
  }
}

function goRecord() {
  visible.value = false;
  reset();
  // 跳转资产管理-导入日志，并默认选中“导入档案”Tab（type=10）
  proxy.$router?.push?.({
    path: "/assets/importLog",
    query: { type: "10" },
  });
  emit("getList");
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
