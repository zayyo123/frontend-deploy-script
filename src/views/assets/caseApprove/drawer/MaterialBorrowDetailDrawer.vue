<template>
  <el-drawer
    v-model="drawerVisible"
    title="查看"
    direction="rtl"
    size="780px"
    append-to-body
  >
    <div class="drawer-content">
      <section class="section-block">
        <div class="section-title">申请信息</div>
        <div class="info-grid">
          <div class="info-item"><span class="label">案件ID：</span><span class="value">{{ info.caseId }}</span></div>
          <div class="info-item"><span class="label">申请机构：</span><span class="value">{{ info.orgName }}</span></div>
          <div class="info-item"><span class="label">债务人名称：</span><span class="value">{{ info.debtorName }}</span></div>
          <div class="info-item"><span class="label">借阅批次：</span><span class="value">{{ info.borrowBatch }}</span></div>
          <div class="info-item"><span class="label">文件类型：</span><span class="value">{{ info.fileType }}</span></div>
          <div class="info-item"><span class="label">申请借阅 / 预计归还日期：</span><span class="value">{{ info.applyAndExpectReturn }}</span></div>
          <div class="info-item"><span class="label">借阅备注：</span><span class="value">{{ info.remark }}</span></div>
          <div class="info-item"><span class="label">借阅状态：</span><span class="value">{{ info.borrowState }}</span></div>
        </div>
      </section>

      <section class="section-block">
        <div class="section-title">涉及借阅档案</div>
        <el-table :data="archiveRows" border>
          <el-table-column label="档案类型" prop="archiveType" align="center" min-width="180" />
          <el-table-column label="档案名称" prop="archiveName" align="center" min-width="260" show-overflow-tooltip />
        </el-table>
      </section>

      <section class="section-block">
        <div class="section-title">借阅证据</div>
        <div v-if="borrowEvidences.length" class="file-list">
          <div v-for="(f, idx) in borrowEvidences" :key="`${f.url}-${idx}`" class="file-card">
            <div class="file-meta">
              <div class="file-name">{{ f.name || "--" }}</div>
            </div>
            <el-button type="primary" plain @click="downloadFile(f)">下载</el-button>
          </div>
        </div>
        <div v-else class="empty-text">--</div>
      </section>

      <section class="section-block">
        <div class="section-title">审批结果</div>
        <div class="result-line"><span class="label">审批状态：</span><span class="value">{{ approve.state }}</span></div>
        <div class="result-line"><span class="label">备注：</span><span class="value">{{ approve.remark }}</span></div>
      </section>

      <section class="section-block">
        <div class="section-title">归还证据</div>
        <div v-if="returnEvidences.length" class="file-list">
          <div v-for="(f, idx) in returnEvidences" :key="`${f.url}-${idx}`" class="file-card">
            <div class="file-meta">
              <div class="file-name">{{ f.name || "--" }}</div>
            </div>
            <el-button type="primary" plain @click="downloadFile(f)">下载</el-button>
          </div>
        </div>
        <div v-else class="empty-text">--</div>
      </section>
    </div>
  </el-drawer>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { materialBorrowTsDetail } from "@/api/assets/caseApprove/materialBorrowTs";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  detailData: { type: Object, default: () => ({}) },
});

const emit = defineEmits(["update:modelValue"]);

const drawerVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

const loading = ref(false);
const detail = ref({});

function normalizeDetailResponse(res) {
  if (!res) return {};
  if (Array.isArray(res?.rows) && res.rows.length) {
    return res.rows[0] || {};
  }
  if (typeof res === "object") {
    // 兼容接口直接返回详情对象（无 rows 包裹）
    if ("id" in res || "externalApplyId" in res || "caseId" in res) {
      return res;
    }
    if (typeof res.data === "object" && res.data) {
      return res.data;
    }
  }
  return {};
}

watch(
  () => drawerVisible.value,
  (open) => {
    if (!open) return;
    const id = props.detailData?.id ?? props.detailData?.externalApplyId;
    if (!id) {
      detail.value = {};
      return;
    }
    loading.value = true;
    materialBorrowTsDetail({ id })
      .then((res) => {
        detail.value = normalizeDetailResponse(res);
      })
      .catch(() => {
        ElMessage.error("获取详情失败");
        detail.value = {};
      })
      .finally(() => {
        loading.value = false;
      });
  },
  { immediate: true }
);

const info = computed(() => {
  const row = detail.value?.id ? detail.value : (props.detailData || {});
  return {
    caseId: row.caseId ?? "--",
    orgName: row.teamName || "--",
    debtorName: row.debtorName || "--",
    borrowBatch: row.borrowBatch || "--",
    fileType: row.fileType || "--",
    applyAndExpectReturn: `\n${row.applyDate || "--"}\n${row.expectedReturnDate || "--"}`,
    remark: row.reason || "--",
    borrowState: row.borrowStatus ?? row.borrowStateName ?? row.borrowState ?? "--",
  };
});

const archiveRows = computed(() => {
  const row = detail.value?.id ? detail.value : (props.detailData || {});
  const list = row.existingArchives || [];
  if (Array.isArray(list) && list.length) {
    return list.map((item) => ({
      archiveType: item.archiveType || item.archiveNo || "--",
      archiveName: item.archiveName || item.fileName || "--",
    }));
  }
  // 兼容仅返回 fileName 的场景
  if (row.fileName) {
    return [{
      archiveType: row.fileType || "--",
      archiveName: row.fileName,
    }];
  }
  return [];
});

function parseMaybeJsonArray(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const v = JSON.parse(raw);
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  }
  return [];
}

const borrowEvidences = computed(() => {
  const row = detail.value?.id ? detail.value : (props.detailData || {});
  const list =
    (Array.isArray(row.borrowEvidences) && row.borrowEvidences.length)
      ? row.borrowEvidences
      : parseMaybeJsonArray(row.borrowEvidencesStr);
  return Array.isArray(list) ? list : [];
});

const approve = computed(() => {
  const row = detail.value?.id ? detail.value : (props.detailData || {});
  return {
    state: row.examineState || row.approveStateName || row.state || "--",
    remark: row.refuseReason || row.reason || row.applicationRemark || "--",
  };
});

const returnEvidences = computed(() => {
  const row = detail.value?.id ? detail.value : (props.detailData || {});
  const list =
    (Array.isArray(row.returnEvidences) && row.returnEvidences.length)
      ? row.returnEvidences
      : parseMaybeJsonArray(row.returnEvidencesStr);
  return Array.isArray(list) ? list : [];
});

function downloadFile(file) {
  if (!file?.url) {
    ElMessage.warning("暂无可下载文件");
    return;
  }
  const link = document.createElement("a");
  link.href = file.url;
  link.download = file.name || "附件";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
</script>

<style scoped lang="scss">
.drawer-content {
  height: 100%;
  overflow-y: auto;
  padding: 0 20px 12px;
}

.section-block {
  margin-bottom: 24px;
}

.section-title {
  position: relative;
  padding-left: 10px;
  margin-bottom: 14px;
  font-size: 20px;
  font-weight: 600;
  color: #1f2d3d;
}

.section-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 2px;
  width: 3px;
  height: 20px;
  border-radius: 2px;
  background: #2f73ff;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px 22px;
}

.info-item {
  min-height: 44px;
}

.label {
  color: #303133;
  font-size: 16px;
}

.value {
  color: #111827;
  font-size: 16px;
  white-space: pre-line;
}

.file-card {
  background: #f5f7fa;
  border-radius: 4px;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.file-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.empty-text {
  color: #909399;
  font-size: 14px;
  padding: 4px 0;
}

.file-name {
  color: #1f2d3d;
  font-size: 16px;
  margin-bottom: 6px;
}

.file-size {
  color: #909399;
  font-size: 14px;
}

.result-line {
  margin-bottom: 10px;
}
</style>

