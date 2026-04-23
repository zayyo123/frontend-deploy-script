<template>
  <el-drawer v-model="drawerVisible" title="查看" direction="rtl" size="900px" append-to-body>
    <div class="drawer-content">
      <section class="section-block">
        <div class="section-title">申请信息</div>
        <div class="info-grid">
          <div class="info-item short-item"><span class="label">审批ID：</span><span class="value">{{ info.caseId }}</span></div>
          <div class="info-item long-item"><span class="label">机构/操作人：</span><span class="value">{{ info.orgOperator }}</span></div>
          <div class="info-item"><span class="label">产品名称：</span><span class="value">{{ info.productName }}</span></div>
          <div class="info-item short-item"><span class="label">文书类型：</span><span class="value">{{ info.documentType }}</span></div>
          <div class="info-item long-item"><span class="label">申请时间：</span><span class="value">{{ info.applyDate }}</span></div>
        </div>
      </section>

      <section class="section-block">
        <div class="section-title">附件信息</div>
        <div class="attach-group">
          <div class="attach-label">修改后模板：</div>
          <div class="file-card">
            <div class="file-meta">
              <div class="file-name" v-if="modifiedTemplate.name">{{ modifiedTemplate.name }}</div>
              <div class="file-size" v-if="modifiedTemplate.size">文件大小：{{ modifiedTemplate.size }}</div>
            </div>
            <el-button type="primary" plain @click="downloadFile(modifiedTemplate)">下载</el-button>
          </div>
        </div>
        <div class="attach-group">
          <div class="attach-label">修改前模板：</div>
          <div class="file-card">
            <div class="file-meta">
              <div class="file-name" v-if="originalTemplate.name">{{ originalTemplate.name }}</div>
              <div class="file-size" v-if="originalTemplate.size">文件大小：{{ originalTemplate.size }}</div>
            </div>
            <el-button type="primary" plain @click="downloadFile(originalTemplate)">下载</el-button>
          </div>
        </div>
      </section>

      <section class="section-block">
        <div class="section-title">审批结果</div>
        <div class="result-line"><span class="label">审批状态：</span><span class="value">{{ approve.state }}</span></div>
        <div class="result-line"><span class="label">备注：</span><span class="value">{{ approve.reason }}</span></div>
      </section>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="drawerVisible = false">关闭</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="MaterialBorrowViewDrawer">
import { computed } from "vue";
import { ElMessage } from "element-plus";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  detailData: { type: Object, default: () => ({}) },
});

const emit = defineEmits(["update:modelValue"]);

const drawerVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

function parseFile(raw) {
  if (!raw) return {};
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return {};
  }
}

const info = computed(() => {
  const row = props.detailData || {};
  return {
    caseId: row.id ?? "--",
    orgOperator: row.operatorName || row.applicant || row.teamName || "--",
    productName: row.productName || "--",
    documentType: row.documentType || "--",
    applyDate: row.applyDate || row.createTime || "--",
  };
});

const modifiedTemplate = computed(() => {
  const row = props.detailData || {};
  const parsed = parseFile(row.modifiedTemplateStr);
  const f = Object.keys(parsed).length ? parsed : row.modifiedTemplate || {};
  return {
    name: f.name || "",
    size: f.size || "",
    url: f.url || "",
  };
});

const originalTemplate = computed(() => {
  const row = props.detailData || {};
  const parsed = parseFile(row.originalTemplateStr);
  const f = Object.keys(parsed).length ? parsed : row.originalTemplate || {};
  return {
    name: f.name || "",
    size: f.size || "",
    url: f.url || "",
  };
});

const approve = computed(() => {
  const row = props.detailData || {};
  return {
    state: row.examineState || row.approveStateName || row.state || "--",
    reason: row.reason || row.refuseReason || "--",
  };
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
  width: 4px;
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

.short-item .label {
  min-width: 70px;
  display: inline-block;
}

.long-item .label {
  min-width: 110px;
  display: inline-block;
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

.attach-group {
  margin-bottom: 16px;
}

.attach-label {
  margin-bottom: 8px;
  color: #303133;
  font-size: 16px;
}

.file-card {
  background: #f5f7fa;
  border-radius: 4px;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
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

.drawer-footer {
  display: flex;
  justify-content: flex-end;
}

.result-line {
  margin-bottom: 10px;
}
</style>
