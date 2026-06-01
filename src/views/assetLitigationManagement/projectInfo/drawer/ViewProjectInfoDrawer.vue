<template>
  <el-drawer
    v-model="visible"
    title="查看项目信息"
    size="640px"
    append-to-body
    destroy-on-close
  >
    <div class="view-drawer-body">
      <el-row :gutter="24">
        <el-col :span="24">
          <el-form label-position="right" label-width="170px" class="view-form">
            <el-form-item v-for="item in displayFields" :key="item.key" :label="item.label">
              <div class="field-value">
                {{ showText(item.value) }}
              </div>
            </el-form-item>
          </el-form>
        </el-col>
      </el-row>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button type="primary" @click="visible = false">确定</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="ViewProjectInfoDrawer">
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

const displayFields = computed(() => [
  { key: "itemName", label: "项目名称", value: props.detailData?.itemName },
  {
    key: "originalCreditorName",
    label: "原债权方全称",
    value: props.detailData?.originalCreditorName,
  },
  {
    key: "originalCreditorAbbreviation",
    label: "原债权方简称",
    value: props.detailData?.originalCreditorAbbreviation,
  },
]);

function showText(value) {
  return value ? String(value) : "-";
}
</script>

<style scoped>
.view-drawer-body {
  padding: 0 16px;
  max-height: calc(100vh - 160px);
  overflow-y: auto;
}

.field-value {
  flex: 1;
  line-height: 32px;
  color: #303133;
  font-weight: 600;
  word-break: break-all;
}

.view-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.view-form :deep(.el-form-item__label) {
  color: #303133;
  line-height: 32px;
}

.view-form :deep(.el-form-item__content) {
  line-height: 32px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
}
</style>

