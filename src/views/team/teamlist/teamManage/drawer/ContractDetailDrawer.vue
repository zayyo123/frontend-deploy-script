<template>
  <el-drawer
    v-model="visible"
    title="合同详情"
    size="520px"
    append-to-body
    destroy-on-close
  >
    <div class="drawer-body" v-loading="loading">
      <el-form label-width="120px">
        <el-form-item label="机构名称">
          <span class="readonly-text">{{ detail.teamName || "--" }}</span>
        </el-form-item>
        <el-form-item label="合同号">
          <span class="readonly-text">{{ detail.contractNo || "--" }}</span>
        </el-form-item>
        <el-form-item label="地址">
          <span class="readonly-text">{{ detail.contractAddress || "--" }}</span>
        </el-form-item>
        <el-form-item label="合同签约主体">
          <span class="readonly-text">{{ detail.contractTopic || "--" }}</span>
        </el-form-item>
        <el-form-item label="合同期限">
          <span class="readonly-text">
            <template v-if="detail.contractTerm">
              {{ detail.contractTerm }} 月
            </template>
            <template v-else>--</template>
          </span>
        </el-form-item>
        <el-form-item label="合同签约日期">
          <span class="readonly-text">{{ detail.signDate || "--" }}</span>
        </el-form-item>
        <el-form-item label="合同结束日期">
          <span class="readonly-text">{{ detail.endDate || "--" }}</span>
        </el-form-item>

        <el-form-item label="合同附件">
          <div v-if="attachments.length" class="attachment-list">
            <div
              v-for="(file, idx) in attachments"
              :key="file.id || file.fileId || file.url || file.fileUrl || `${props.contractId}-${idx}`"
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

<script setup name="ContractDetailDrawer">
import { computed, reactive, ref, watch, getCurrentInstance } from "vue";
import { getTeamContractById } from "@/api/team/contract";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  contractId: { type: [String, Number], default: "" },
});
const emit = defineEmits(["update:modelValue"]);

const { proxy } = getCurrentInstance();

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const loading = ref(false);
const detail = reactive({
  teamName: "",
  contractNo: "",
  contractAddress: "",
  contractTopic: "",
  contractTerm: "",
  signDate: "",
  endDate: "",
});
const attachments = ref([]);

function resetData() {
  detail.teamName = "";
  detail.contractNo = "";
  detail.contractAddress = "";
  detail.contractTopic = "";
  detail.contractTerm = "";
  detail.signDate = "";
  detail.endDate = "";
  attachments.value = [];
}

async function fetchDetail() {
  if (!props.contractId) return;
  loading.value = true;
  try {
    const res = await getTeamContractById({ id: props.contractId });
    const data = res?.data ?? res ?? {};
    detail.teamName = data.teamName ?? "";
    detail.contractNo = data.contractNo ?? "";
    detail.contractAddress = data.contractAddress ?? "";
    detail.contractTopic = data.contractTopic ?? "";
    detail.contractTerm = data.contractTerm ?? "";
    detail.signDate = data.signDate ?? "";
    detail.endDate = data.endDate ?? "";
    attachments.value = Array.isArray(data.teamAttachments) ? data.teamAttachments : [];
  } catch (e) {
    proxy?.$modal?.msgError?.("获取合同详情失败");
    resetData();
  } finally {
    loading.value = false;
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
    const api = file?.downloadApi || "/caseManage/team/contract/download";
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

