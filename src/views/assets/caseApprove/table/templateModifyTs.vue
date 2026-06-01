<template>
  <div>
    <el-form
      class="form-content h-50 mt20"
      :class="{ 'h-auto': showSearch }"
      :model="queryParams"
      ref="queryRef"
      inline
      label-width="120px"
    >
      <el-form-item label="审批ID" prop="id">
        <el-input
          v-model="queryParams.id"
          placeholder="请输入审批ID"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="模版ID" prop="templateId">
        <el-input
          v-model="queryParams.templateId"
          placeholder="请输入模版ID"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="机构/操作人" prop="orgOperator">
        <el-input
          v-model="queryParams.orgOperator"
          placeholder="请输入机构/操作人"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="文书类型" prop="documentTypes">
        <el-select
          v-model="queryParams.documentTypes"
          placeholder="请选择文书类型"
          clearable
          filterable
          multiple
          collapse-tags
          collapse-tags-tooltip
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option v-for="item in documentTypeOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="申请时间" prop="applyTime">
        <el-date-picker
          v-model="queryParams.applyTime"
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
        <el-button type="success" plain :disabled="!selectedArr.length && !allQuery" @click="handleApprove(1)">通过</el-button>
        <el-button type="warning" plain :disabled="!selectedArr.length && !allQuery" @click="handleApprove(0)">拒绝</el-button>
      </div>
      <div class="right"></div>
    </div> -->

    <div class="operation-revealing-area">
      <!-- <SelectedAll :dataList="dataList" v-model:selectedArr="selectedArr" v-model:allQuery="allQuery" /> -->
      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
    </div>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="handleQuery">
      <el-tab-pane label="待处理" name="2" />
      <el-tab-pane label="已同意" name="0" />
      <el-tab-pane label="未同意" name="1" />
    </el-tabs>

    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" :selectable="checkSelectable" width="50" align="center" />
      <el-table-column label="审批ID" align="center" prop="id" v-if="columns[0].visible" min-width="120">
        <template #default="{ row }">
          <span>{{ row.id || "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="模版ID" align="center" prop="templateId" v-if="columns[1].visible" min-width="120">
        <template #default="{ row }">
          <span>{{ row.templateId || "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="机构/操作人" align="center" prop="applicant" v-if="columns[2].visible" min-width="160">
        <template #default="{ row }">
          <span>{{ row.applicant || "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="产品名称" align="center" prop="productName" v-if="columns[3].visible" min-width="160" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.productName || "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="文书类型" align="center" prop="documentType" v-if="columns[4].visible" min-width="160" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.documentType || "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="申请时间" align="center" prop="applyDate" v-if="columns[5].visible" width="180">
        <template #default="{ row }">
          <span>{{ row.applyDate || "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="处理人" align="center" prop="reviewer" v-if="columns[6].visible" min-width="120">
        <template #default="{ row }">
          <span>{{ row.reviewer || "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="处理时间" align="center" prop="approveTime" v-if="columns[7].visible" width="180">
        <template #default="{ row }">
          <span>{{ row.approveTime || "--" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审批状态" align="center" prop="examineState" v-if="columns[8].visible" min-width="140">
        <template #default="{ row, $index }">
          <el-popover placement="bottom" :width="getPopoverWidth(row)" :ref="`popover-${$index}`" trigger="click">
            <template #reference>
              <el-button @click="showPopover(row)" type="text">
                {{ row.examineState || "--" }}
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
      <el-table-column label="操作" fixed="right" width="220" v-if="columns[9].visible">
        <template #default="{ row }">
          <el-button type="text" class="mr15" @click="handleView(row)">查看</el-button>
          <el-button v-if="activeTab === '2'" type="text" class="mr15" @click="handleApprove(1, row)">通过</el-button>
          <el-button v-if="activeTab === '2'" type="text" @click="handleApprove(0, row)">拒绝</el-button>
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
    <TemplateModifyViewDrawer v-model="viewDrawerVisible" :detail-data="currentRow" />
  </div>
</template>

<script setup>
import TemplateModifyViewDrawer from "@/views/assets/caseApprove/drawer/TemplateModifyViewDrawer.vue";
import {
  templateModifyTsList,
  templateModifyTsPass,
  templateModifyTsReject,
  templateModifyTsProce,
  templateModifyTsDetail,
  templateModifyTsDocumentType,
} from "@/api/assets/caseApprove/templateModifyTs";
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
const queryForm = ref({});
const gridData = ref([]);
const approveDialogVisible = ref(false);
const approveSubmitting = ref(false);
const approveType = ref(1);
const pendingReq = ref(null);
const viewDrawerVisible = ref(false);
const currentRow = ref({});
const rejectStateList = ["未通过", "已退案关闭"];
const popoverBaseWidth = 460;
const popoverRejectedWidth = 550;
const approveForm = reactive({
  reason: "",
});
const approveRules = {
  reason: [
    {
      validator: (_, value, callback) => {
        if (!String(value || "").trim()) {
          callback(new Error("请输入审批原因"));
          return;
        }
        callback();
      },
      trigger: ["blur", "change"],
    },
  ],
};

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  id: undefined,
  templateId: undefined,
  orgOperator: undefined,
  documentTypes: [],
  applyTime: [],
});

const columns = ref([
  { key: 0, label: "审批ID", visible: true },
  { key: 1, label: "模版ID", visible: true },
  { key: 2, label: "机构/操作人", visible: true },
  { key: 3, label: "产品名称", visible: true },
  { key: 4, label: "文书类型", visible: true },
  { key: 5, label: "申请时间", visible: true },
  { key: 6, label: "处理人", visible: true },
  { key: 7, label: "处理时间", visible: true },
  { key: 8, label: "审批状态", visible: true },
  { key: 9, label: "操作", visible: true },
]);

const documentTypeOptions = ref([]);

loadDocumentTypeOptions();
getList();

function loadDocumentTypeOptions() {
  templateModifyTsDocumentType()
    .then((res) => {
      const source =(Array.isArray(res?.data) && res.data) ||[];
      const normalized = source
        .map((item) => {
          if (typeof item === "string") return item;
        })
        .filter(Boolean);
      documentTypeOptions.value = Array.from(new Set(normalized));
    })
    .catch(() => {
      documentTypeOptions.value = [];
    });
}

function getList() {
  const reqForm = buildListReq();
  queryForm.value = reqForm;

  loading.value = true;
  templateModifyTsList(reqForm)
    .then((res) => {
      dataList.value = Array.isArray(res?.rows) ? res.rows : [];
      total.value = Number(res?.total) || 0;
    })
    .catch(() => {
      dataList.value = [];
      total.value = 0;
    })
    .finally(() => {
      loading.value = false;
    });
}

function buildListReq() {
  const params = JSON.parse(JSON.stringify(queryParams.value));
  const [createTime1, createTime2] = params.applyTime || [];
  const idNum = Number(params.id);
  const templateIdNum = Number(params.templateId);
  return {
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    id: params.id ? (Number.isNaN(idNum) ? params.id : idNum) : undefined,
    templateId: params.templateId ? (Number.isNaN(templateIdNum) ? params.templateId : templateIdNum) : undefined,
    applicant: params.orgOperator || undefined,
    documentTypes: Array.isArray(params.documentTypes) && params.documentTypes.length ? params.documentTypes : undefined,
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
    id: undefined,
    templateId: undefined,
    orgOperator: undefined,
    documentTypes: [],
    applyTime: [],
  };
  proxy?.resetForm?.("queryRef");
  handleQuery();
}

function handleSelectionChange(selection) {
  selectedArr.value = selection;
}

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
  const id = row?.id;
  if (!id) {
    currentRow.value = { ...row };
    viewDrawerVisible.value = true;
    return;
  }
  templateModifyTsDetail({ id })
    .then((res) => {
      const detail =res?.data || null;
      currentRow.value = detail || { ...row };
      viewDrawerVisible.value = true;
    })
    .catch(() => {
      currentRow.value = { ...row };
      viewDrawerVisible.value = true;
    });
}

function showPopover(row) {
  const req = { id: row.id };
  templateModifyTsProce(req).then((res) => {
    gridData.value = res.rows || [];
  });
}

function buildApproveReq(row) {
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
  pendingReq.value = buildApproveReq(row);
  approveDialogVisible.value = true;
  approveForm.reason = "";
  nextTick(() => approveFormRef.value?.clearValidate?.());
}

function submitApprove() {
  if (!pendingReq.value) return;
  const submit = () => {
    const req = { ...pendingReq.value };
    // 新接口字段口径：
    // 通过：passType（0-手动通过）
    // 不通过：reason + notPassType
    if (approveType.value === 1) {
      req.passType = 0;
    } else {
      req.reason = String(approveForm.reason || "").trim();
      req.notPassType = "1";
    }
    approveSubmitting.value = true;
    const api = approveType.value ? templateModifyTsPass : templateModifyTsReject;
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
  if (!String(approveForm.reason || "").trim()) {
    proxy?.$modal?.msgWarning?.("请输入审批原因");
    return;
  }
  approveFormRef.value?.validate((valid) => {
    if (!valid) return;
    submit();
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
  font-size: 18px;

  .tip-icon {
    color: #3f67e8;
    font-size: 25px;
  }
}
</style>

