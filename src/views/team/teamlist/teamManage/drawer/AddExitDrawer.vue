<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    size="560px"
    append-to-body
    destroy-on-close
  >
    <div class="drawer-body">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="170px"
      >
        <el-form-item label="机构名称">
          <el-input v-model="form.teamName" disabled style="width: 260px" />
        </el-form-item>

        <el-form-item label="保证金退还期限" prop="refundDepositTerm" required>
          <el-input 
            v-model="form.refundDepositTerm" 
            placeholder="请输入" 
            style="width: 260px"
            @input="form.refundDepositTerm = form.refundDepositTerm.replace(/[^\d]/g, '')"
          >
            <template #append>月</template>
          </el-input>
        </el-form-item>

        <el-form-item label="机构无欠税证明" prop="taxClearanceFiles" required>
          <CustomUpload
            v-model="form.taxClearanceFiles"
            :multiple="true"
            :limit="99"
            @uploading-change="(uploading) => setUploaderUploading('taxClearance', uploading)"
          />
        </el-form-item>

        <el-form-item label="清理承诺书" prop="cleanupCommitmentFiles" required>
          <CustomUpload
            v-model="form.cleanupCommitmentFiles"
            :multiple="true"
            :limit="99"
            @uploading-change="(uploading) => setUploaderUploading('cleanupCommitment', uploading)"
          />
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="saving"
          @click="handleSave"
        >
          保存
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="AddExitDrawer">
import { computed, reactive, ref, watch } from "vue";
import CustomUpload from "@/components/CustomUpload/index.vue";
import { ElMessage } from "element-plus";
import {
  addTeamExitManage,
  updateTeamExitManage,
} from "@/api/team/exitManage";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  teamId: { type: [String, Number], default: undefined },
  teamName: { type: String, default: "" },
  record: { type: Object, default: null },
});
const emit = defineEmits(["update:modelValue", "saved"]);

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit("update:modelValue", v),
});

const formRef = ref();
const saving = ref(false);
const uploaderUploading = reactive({
  taxClearance: false,
  cleanupCommitment: false,
});
const hasUploadingFiles = computed(
  () => uploaderUploading.taxClearance || uploaderUploading.cleanupCommitment
);

const form = reactive({
  id: undefined,
  teamName: props.teamName,
  refundDepositTerm: "",
  taxClearanceFiles: [],
  cleanupCommitmentFiles: [],
});

const drawerTitle = computed(() =>
  props.record ? "编辑退出信息" : "添加退出信息"
);

function normalizeUploadFiles(files) {
  return (files || []).map((file, idx) => {
    const uid = file?.uid ?? file?.id ?? `${Date.now()}_${idx}`;
    const fileUrl = file?.fileUrl ?? file?.url ?? "";
    const fileName = file?.fileName ?? file?.name ?? "";
    return {
      ...file,
      uid,
      url: fileUrl,
      name: fileName,
      status: file?.status ?? "success",
      fileUrl: fileUrl,
      fileName: fileName,
    };
  });
}

watch(
  () => props.teamName,
  (v) => {
    form.teamName = v;
  }
);

watch(
  () => props.modelValue,
  (v) => {
    if (v) {
      saving.value = false;
      uploaderUploading.taxClearance = false;
      uploaderUploading.cleanupCommitment = false;
      if (props.record) {
        form.id = props.record.id;
        form.teamName = props.record.teamName ?? props.teamName;
        form.refundDepositTerm =
          props.record.refundDepositTerm === 0 || props.record.refundDepositTerm
            ? String(props.record.refundDepositTerm)
            : "";
        form.taxClearanceFiles = Array.isArray(props.record.taxClearanceFiles)
          ? normalizeUploadFiles(props.record.taxClearanceFiles)
          : [];
        form.cleanupCommitmentFiles = Array.isArray(props.record.cleanupCommitmentFiles)
          ? normalizeUploadFiles(props.record.cleanupCommitmentFiles)
          : [];
      } else {
        form.id = undefined;
        form.teamName = props.teamName;
        form.refundDepositTerm = "";
        form.taxClearanceFiles = [];
        form.cleanupCommitmentFiles = [];
      }
    }
  }
);

function setUploaderUploading(key, uploading) {
  uploaderUploading[key] = !!uploading;
}

const rules = {
  refundDepositTerm: [
    { required: true, message: "请输入保证金退还期限", trigger: "blur" },
    { 
      pattern: /^\d+$/, 
      message: "保证金退还期限只能输入数字", 
      trigger: "blur" 
    }
  ],
  taxClearanceFiles: [{ required: true, message: "请上传机构无欠税证明", trigger: "change" }],
  cleanupCommitmentFiles: [{ required: true, message: "请上传清理承诺书", trigger: "change" }],
};

function handleSave() {
  if (hasUploadingFiles.value) {
    ElMessage.warning("文件上传中，请上传完成后再保存");
    return;
  }
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    saving.value = true;
    try {
      const currentTeamId =
        props.record?.teamId ?? (props.teamId ? Number(props.teamId) : undefined);
      if (!currentTeamId) {
        ElMessage.error("缺少机构ID，无法保存退出管理信息");
        return;
      }
      const teamExitManage = {
        id: form.id,
        teamId: currentTeamId,
        refundDepositTerm: Number(form.refundDepositTerm),
      };

      // CustomUpload 使用 axios 自定义上传时，回填到 v-model 的字段结构可能存在差异：
      // 有的版本直接带 `url/fileUrl`，有的只在 `file.response.data.url` 中提供。
      // 保存时统一兜底取值，避免 fileUrl 为空导致附件无法回传。
      const getFileUrl = (file) =>
        file?.fileUrl ||
        file?.url ||
        file?.response?.data?.url ||
        file?.response?.url ||
        "";
      const getFileName = (file) =>
        file?.fileName ||
        file?.name ||
        file?.response?.data?.originalFilename ||
        file?.response?.data?.fileName ||
        file?.response?.data?.name ||
        "";

      const currentBizId = form.id;
      const taxAttachments = (form.taxClearanceFiles || []).map((file) => ({
        ...(currentBizId ? { bizId: currentBizId } : {}),
        fileType: 6,
        fileName: getFileName(file),
        fileUrl: getFileUrl(file),
      }));
      const cleanupAttachments = (form.cleanupCommitmentFiles || []).map((file) => ({
        ...(currentBizId ? { bizId: currentBizId } : {}),
        fileType: 7,
        fileName: getFileName(file),
        fileUrl: getFileUrl(file),
      }));
      const payload = { teamExitManage, teamAttachments: [...taxAttachments, ...cleanupAttachments] };
      if (form.id) {
        await updateTeamExitManage(payload);
      } else {
        await addTeamExitManage(payload);
      }
      ElMessage.success("保存成功");
      emit("saved");
      visible.value = false;
    } finally {
      saving.value = false;
    }
  });
}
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
</style>

