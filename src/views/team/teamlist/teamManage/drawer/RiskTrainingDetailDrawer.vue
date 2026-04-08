<template>
  <el-drawer
    v-model="visible"
    title="风控合规培训详情"
    size="560px"
    append-to-body
    destroy-on-close
  >
    <div class="drawer-body">
      <el-form label-width="170px">
        <el-form-item label="机构名称">
          <span class="readonly-text">{{ detail.teamName || "--" }}</span>
        </el-form-item>

        <el-form-item label="完成时间">
          <span class="readonly-text">{{ detail.finishTime || "--" }}</span>
        </el-form-item>

        <el-form-item label="附件">
          <div v-if="files.length" class="attachment-list">
            <div
              v-for="(file, idx) in files"
              :key="file.id || file.fileId || file.url || file.fileUrl || `file-${idx}`"
              class="attachment-item"
            >
              <el-link
                type="primary"
                :underline="false"
                @click.prevent="downloadAttachment(file)"
              >
                {{ file.name || file.fileName || `附件${idx + 1}` }}
              </el-link>
            </div>
          </div>
          <span v-else class="readonly-text">--</span>
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="visible = false">关闭</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="RiskTrainingDetailDrawer">
import { computed, reactive, ref, watch, getCurrentInstance } from "vue";
import { getTeamRiskTrainingById } from "@/api/team/riskTraining";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  riskId: { type: [String, Number], default: "" },
  teamName: { type: String, default: "" },
});
const emit = defineEmits(["update:modelValue"]);

const { proxy } = getCurrentInstance();

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const detail = reactive({
  teamName: "",
  finishTime: "",
});
const files = ref([]);

function resetData() {
  detail.teamName = "";
  detail.finishTime = "";
  files.value = [];
}

async function fetchDetail() {
  if (!props.riskId) return;
  try {
    const res = await getTeamRiskTrainingById({ id: props.riskId });
    const data = res?.data || {};
    detail.teamName = props.teamName || data.teamName || "";
    detail.finishTime = data.finishTime || "";
    files.value = data.riskTrainingFile || [];
  } catch (error) {
    proxy?.$modal?.msgError?.("获取风控培训详情失败");
    resetData();
  }
}

function downloadAttachment(file) {
  const url = file?.url || file?.fileUrl;
  if (url) {
    window.open(url);
    return;
  }

  const id = file?.id || file?.fileId;
  if (id && proxy?.download) {
    const name = file?.name || file?.fileName || "附件";
    const api = file?.downloadApi || "/team/riskTraining/download";
    proxy.download(api, { id }, name);
    return;
  }

  proxy?.$modal?.msgWarning?.("该附件缺少下载地址");
}

watch(
  () => props.modelValue,
  (v) => {
    if (v) {
      resetData();
      fetchDetail();
    } else {
      resetData();
    }
  }
);
</script>

<style scoped>
.drawer-body {
  padding-right: 8px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.readonly-text {
  color: #606266;
  line-height: 32px;
  display: inline-block;
  max-width: 100%;
  word-break: break-all;
}

.attachment-list {
  width: 100%;
  max-height: 260px;
  overflow-y: auto;
}

.attachment-item {
  padding: 8px 6px;
  border-bottom: 1px solid #ebeef5;
  text-align: left;
}

.attachment-item:last-child {
  border-bottom: none;
}

.attachment-item:hover {
  background: #f5f7fa;
  border-radius: 4px;
}
</style>

