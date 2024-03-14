<template>
  <el-dialog title="提示" width="700px" v-model="open" @close="cancel">
    <div class="dialog-tip">
      <el-icon class="ml20" :size="36" color="#409eff">
        <WarningFilled />
      </el-icon>
      <span class="ml20">请确认是否结佣完成？</span>
    </div>
    <el-form :model="form" ref="formRef" :rules="rules" :label-width="120">
      <el-form-item label="上传结佣凭证" prop="fileUrl">
        <el-upload
          ref="uploadRef"
          accept=".jpg, .png, .zip, .doc, .docx, .pdf"
          :headers="upload.headers"
          :action="upload.url"
          :before-upload="handleFileUploadBefore"
          :on-remove="handleBackRemove"
          :on-change="handleEditChange"
          :limit="1"
          :on-success="handleContractFileSuccess"
          :file-list="fileImportList"
          :auto-upload="false"
        >
          <template #trigger>
            <el-button
              class="mr10"
              :disabled="fileImportList.length > 0"
              type="primary"
              >选取文件</el-button
            >
          </template>
          <el-button type="success" @click="submitFile">上传到服务器</el-button>
          <template #tip>
            <div class="el-upload__tip">
              支持格式：.jpg .png .zip .doc .docx .pdf ，仅支持单个文件上传且不能超过20MB
            </div>
          </template>
        </el-upload>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" :loading="loading" @click="submit" :disabled="single"
          >确定</el-button
        >
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { getToken } from "@/utils/auth";
import { insertVoucherRecord } from "@/api/finance/settlementCenter";
//全局属性
const { proxy } = getCurrentInstance();
const emits = defineEmits(["getList"]);
const upload = reactive({
  // 设置上传的请求头部
  headers: { Authorization: "Bearer " + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});
const fileImportList = ref([]);
//表单属性
const data = reactive({
  form: {
    fileOldName: undefined,
    fileUrl: undefined,
    fileNewName: undefined,
  },
  rules: {
    fileUrl: [
      { required: true, message: proxy.pleaseUpload('结佣凭证文件'), trigger: "change" },
    ],
  },
});
const { form, rules } = toRefs(data);
const loading = ref(false);
const open = ref(false);
const ids = ref([]);
const selectDateList = ref([]);
const single = ref(true);
//打开弹窗
function opendialog(dataId, dateList) {
  open.value = true;
  ids.value = dataId;
  selectDateList.value = dateList;
  single.value = true;
}

/** 文件上传前的处理*/
const handleFileUploadBefore = (file, fileList) => {
  let formatFileList = file?.name.split(".");
  let fileType = formatFileList[formatFileList.length - 1];
  if (!["jpg", "png", "zip", "doc", "docx", "pdf"].includes(fileType)) {
    proxy.$modal.msgWarning(
      "请上传扩展名为.jpg, .png, .zip, .doc, .docx, .pdf的文件"
    );
    return false;
  }
  let size = file.size;
  if (size > 20 * 1024 * 1024) {
    proxy.$modal.msgWarning(proxy.uploadFileSizeLimit('20M'));
    return false;
  }
};

//文件列表变化
function handleEditChange(file, fileList) {
  if (file.size > 20 * 1024 * 1024) {
    proxy.$modal.msgWarning(proxy.uploadFileSizeLimit('20M'));
    fileList.pop();
    return false;
  }
  if (fileList.length > 0) {
    fileImportList.value = fileList;
  }
}

/* 上传文件上传成功处理 */
const handleContractFileSuccess = (response, file, fileList) => {
  const { code, data, msg } = response;
  if (code !== 200) {
    proxy.$modal.msgWarning(msg);
    file.status = "error";
    return false;
  } else {
    proxy.$modal.msgSuccess("文件上传成功！");
    form.value.fileUrl = data.url;
    form.value.fileOldName = data.originalFilename;
    form.value.fileNewName = data.name;
    single.value = false;
  }
};

//删除
function handleBackRemove() {
  form.value.fileUrl = undefined;
  fileImportList.value = [];
}

//上传到服务器
function submitFile() {
  proxy.$refs[`uploadRef`].submit();
}

//提交信息
function submit() {
  loading.value = true;
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      let req = JSON.parse(JSON.stringify(form.value));
      req.settlementDateList = selectDateList.value;
      req.allocationTeam = ids.value.toString();
      req.idList = JSON.parse(JSON.stringify(ids.value));
      insertVoucherRecord(req)
        .then((res) => {
          proxy.$modal.msgSuccess("操作成功！");
          cancel();
          emits("getList");
        })
        .finally(() => {
          loading.value = false;
        });
    } else {
      loading.value = false;
    }
  });
}

//取消
function cancel() {
  reset();
  open.value = false;
}

//重置表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    fileOldName: undefined,
    fileUrl: undefined,
    fileNewName: undefined,
  };
  fileImportList.value = [];
}

defineExpose({
  opendialog,
});
</script>

<style lang="scss" scoped>
.dialog-tip {
  line-height: 36px;
  margin-bottom: 10px;
  & > span {
    vertical-align: top;
    font-size: 16px;
    color: #666;
  }
}
:deep(.el-upload-list__item-file-name){
  width: 500px;
}
</style>
