<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    size="520px"
    append-to-body
    destroy-on-close
  >
    <div class="drawer-body">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="机构名称">
          <el-input v-model="form.teamName" disabled />
        </el-form-item>
        <el-form-item label="合同号" prop="contractNo" required>
          <el-input v-model="form.contractNo" placeholder="请输入档案编号" />
        </el-form-item>
        <el-form-item label="地址" prop="contractAddress">
          <el-input v-model="form.contractAddress" placeholder="请输入地址" />
        </el-form-item>
        <el-form-item label="合同签约主体" prop="contractTopic">
          <el-input v-model="form.contractTopic" placeholder="请输入合同签约主体" />
        </el-form-item>
        <el-form-item label="合同期限" prop="contractPeriod">
          <el-input v-model="form.contractPeriod" placeholder="请输入合同期限">
            <template #append>月</template>
          </el-input>
        </el-form-item>
        <el-form-item label="合同签约日期" prop="signDate" required>
          <el-date-picker
            v-model="form.signDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择合同签约日期"
          />
        </el-form-item>
        <el-form-item label="合同结束日期" prop="endDate" required>
          <el-date-picker
            v-model="form.endDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择合同结束日期"
          />
        </el-form-item>
        <el-form-item label="合同附件">
          <CustomUpload
            v-model="form.contractFiles"
            :multiple="true"
            :limit="5"
            @uploading-change="setContractUploading"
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

<script setup name="AddContractDrawer">
import { computed, ref, reactive, watch } from "vue";
import CustomUpload from "@/components/CustomUpload/index.vue";
import { addTeamContract, updateTeamContract } from "@/api/team/contract";
import { ElMessage } from "element-plus";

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
  contractNo: "",
  contractAddress: "",
  contractTopic: "",
  contractPeriod: "",
  signDate: "",
  endDate: "",
  contractFiles: [],
});

const drawerTitle = computed(() => (props.record ? "编辑合同信息" : "添加合同信息"));

function normalizeUploadFiles(files) {
  // CustomUpload 组件渲染时依赖：file.name / file.url / file.uid / file.status
  // 后端附件列表字段通常为：fileName / fileUrl / uid / status（部分接口可能缺失）
  return (files || []).map((file, idx) => {
    const uid = file?.uid ?? file?.id ?? `${Date.now()}_${idx}`;
    const fileUrl = file?.fileUrl ?? file?.url ?? "";
    const fileName = file?.fileName ?? file?.name ?? "";
    return {
      ...file,
      uid,
      url: fileUrl,
      // el-upload 展示用 name 字段
      name: fileName,
      // 让“已上传文件”进入 v-model 回填的 successFiles
      status: file?.status ?? "success",
      // 兼容后续保存时使用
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
      form.id = props.record?.id;
      form.teamName = props.record?.teamName ?? props.teamName;
      form.contractNo = props.record?.contractNo ?? "";
      form.contractAddress = props.record?.contractAddress ?? "";
      form.contractTopic = props.record?.contractTopic ?? "";
      form.contractPeriod = props.record?.contractPeriod ?? "";
      form.signDate = props.record?.signDate ?? "";
      form.endDate = props.record?.endDate ?? "";
      form.contractFiles = normalizeUploadFiles(
        props.record?.contractFiles ?? []
      );
    }
  }
);

function setContractUploading(uploading) {
  hasUploadingFiles.value = !!uploading;
}

const rules = {
  contractNo: [{ required: true, message: "请输入合同号", trigger: "blur" }],
  signDate: [{ required: true, message: "请选择合同签约日期", trigger: "change" }],
  endDate: [
    { required: true, message: "请选择合同结束日期", trigger: "change" },
    {
      validator: (rule, value, callback) => {
        if (!value || !form.signDate) {
          callback();
          return;
        }
        if (new Date(value) <= new Date(form.signDate)) {
          callback(new Error("合同结束日期必须晚于合同签约日期"));
        } else {
          callback();
        }
      },
      trigger: "change"
    }
  ],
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
        ElMessage.error("缺少机构ID，无法保存合同");
        return;
      }
      // CustomUpload 上传成功后，回填到 v-model 的字段结构在不同版本/时序下可能不完全一致
      // 这里保存时统一兜底：优先 fileUrl/url，其次从 file.response.data.url 回填
      const currentBizId = form.id;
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

      const teamAttachments = (form.contractFiles || []).map((file) => ({
        ...(currentBizId ? { bizId: currentBizId } : {}),
        fileType: 2,
        fileName: getFileName(file),
        fileUrl: getFileUrl(file),
      }));
      const teamContract = {
        id: form.id,
        teamId: currentTeamId,
        contractNo: form.contractNo,
        contractAddress: form.contractAddress,
        contractTopic: form.contractTopic,
        contractTerm: Number(form.contractPeriod) || 0,
        signDate: form.signDate,
        endDate: form.endDate,
        contractStatus: props.record?.contractStatus ?? 0,
      };
      const payload = { teamContract, teamAttachments };
      if (form.id) {
        await updateTeamContract(payload);
      } else {
        await addTeamContract(payload);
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

