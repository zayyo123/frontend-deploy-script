<template>
  <div>
    <el-form
      class="form-content h-50 mt20"
      :class="{ 'h-auto': showSearch }"
      :model="queryParams"
      ref="queryRef"
      inline
      label-width="140px"
    >
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId" 
          placeholder="请输入案件ID"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="机构/操作人" prop="applicant">
        <el-input
          v-model="queryParams.applicant"
          placeholder="请输入机构/操作人"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="债务人名称" prop="debtorName">
        <el-input
          v-model="queryParams.debtorName"
          placeholder="请输入债务人名称"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="申请时间" prop="applicationTime">
        <el-date-picker
          v-model="queryParams.applicationTime"
          style="width: 320px"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </div>

    <!-- <div class="handle-div mt20 mb8">
      <div class="left">
        <el-button type="success" plain :disabled="!selectedArr.length && !allQuery" @click="handleApprove(1)">
          通过
        </el-button>
        <el-button type="warning" plain :disabled="!selectedArr.length && !allQuery" @click="handleApprove(0)">
          拒绝
        </el-button>
        <el-button type="primary" plain :disabled="!selectedArr.length && !allQuery" @click="handleConfirmReturn()">
          确认归还
        </el-button>
      </div>
      <div class="right"></div>
    </div> -->

    <div class="operation-revealing-area">
      <!-- <SelectedAll :dataList="dataList" v-model:selectedArr="selectedArr" v-model:allQuery="allQuery">
         <template #content>
          <div class="text-flex ml20">
            <span class="text-danger">{{ proxy.formatAmountWithComma(statistics.caseNum || 0) }}</span>
          </div>
        </template> 
      </SelectedAll> -->
      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" />
    </div>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="handleQuery">
      <el-tab-pane label="待处理" name="2" />
      <el-tab-pane label="已同意" name="0" />
      <el-tab-pane label="未同意" name="1" />
      <el-tab-pane label="已归还" name="3" />
    </el-tabs>

    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" :selectable="checkSelectable" width="50" align="center" />
      <el-table-column label="案件ID" align="left" prop="caseId" v-if="columns[0].visible" min-width="160">
        <template #default="{ row }">
          <el-button type="text" @click="toDetails(row)">{{ row.caseId ||"--" }}</el-button>
        </template>
      </el-table-column>
      <el-table-column label="机构/申请人/批次" align="center" v-if="columns[1].visible" min-width="200">
        <template #default="{ row }">
          <div>
            {{  row.applicant ||  "--" }}
          </div>
          <div class="table-text-ellipsis">
            {{ row.applicant || "--" }}
          </div>
          <div class="table-text-ellipsis">
            {{ row.borrowBatch || "--" }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="债务人名称"
        align="center"
        prop="debtorName"
        v-if="columns[2].visible"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column label="借阅批次" align="center" prop="borrowBatch" v-if="columns[3].visible" min-width="140">
        <template #default="{ row }">
          <span>{{ row.borrowBatch || "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="文件类型" align="center" prop="fileType" v-if="columns[4].visible" min-width="140">
        <template #default="{ row }">
          <span>{{ row.fileType ||  "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="申请借阅/预计归还日期" align="center" v-if="columns[5].visible" min-width="220">
        <template #default="{ row }">
          <div>{{ row.applyDate || "--" }}</div>
          <div class="table-text-ellipsis">
            {{ row.expectedReturnDate || "--" }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="申请备注"
        align="center"
        prop="applicationRemark"
        v-if="columns[6].visible"
        min-width="160"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <span>{{ row.applicationRemark ||  "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="借阅状态" align="center" prop="borrowStatus" v-if="columns[7].visible" min-width="120">
        <template #default="{ row }">
          <span>{{ row.borrowStatus ||  "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="处理人" align="center" prop="examineBy" v-if="columns[8].visible" min-width="120">
        <template #default="{ row }">
          <span>{{ row.reviewer ||  "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="处理时间" align="center" prop="examineTime" v-if="columns[9].visible" width="160">
        <template #default="{ row }">
          <span>{{ row.approveTime ||  "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="归还时间" align="center" prop="actualReturnTime" v-if="columns[10].visible" width="160">
        <template #default="{ row }">
          <span>{{ row.actualReturnTime ||  "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审批状态" align="center" prop="examineState" v-if="columns[11].visible" min-width="140">
        <template #default="{ row, $index }">
          <el-popover placement="bottom" :width="getPopoverWidth(row)" :ref="`popover-${$index}`" trigger="click">
            <template #reference>
              <el-button @click="showPopover(row)" type="text">
                {{ row.examineState ||  "--" }}
              </el-button>
            </template>
            <el-table :data="gridData" table-layout="fixed">
              <el-table-column
                width="200"
                property="approveTime"
                label="处理时间"
              />
              <el-table-column
                width="120"
                property="userName"
                label="处理人"
                :formatter="(item) => item.userName || '--'"
                show-overflow-tooltip
              />
              <el-table-column
                width="120"
                align="center"
                property="approveStart"
                label="处理状态"
                :formatter="(item) => approveStateEnum[item.approveStart] || '--'"
              />
              <el-table-column
                width="90"
                property="refuseReason"
                label="原因"
                show-overflow-tooltip
                v-if="showReasonColumn(row)"
              >
                <template #default="{ row: processRow }">
                  {{ getRefuseReasonText(processRow) }}
                </template>
              </el-table-column>
            </el-table>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" width="260" v-if="columns[12].visible">
        <template #default="{ row }">
          <el-button type="text" class="mr15" @click="handleView(row)">查看</el-button>
          <el-button v-if="activeTab === '2'" type="text" class="mr15" @click="handleApprove(1, row)">通过</el-button>
          <el-button v-if="activeTab === '2'" type="text" class="mr15" @click="handleApprove(0, row)">拒绝</el-button>
          <el-button v-if="activeTab === '0' && row.isReturn === 0" type="text" @click="handleConfirmReturn(row)">确认归还</el-button>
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

    <el-dialog
      :title="approveType === 1 ? '通过' : '拒绝'"
      v-model="approveDialogVisible"
      width="560px"
      append-to-body
      :close-on-click-modal="false"
      destroy-on-close
    >
      <div class="approve-tip">
        <el-icon class="tip-icon"><InfoFilled /></el-icon>
        <span>{{ approveType === 1 ? "确认通过审批吗" : "确认拒绝审批吗" }}</span>
      </div>
      <el-form
        v-if="approveType === 0"
        ref="approveFormRef"
        :model="approveForm"
        :rules="approveRules"
        label-width="60px"
      >
        <el-form-item label="备注" prop="reason" required>
          <el-input
            v-model="approveForm.reason"
            type="textarea"
            :rows="4"
            maxlength="300"
            show-word-limit
            placeholder="请输入"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="approveDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="approveSubmitting" @click="submitApprove">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog
      title="确认归还"
      v-model="returnDialogVisible"
      width="560px"
      append-to-body
      :close-on-click-modal="false"
      destroy-on-close
    >
      <div class="approve-tip">
        <el-icon class="tip-icon"><InfoFilled /></el-icon>
        <span>确认资料已归还吗?</span>
      </div>
      <el-form ref="returnFormRef" :model="returnForm" :rules="returnRules" label-width="120px">
        <el-form-item label="上传归还证据" prop="evidenceFiles" required>
          <CustomUpload
            v-model="returnForm.evidenceFiles"
            :limit="2"
            :multiple="true"
            :file-size="10"
            accept=".png,.jpeg,.jpg"
            tip="支持 .png .jpeg 图片格式，单文件最大10MB，最多可传2张"
            @uploading-change="(val) => (returnUploading = val)"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="returnDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="returnSubmitting"
          :disabled="returnUploading"
          @click="submitReturn"
        >
          确认
        </el-button>
      </template>
    </el-dialog>
    <MaterialBorrowDetailDrawer
      v-model="viewDrawerVisible"
      :detail-data="currentRow"
      @confirm-return="onDrawerConfirmReturn"
    />
  </div>
</template>

<script setup>
import MaterialBorrowDetailDrawer from "@/views/assets/caseApprove/drawer/MaterialBorrowDetailDrawer.vue";
import CustomUpload from "@/components/CustomUpload/index.vue";
import {
  materialBorrowTsList,
  materialBorrowTsPass,
  materialBorrowTsReject,
  materialBorrowTsConfirmReturn,
  materialBorrowTsProce,
  materialBorrowTsDetail,
} from "@/api/assets/caseApprove/materialBorrowTs";
import { approveStateEnum } from "@/utils/enum";

const router = useRouter();
const { proxy } = getCurrentInstance();

defineProps({
  code: { type: [String, Number] },
});

const showSearch = ref(false);
const queryRef = ref();
const multipleTableRef = ref();
const approveFormRef = ref();
const activeTab = ref("2");
const loading = ref(false);
const dataList = ref([]);
const total = ref(0);
const allQuery = ref(false);
const selectedArr = ref([]);
const statistics = ref({ caseNum: 0 });
const queryForm = ref({});
const gridData = ref([]);
const viewDrawerVisible = ref(false);
const currentRow = ref({});
const approveDialogVisible = ref(false);
const approveSubmitting = ref(false);
const approveType = ref(1);
const pendingReq = ref(null);
const rejectStateList = ["未通过", "已退案关闭"];
const popoverBaseWidth = 450;
const popoverRejectedWidth = 550;
const approveForm = reactive({
  reason: "",
});
const approveRules = {
  reason: [{ required: true, message: "请输入拒绝理由", trigger: "blur" }],
};

const returnDialogVisible = ref(false);
const returnFormRef = ref();
const returnSubmitting = ref(false);
const returnUploading = ref(false);
const returnForm = reactive({
  evidenceFiles: [],
});
const returnRules = {
  evidenceFiles: [{ required: true, message: "请上传归还证据", trigger: "change" }],
};
const pendingReturnRow = ref(null);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  caseId: undefined,
  applicant: undefined,
  debtorName: undefined,
  applicationTime: [],
});

const columns = ref([
  { key: 0, label: "案件ID", visible: true },
  { key: 1, label: "机构/申请人/批次", visible: true },
  { key: 2, label: "债务人名称", visible: true },
  { key: 3, label: "借阅批次", visible: true },
  { key: 4, label: "文件类型", visible: true },
  { key: 5, label: "申请借阅/预计归还日期", visible: true },
  { key: 6, label: "申请备注", visible: true },
  { key: 7, label: "借阅状态", visible: true },
  { key: 8, label: "处理人", visible: true },
  { key: 9, label: "处理时间", visible: true },
  { key: 10, label: "归还时间", visible: true },
  { key: 11, label: "审批状态", visible: true },
  { key: 12, label: "操作", visible: true },
]);

getList();
function getList() {
  const reqForm = buildListReq();
  queryForm.value = reqForm;

  loading.value = true;
  materialBorrowTsList(reqForm)
    .then((res) => {
      dataList.value = res.rows || [];
      total.value = res.total || 0;
      if (allQuery.value) statistics.value.caseNum = total.value;
    })
    .catch(() => {
      dataList.value = [];
      total.value = 0;
      if (allQuery.value) statistics.value.caseNum = total.value;
    })
    .finally(() => {
      loading.value = false;
    });
}

function buildListReq() {
  const params = JSON.parse(JSON.stringify(queryParams.value));
  const [createTime1, createTime2] = params.applicationTime || [];
  const caseIdNum = Number(params.caseId);
  return {
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    caseId: params.caseId ? (Number.isNaN(caseIdNum) ? params.caseId : caseIdNum) : undefined,
    applicant: params.applicant || undefined,
    debtorName: params.debtorName || undefined,
    createTime1: createTime1 || undefined,
    createTime2: createTime2 || undefined,
    approveState: activeTab.value,
    allQuery: allQuery.value,
  };
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  nextTick(() => getList());
}

function resetQuery() {
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
    applicant: undefined,
    debtorName: undefined,
    applicationTime: [],
  };
  proxy?.resetForm?.("queryRef");
  handleQuery();
}

function handleSelectionChange(selection) {
  selectedArr.value = selection;
  if (!allQuery.value) {
    statistics.value.caseNum = selection.length;
  } else {
    statistics.value.caseNum = total.value;
  }
}

watch(allQuery, (newVal, oldVal) => {
  if (oldVal === true && newVal === false) {
    const currentPageIds = dataList.value.map((item) => item.id);
    const currentPageSelection = selectedArr.value.filter((item) => currentPageIds.includes(item.id));
    statistics.value.caseNum = currentPageSelection.length;
  }
});

watch(
  () => returnForm.evidenceFiles,
  (files) => {
    if (Array.isArray(files) && files.length) {
      nextTick(() => returnFormRef.value?.clearValidate?.(["evidenceFiles"]));
    }
  },
  { deep: true }
);

function checkSelectable() {
  return !allQuery.value;
}

function showReasonColumn(row) {
  return rejectStateList.includes(row?.examineState);
}

function getPopoverWidth(row) {
  return showReasonColumn(row) ? popoverRejectedWidth : popoverBaseWidth;
}

function getRefuseReasonText(row) {
  return String(row?.refuseReason || "").trim() || "--";
}

function toDetails(row) {
  const caseId = row.caseId || row.id;
  if (!caseId) return;
  const path = `/assets/caseManage-details/caseDetails/${caseId}`;
  router.push({ path });
}

function handleView(row) {
  if (!row?.id) {
    proxy?.$modal?.msgWarning?.("缺少记录ID，无法查看详情");
    return;
  }
  materialBorrowTsDetail({ id: row.id })
    .then((res) => {
      const detail = res?.rows?.[0] || row;
      currentRow.value = { ...row, ...detail };
      viewDrawerVisible.value = true;
    })
    .catch(() => {
      proxy?.$modal?.msgWarning?.("获取详情失败");
    });
}

function showPopover(row) {
  const req = { id: row.id };
  materialBorrowTsProce(req)
    .then((res) => {
      gridData.value = res.rows || [];
    })
    .catch(() => {
      gridData.value = [];
    });
}

function buildReq(row) {
  let req = { allQuery: false };
  if (row) {
    req.ids = [row.id];
  } else if (!allQuery.value) {
    req.ids = selectedArr.value.map((item) => item.id);
  } else {
    req.allQuery = true;
    req.queryParam = JSON.parse(JSON.stringify(queryForm.value));
    req.queryParam.pageNum = undefined;
    req.queryParam.pageSize = undefined;
    req.queryParam.allQuery = true;
  }
  req.approveState = activeTab.value;
  return req;
}

function handleApprove(passType, row) {
  approveType.value = passType;
  pendingReq.value = buildReq(row);
  approveDialogVisible.value = true;
  approveForm.reason = "";
  nextTick(() => approveFormRef.value?.clearValidate?.());
}

function submitApprove() {
  if (!pendingReq.value) return;
  const submit = () => {
    const req = { ...pendingReq.value };
    if (approveType.value === 0) {
      req.reason = approveForm.reason;
      req.refuseReason = approveForm.reason;
    }
    approveSubmitting.value = true;
    const api = approveType.value ? materialBorrowTsPass : materialBorrowTsReject;
    api(req)
      .then(() => {
        proxy.$modal.msgSuccess("操作成功");
        approveDialogVisible.value = false;
        pendingReq.value = null;
        handleQuery();
      })
      .finally(() => {
        approveSubmitting.value = false;
      });
  };
  if (approveType.value === 1) {
    submit();
    return;
  }
  approveFormRef.value?.validate((valid) => {
    if (!valid) return;
    submit();
  });
}

function handleConfirmReturn(row, options = {}) {
  const { skipConfirm = false, evidenceFiles = [] } = options;
  const targetRow = row || selectedArr.value?.[0];
  if (!targetRow?.id) {
    proxy?.$modal?.msgWarning?.("缺少记录id，无法确认归还");
    return;
  }
  if (skipConfirm) {
    return doConfirmReturn(targetRow, evidenceFiles);
  }
  pendingReturnRow.value = targetRow;
  returnForm.evidenceFiles = [];
  returnUploading.value = false;
  returnDialogVisible.value = true;
  nextTick(() => returnFormRef.value?.clearValidate?.());
}

function onDrawerConfirmReturn(payload) {
  const row = payload?.row || currentRow.value;
  handleConfirmReturn(row, {
    skipConfirm: true,
    evidenceFiles: payload?.evidenceFiles || [],
  });
}

function doConfirmReturn(targetRow, evidenceFiles) {
  const req = { ...targetRow };
  if (Array.isArray(evidenceFiles) && evidenceFiles.length) {
    console.log("evidenceFiles",evidenceFiles);
    const normalizedFiles = evidenceFiles.map((item) => ({
      name:
        item?.name ||
        item?.fileName ||
        item?.response?.data?.originalFilename ||
        item?.response?.data?.name ||
        "",
      url:
        item?.url ||
        item?.fileUrl ||
        item?.response?.data?.url ||
        "",
    })).filter((item) => item.name && item.url);
    req.returnEvidences = normalizedFiles;
    req.returnEvidencesStr = JSON.stringify(normalizedFiles);
  }
  return materialBorrowTsConfirmReturn(req)
    .then(() => {
      proxy.$modal.msgSuccess("操作成功");
      handleQuery();
      return true;
    })
    .catch((err) => {
      const apiMsg = err?.response?.data?.msg || err?.msg;
      proxy?.$modal?.msgError?.(apiMsg || "操作失败");
      return false;
    });
}

function submitReturn() {
  const row = pendingReturnRow.value;
  if (!row?.id) return;
  returnFormRef.value?.validate(async (valid) => {
    if (!valid) return;
    returnSubmitting.value = true;
    const ok = await doConfirmReturn(row, returnForm.evidenceFiles || []);
    returnSubmitting.value = false;
    if (ok) {
      returnDialogVisible.value = false;
      pendingReturnRow.value = null;
    }
  });
}
</script>

<style lang="scss" scoped>
.handle-div {
  display: flex;

  div {
    flex: 1;
  }

  .right {
    text-align: right;
  }
}

.text-flex {
  display: inline-flex;
  align-items: center;
  height: 32px;
  font-size: 14px;
  font-weight: 500;
}

.text-flex .text-danger {
  font-weight: 600;
  font-size: 16px;
  line-height: 20px;
}

::deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}

.approve-tip {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  font-size: 20px;

  .tip-icon {
    color: #3f67e8;
    font-size: 20px;
  }
}
</style>

