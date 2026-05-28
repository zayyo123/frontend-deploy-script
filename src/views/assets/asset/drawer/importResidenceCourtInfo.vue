<template>
  <el-drawer v-model="open" title="导入户籍及法院信息" :size="760" destroy-on-close :before-close="onBeforeClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="92px">
      <el-form-item v-if="form.batchNum" label="批次号">
        {{ form.batchNum }}
      </el-form-item>

      <el-form-item label="模版下载">
        <el-button type="primary" link style="text-decoration: underline" @click="emit('download-template')">
         点击下载导入户籍及法院信息模版（支持5万条数据）
        </el-button>
      </el-form-item>

      <el-form-item label="上传文件" prop="fileUrl">
        <div class="upload-content">
          <el-input v-show="false" v-model="form.fileUrl" />
          <el-upload
            ref="uploadRef"
            :file-list="fileList"
            drag
            :limit="1"
            :show-file-list="true"
            accept=".xls,.xlsx,.csv"
            :headers="upload.headers"
            :action="upload.url"
            :on-change="handleFileEditChange"
            :before-remove="handleRemove"
            :on-success="handleFileSuccess"
          >
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                <span class="mr10">支持扩展名：.xls、.xlsx、.vsb</span>
              </div>
            </template>
          </el-upload>
        </div>
      </el-form-item>
    </el-form>

    <div class="warn-text">
      注：如案件已存在户籍省、户籍市、户籍区、户籍地法院、单位法院的字段信息，本次导入将会更新以上字段信息
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="close">取消</el-button>
        <el-button type="primary" :loading="saving" @click="confirm">提交</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="ImportResidenceCourtInfoDrawer">
import { getToken } from "@/utils/auth";

const emit = defineEmits(["confirm", "download-template"]);
const { proxy } = getCurrentInstance();

const open = ref(false);
const saving = ref(false);
const uploadRef = ref(null);
const formRef = ref(null);
const fileList = ref([]);
const upload = reactive({
  headers: { Authorization: "Bearer " + getToken() },
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});

const form = reactive({
  id: undefined,
  batchNum: "",
  ownerId: undefined,
  productId: undefined,
  fileUrl: "",
  fileName: "",
});

const rules = {
  fileUrl: [{ required: true, message: "请上传文件！", trigger: "blur" }],
};

function reset() {
  uploadRef.value?.clearFiles?.();
  fileList.value = [];
  form.id = undefined;
  form.batchNum = "";
  form.ownerId = undefined;
  form.productId = undefined;
  form.fileUrl = "";
  form.fileName = "";
  saving.value = false;
  nextTick(() => formRef.value?.clearValidate?.());
}

function opendrawer(payload = {}) {
  reset();
  form.id = payload?.id;
  form.batchNum = payload?.batchNum || "";
  form.ownerId = payload?.ownerId;
  form.productId = payload?.productId;
  open.value = true;
}

function onBeforeClose(done) {
  reset();
  done();
}

function close() {
  open.value = false;
}

function handleFileEditChange(file, uploadFiles) {
  fileList.value = uploadFiles || [];
  if (uploadFiles?.length > 1) {
    proxy.$modal.msgWarning("只能上传一个文件");
    uploadFiles.pop();
    fileList.value = uploadFiles;
    return false;
  }
}

function handleRemove(file, uploadFiles) {
  fileList.value = uploadFiles || [];
  form.fileUrl = "";
  form.fileName = "";
}

const handleFileSuccess = (response, file) => {
  const { code, data } = response;
  if (code !== 200) {
    proxy.$modal.msgWarning(`文件《${file.name}》上传失败！`);
    file.status = "error";
    return false;
  }
  proxy.$modal.msgSuccess("文件上传成功！");
  file.status = "success";
  file.url = data.url;
  fileList.value = [file];
  form.fileUrl = data.url;
  form.fileName = file.name;
  nextTick(() => formRef.value?.validateField?.("fileUrl"));
}

function confirm() {
  saving.value = true;
  formRef.value?.validate((valid) => {
    if (!valid) {
      saving.value = false;
      return;
    }

    emit("confirm", {
      id: form.id,
      batchNum: form.batchNum,
      ownerId: form.ownerId,
      productId: form.productId,
      fileUrl: form.fileUrl,
      fileName: form.fileName,
      originalFilename: form.fileName,
    });
    saving.value = false;
    close();
  });
}

defineExpose({
  opendrawer,
});
</script>

<style lang="scss" scoped>
.warn-text {
  color: #f56c6c;
  margin-top: 6px;
  line-height: 20px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
.upload-content :deep(.el-upload) {
  width: 520px; // 想要的宽度
}
</style>

