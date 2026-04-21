<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    size="760px"
    append-to-body
    destroy-on-close
    :before-close="handleBeforeClose"
  >
    <div class="drawer-body import-body">
      <div class="import-row">
        <div class="import-label">
          <span class="required">*</span>
          上传档案数据
        </div>
        <div class="import-content">
          <CustomUpload
            v-model="fileList"
            :upload-url="uploadUrl"
            :multiple="false"
            :limit="1"
            :file-size="10"
            accept=".xlsx,.xls"
            :tip="tipText"
            @upload-success="handleUploadSuccess"
            @uploading-change="(uploading) => (hasUploading = uploading)"
          />
          <el-button link type="primary" class="template-link" @click="handleDownloadTemplate">
            下载上传模板
          </el-button>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">
          提交
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="AddProjectDrawer">
import { computed, getCurrentInstance, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import CustomUpload from "@/components/CustomUpload/index.vue";
import { archiveManageImport } from "@/api/assets/dataManage";
import { getToken } from "@/utils/auth";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  mode: { type: String, default: "add" }, // 保持兼容：父页面仍在传
  editData: { type: Object, default: () => ({}) }, // 保持兼容：父页面仍在传
  uploadUrl: { type: String, default: "/file/upload" },
  templateApi: { type: String, default: "" },
  templateFileName: { type: String, default: "档案数据导入模板.xlsx" },
});
const emit = defineEmits(["update:modelValue", "saved"]);

const visible = ref(false);

const saving = ref(false);
const hasUploading = ref(false);
const fileList = ref([]);

const drawerTitle = computed(() => "导入/更新");
const tipText = computed(() => "支持 .xlsx .xls 表格格式，单文件最大10MB，最多可传1份");
const templateApiPath = "/caseManage/archive/manage/downloadTemplate";

const { proxy } = getCurrentInstance() || {};

function resetDrawer() {
  saving.value = false;
  hasUploading.value = false;
  fileList.value = [];
}

watch(
  () => props.modelValue,
  (val) => {
    visible.value = val;
    if (val) {
      resetDrawer();
    }
  },
  { immediate: true }
);

watch(
  () => visible.value,
  (isOpen) => {
    emit("update:modelValue", isOpen);
    if (!isOpen) {
      resetDrawer();
    }
  }
);

function closeDrawer() {
  visible.value = false;
  emit("update:modelValue", false);
}

function handleCancel() {
  closeDrawer();
}

function handleBeforeClose(done) {
  closeDrawer();
  done?.();
}

function handleDownloadTemplate() {
  const url = `${import.meta.env.VITE_APP_BASE_API}${templateApiPath}`;
  fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${getToken() || ""}`,
    },
  })
    .then(async (res) => {
      if (!res.ok) {
        throw new Error("download failed");
      }
      const blob = await res.blob();
      const link = document.createElement("a");
      const href = URL.createObjectURL(blob);
      link.href = href;
      link.download = props.templateFileName || "模板.xlsx";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(href);
    })
    .catch(() => {
      ElMessage.error("下载失败");
    });
}

function handleUploadSuccess(resp) {
  const fileUrl = resp?.data?.url;
  const originalFilename = resp?.data?.originalFilename ;

  if (!fileUrl) return;
  fileList.value = [
    {
      name: originalFilename ,
      fileName: originalFilename ,
      url: fileUrl,
      fileUrl,
      status: "success",
      response: resp,
    },
  ];
}

function handleSave() {
  if (hasUploading.value) {
    ElMessage.warning("文件上传中，请上传完成后再提交");
    return;
  }
  if (!fileList.value?.length) {
    ElMessage.warning("请先上传档案数据文件");
    return;
  }
  saving.value = true;
  const file = fileList.value?.[0] || {};
  const fileUrl =
    file.fileUrl ||
    file.url ||
    file.response?.url ||
    file.response?.data?.url ||
    "";
  const originalFilename =
    file.fileName ||
    file.name ||
    file.response?.originalFilename ||
    file.response?.data?.originalFilename ||
    "";
  if (!fileUrl) {
    ElMessage.warning("未获取到上传文件地址，请重新上传");
    saving.value = false;
    return;
  }
  archiveManageImport({ fileUrl, originalFilename })
    .then(() => {
      ElMessage.success("导入成功");
      emit("saved", { mode: "import" });
      closeDrawer();
    })
    .catch((err) => {
      const apiMsg = err?.response?.data?.msg || err?.msg;
      ElMessage.error(apiMsg || "导入失败");
    })
    .finally(() => {
      saving.value = false;
    });
}
</script>

<style scoped>
.drawer-body {
  max-height: calc(100vh - 160px);
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 8px;
}

.import-body {
  padding: 24px 0;
}

.import-row {
  display: flex;
  align-items: flex-start;
  gap: 24px;
  padding: 0 8px;
}

.import-label {
  width: 160px;
  flex: 0 0 160px;
  color: #303133;
  line-height: 32px;
  font-size: 14px;
}

.required {
  color: #f56c6c;
  margin-right: 4px;
}

.import-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;
}

.template-link {
  margin-top: 6px;
  align-self: flex-start;
  padding-left: 0;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>