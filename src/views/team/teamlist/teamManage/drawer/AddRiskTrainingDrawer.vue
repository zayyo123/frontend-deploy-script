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

        <el-form-item label="完成时间" prop="finishTime" required>
          <el-date-picker
            v-model="form.finishTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="yyyy-MM-dd"
            style="width: 260px"
          />
        </el-form-item>

        <el-form-item label="附件" prop="files">
          <CustomUpload
            v-model="form.files"
            :multiple="true"
            :limit="99"
            @uploading-change="setFilesUploading"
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

<script setup name="AddRiskTrainingDrawer">
import { computed, reactive, ref, watch } from "vue";
import CustomUpload from "@/components/CustomUpload/index.vue";
import { ElMessage } from "element-plus";
import {
  addTeamRiskTraining,
  updateTeamRiskTraining,
} from "@/api/team/riskTraining";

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
const hasUploadingFiles = ref(false);

const form = reactive({
  id: undefined,
  teamName: props.teamName,
  finishTime: "",
  files: [],
});

const drawerTitle = computed(() =>
  props.record ? "编辑风控合规培训信息" : "添加风控合规培训信息"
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
      hasUploadingFiles.value = false;
      if (props.record) {
        form.id = props.record.id;
        form.teamName = props.record.teamName ?? props.teamName;
        form.finishTime = props.record.finishTime || "";
        form.files = Array.isArray(props.record.files)
          ? normalizeUploadFiles(props.record.files)
          : [];
      } else {
        form.id = undefined;
        form.teamName = props.teamName;
        form.finishTime = "";
        form.files = [];
      }
    }
  }
);

function setFilesUploading(uploading) {
  hasUploadingFiles.value = !!uploading;
}

const rules = {
  finishTime: [{ required: true, message: "请选择完成时间", trigger: "change" }],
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
        ElMessage.error("缺少机构ID，无法保存培训信息");
        return;
      }
      const teamRiskTraining = {
        id: form.id,
        teamId: currentTeamId,
        finishTime: form.finishTime,
      };

      // CustomUpload 上传回填字段在不同版本/时序下可能缺失 url/fileUrl
      // 保存时统一兜底：优先取 fileUrl/url，其次从 file.response.data.url 回填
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

      const teamAttachments = (form.files || []).map((file) => ({
        ...(form.id ? { bizId: form.id } : {}),
        fileType: 8,
        fileName: getFileName(file),
        fileUrl: getFileUrl(file),
      }));
      const payload = { teamRiskTraining, teamAttachments };
      if (form.id) {
        await updateTeamRiskTraining(payload);
      } else {
        await addTeamRiskTraining(payload);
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

