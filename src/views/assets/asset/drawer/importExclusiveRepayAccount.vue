<template>
  <el-drawer v-model="drawerVisible" title="导入专属还款账户" size="720px" @closed="handleClosed">
    <div class="drawer-body">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="导入批次号">
          <div class="batch-line">
            <span class="value">{{ batchNum || "-" }}</span>
            <el-button type="primary" link class="ml20" style="text-decoration: underline" @click="downloadTpl">
              点击下载导入专属账户模版
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="联系人模版" prop="fileUrl">
          <div class="upload-content">
            <el-input v-show="false" v-model="form.fileUrl" />
            <ExclusiveAccountUpload
              :model-value="{ fileUrl: form.fileUrl, originalFilename: form.originalFilename }"
              :max-files="1"
              accept=".xls,.xlsx"
              upload-text="点击或将文件拖拽到这里上传"
              accept-tip-text="支持扩展名：.xls/.xlsx"
              warning-tip-text="注：如案件已存在1对1专属账户，本次导入将会更新1对1专属账户信息"
              @update:modelValue="handleUploadValueChange"
              @upload-status-change="handleUploadStatusChange"
            />
          </div>
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="close">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submit">提交</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import ExclusiveAccountUpload from "@/components/ExclusiveAccountUpload/index.vue";

const { proxy } = getCurrentInstance();
const emit = defineEmits(["success"]);
const router = useRouter();

const drawerVisible = ref(false);
const submitting = ref(false);

const batchNum = ref("");
const selectedProduct = ref({});

const formRef = ref(null);
const form = reactive({
  fileUrl: undefined,
  originalFilename: undefined,
});

const rules = reactive({
  fileUrl: [{ required: true, message: "请上传专属账户文件！", trigger: "blur" }],
});

const uploadState = reactive({
  uploading: false,
  uploadProgress: 0,
  uploadError: "",
});

function resetState() {
  form.fileUrl = undefined;
  form.originalFilename = undefined;
  uploadState.uploading = false;
  uploadState.uploadProgress = 0;
  uploadState.uploadError = "";
  submitting.value = false;
  formRef.value?.clearValidate?.();
}

function opendrawer(payload = {}) {
  selectedProduct.value = payload.selectedProduct || {};
  batchNum.value = payload.batchNum || "";
  resetState();
  drawerVisible.value = true;
}

function close() {
  drawerVisible.value = false;
}

function handleClosed() {
  resetState();
}

function downloadTpl() {
  proxy.$modal.msgWarning("模板下载接口待接入");
}

function handleUploadValueChange(val) {
  form.fileUrl = val?.fileUrl;
  form.originalFilename = val?.originalFilename;
  console.log("[exclusive-import] upload value changed", {
    fileUrl: form.fileUrl,
    originalFilename: form.originalFilename,
    payload: val,
  });
}

function handleUploadStatusChange(status = {}) {
  uploadState.uploading = !!status.uploading;
  uploadState.uploadProgress = Number(status.uploadProgress || 0);
  uploadState.uploadError = status.uploadError || "";
  console.log("[exclusive-import] upload status changed", {
    uploading: uploadState.uploading,
    uploadProgress: uploadState.uploadProgress,
    uploadError: uploadState.uploadError,
    payload: status,
  });
}

function goExclusiveImportLogTab() {
  router.push({
    path: "/assets/importLog",
    query: { type: "9" },
  });
}

function submitExclusiveImport() {
  emit("success");
  close();
  proxy.$modal
    .confirm("专属账户导入任务已生成，请前往导入日志-导入专属账户页面查看导入状态", "提示", {
      type: "success",
      confirmButtonText: "查看状态",
      cancelButtonText: "知道了",
      closeOnClickModal: false,
      distinguishCancelAndClose: true,
    })
    .then(() => {
      goExclusiveImportLogTab();
    })
    .catch((action) => {
      // 「知道了」对应 cancel；关闭角标/遮罩为 close，不跳转
      if (action === "cancel") {
        goExclusiveImportLogTab();
      }
    });
}

function submit() {
  const submitSnapshot = {
    fileUrl: form.fileUrl,
    originalFilename: form.originalFilename,
    uploading: uploadState.uploading,
    uploadProgress: uploadState.uploadProgress,
    uploadError: uploadState.uploadError,
  };
  console.log("[exclusive-import] submit clicked", submitSnapshot);

  if (!form.fileUrl || uploadState.uploading || uploadState.uploadError) {
    const blockedReasons = [];
    if (!form.fileUrl) blockedReasons.push("fileUrl 为空（未拿到上传返回地址）");
    if (uploadState.uploading) blockedReasons.push("uploading=true（上传状态仍在进行中）");
    if (uploadState.uploadError) blockedReasons.push(`uploadError=${uploadState.uploadError}`);
    console.warn("[exclusive-import] submit blocked", {
      reasons: blockedReasons,
      submitSnapshot,
    });
    proxy.$modal.msgWarning("文件未上传成功，待文件上传成功后再点击提交");
    return;
  }

  formRef.value?.validate?.((valid) => {
    if (!valid) return;
    submitting.value = true;
    try {
      submitExclusiveImport();
    } finally {
      submitting.value = false;
    }
  });
}

defineExpose({ opendrawer });
</script>

<style lang="scss" scoped>
.drawer-body {
  padding-right: 6px;
}

.batch-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;

  .label {
    font-weight: 600;
  }
}

.upload-content {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>

