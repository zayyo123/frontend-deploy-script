<template>
  <el-drawer
    v-model="visible"
    title="查看公共档案"
    size="520px"
    append-to-body
    destroy-on-close
  >
    <div class="view-drawer-body">
      <el-descriptions :column="1" class="view-desc">
        <el-descriptions-item label="档案名称">
          <span class="value-text">{{ showText(props.detailData?.archiveName) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="档案数量">
          <span class="value-text">{{ showText(props.detailData?.archiveNum ?? props.detailData?.archiveCount) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="在库数量">
          <span class="value-text">{{ showText(props.detailData?.stockNum ?? props.detailData?.inStockCount) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="出借数量">
          <span class="value-text">{{ showText(props.detailData?.borrowNum ?? props.detailData?.lentCount) }}</span>
        </el-descriptions-item>
      </el-descriptions>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button type="primary" @click="visible = false">确定</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="ViewPublicArchiveDrawer">
import { computed } from "vue";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  detailData: { type: Object, default: () => ({}) },
});

const emit = defineEmits(["update:modelValue"]);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

function showText(value) {
  if (value === 0) return "0";
  return value ? String(value) : "-";
}
</script>

<style scoped>
.view-drawer-body {
  padding: 0 16px;
  max-height: calc(100vh - 160px);
  overflow-y: auto;
}

.view-desc {
  padding-top: 8px;
}

.view-desc :deep(.el-descriptions__label) {
  width: 120px;
  text-align: center;
  color: #303133;
  font-weight: 500;
}

.view-desc :deep(.el-descriptions__content) {
  text-align: center;
}

.value-text {
  display: inline-block;
  max-width: 100%;
  word-break: break-all;
  color: #303133;
  font-weight: 600;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
