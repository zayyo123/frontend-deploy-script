<template>
  <el-drawer
    v-model="visible"
    title="查看公共档案"
    size="900px"
    append-to-body
    destroy-on-close
  >
    <div class="view-drawer-body" v-loading="borrowLoading">
      <div class="section-block">
        <div class="section-title">公共档案信息</div>
        <div class="archive-info-list">
          <div class="info-row">
            <span class="info-label">档案名称</span>
            <span class="info-value">{{ showText(props.detailData?.archiveName ?? props.detailData?.fileName) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">档案数量</span>
            <span class="info-value">{{ showText(props.detailData?.archiveNum ?? props.detailData?.archiveCount) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">在库数量</span>
            <span class="info-value">{{ showText(props.detailData?.stockNum ?? props.detailData?.inStockCount) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">线下出借数量</span>
            <span class="info-value">{{ showText(props.detailData?.offlineBorrowNum) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">线上出借数量</span>
            <span class="info-value">{{ showText(props.detailData?.onlineBorrowNum) }}</span>
          </div>
        </div>
      </div>

      <div class="section-block online-borrow-section">
        <div class="section-header">
          <div class="section-title">线上出借详情</div>
          <el-select
            v-model="statusFilter"
            placeholder="状态筛选"
            clearable
            class="status-filter"
            @change="handleStatusFilterChange"
          >
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </div>
        <el-table :data="onlineBorrowList" border stripe max-height="420">
          <el-table-column type="index" label="序号" width="60" align="center" :index="tableIndex" />
          <el-table-column label="借阅机构" min-width="120" align="center" show-overflow-tooltip>
            <template #default="{ row }">
              {{ showText(row.applicant) }}
            </template>
          </el-table-column>
          <el-table-column label="申请借阅时间" min-width="170" align="center" show-overflow-tooltip>
            <template #default="{ row }">
              {{ showText(row.applyDate) }}
            </template>
          </el-table-column>
          <el-table-column label="确认归还时间" min-width="170" align="center" show-overflow-tooltip>
            <template #default="{ row }">
              {{ showText(row.actualReturnTime) }}
            </template>
          </el-table-column>
          <el-table-column label="处理人" min-width="100" align="center" show-overflow-tooltip>
            <template #default="{ row }">
              {{ showText(row.examineBy) }}
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100" align="center">
            <template #default="{ row }">
              {{ showText(showBorrowStatusText(row)) }}
            </template>
          </el-table-column>
        </el-table>
        <pagination
          v-show="borrowTotal > 0"
          v-model:page="borrowQueryParams.pageNum"
          v-model:limit="borrowQueryParams.pageSize"
          :total="borrowTotal"
          :autoScroll="false"
          @pagination="loadBorrowList"
        />
      </div>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button type="primary" @click="visible = false">确定</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="ViewPublicArchiveDrawer">
import { computed, reactive, ref, watch } from "vue";
import { selectLawsuitArchiveWithDetail } from "@/api/assets/casemanage/publicArchive";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  detailData: { type: Object, default: () => ({}) },
});

const emit = defineEmits(["update:modelValue"]);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const borrowLoading = ref(false);
const onlineBorrowList = ref([]);
const borrowTotal = ref(0);
const statusFilter = ref("");

const borrowQueryParams = reactive({
  pageNum: 1,
  pageSize: 10,
});

function tableIndex(index) {
  return (borrowQueryParams.pageNum - 1) * borrowQueryParams.pageSize + index + 1;
}

function handleStatusFilterChange() {
  borrowQueryParams.pageNum = 1;
  loadBorrowList();
}

/** 状态筛选项，value 与接口 borrowStatus 传参一致（中文） */
const statusOptions = [
  { label: "全部", value: "" },
  { label: "审核中", value: "审核中" },
  { label: "已借出", value: "已借出" },
  { label: "已归还", value: "已归还" },
];

/** 展示/比对用中文状态（优先 borrowingStatus，兼容 borrowStatus 编码） */
function showBorrowStatusText(row) {
  if (row?.borrowingStatus) return row.borrowingStatus;
  const status = row?.borrowStatus;
  if (status === 0 || status === "0") return "已借出";
  if (status === 1 || status === "1") return "待归还";
  return status;
}

function showText(value) {
  if (value === 0) return "0";
  return value ? String(value) : "-";
}

function getFileName() {
  return (props.detailData?.archiveName ?? props.detailData?.fileName)?.trim() || "";
}

async function loadBorrowList() {
  const fileName = getFileName();
  if (!fileName) {
    onlineBorrowList.value = [];
    borrowTotal.value = 0;
    return;
  }

  borrowLoading.value = true;
  try {
    const params = {
      fileName,
      pageNum: borrowQueryParams.pageNum,
      pageSize: borrowQueryParams.pageSize,
    };
    if (statusFilter.value) {
      params.borrowStatus = statusFilter.value;
    }
    const res = await selectLawsuitArchiveWithDetail(params);
    onlineBorrowList.value = res?.rows ?? [];
    borrowTotal.value = Number(res?.total ?? 0) || 0;
  } catch (error) {
    onlineBorrowList.value = [];
    borrowTotal.value = 0;
    console.warn("线上出借详情加载失败:", error);
  } finally {
    borrowLoading.value = false;
  }
}

watch(
  () => visible.value,
  (isOpen) => {
    if (!isOpen) {
      statusFilter.value = "";
      onlineBorrowList.value = [];
      borrowTotal.value = 0;
      borrowQueryParams.pageNum = 1;
      borrowQueryParams.pageSize = 10;
      return;
    }
    loadBorrowList();
  }
);

watch(
  () => props.detailData?.archiveName ?? props.detailData?.fileName,
  () => {
    if (visible.value) {
      borrowQueryParams.pageNum = 1;
      loadBorrowList();
    }
  }
);
</script>

<style scoped>
.view-drawer-body {
  padding: 0 16px;
  max-height: calc(100vh - 160px);
  overflow-y: auto;
}

.section-block {
  margin-bottom: 24px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.section-title {
  padding-left: 10px;
  position: relative;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  line-height: 22px;
}

.section-title::before {
  position: absolute;
  content: "";
  width: 3px;
  height: 80%;
  top: 50%;
  left: 0;
  transform: translateY(-50%);
  background-color: #3f70ec;
}

.status-filter {
  width: 140px;
}

.archive-info-list {
  padding: 8px 0 20px;
}

.info-row {
  display: flex;
  align-items: baseline;
  line-height: 32px;
}

.info-label {
  flex: 0 0 120px;
  text-align: right;
  padding-right: 16px;
  color: #303133;
  font-weight: 500;
  font-size: 14px;
}

.info-value {
  flex: 1;
  color: #303133;
  font-weight: 600;
  font-size: 14px;
  word-break: break-all;
}

.online-borrow-section :deep(.el-table th.el-table__cell) {
  background-color: #f5f7fa;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
