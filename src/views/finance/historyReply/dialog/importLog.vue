<template>
  <el-dialog title="导入还款记录" width="600px" v-model="open" @close="cancel">
    <el-form :model="form" ref="formRef" :rules="rules" :label-width="120">
      <el-form-item label="历史还款" prop="fileUrl">
        <el-upload
          ref="uploadRef"
          accept=".xlsx ,.xls"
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
              :icon="Upload"
              type="primary"
              >选取文件</el-button
            >
          </template>
          <el-button class="ml10" type="primary" link @click="downTpl()"
            >点击下载导入还款记录模板</el-button
          >
          <template #tip>
            <div class="el-upload__tip">
              支持扩展名：.xlsx .xls,最多可上传1个文件，每个文件小于100M
            </div>
          </template>
        </el-upload>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" :loading="loading" @click="submit">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { Upload } from "@element-plus/icons-vue";
import { getToken } from "@/utils/auth";
import { importCollection } from "@/api/finance/historyReply";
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
    oldName: undefined,
    fileUrl: undefined,
    newName: undefined
  },
  rules: {
    fileUrl: [{ required: true, message: proxy.pleaseUpload('历史还款文件'), trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);
const loading = ref(false);
const open = ref(false);
//打开弹窗
function opendialog() {
  open.value = true;
}
//下载导入还款记录
function downTpl() {
  proxy.download(
    "/caseManage/collectionFile/export",
    {},
    `tpl_导入还款记录模板.xlsx`
  );
}

/** 文件上传前的处理*/
const handleFileUploadBefore = (file, fileList) => {
  if (file?.name.indexOf(".xlsx") == -1 || file.name.indexOf(".xls") == -1) {
    proxy.$modal.msgWarning("请上传扩展名为.xlsx .xls的文件");
    return false;
  }
  let size = file.size;
  if (size > 100 * 1024 * 1024) {
    proxy.$modal.msgWarning(proxy.uploadFileSizeLimit('100M'));
    return false;
  }
};

//文件列表变化
function handleEditChange(file, fileList) {
  if (file.size > 100 * 1024 * 1024) {
    proxy.$modal.msgWarning(proxy.uploadFileSizeLimit('100M'));
    fileList.pop();
    return false;
  }
  if (fileList.length > 0) {
    fileImportList.value = fileList;
    proxy.$refs[`uploadRef`].submit();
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
    form.value.oldName = data.originalFilename;
    form.value.newName = data.name;
  }
};

//删除
function handleBackRemove() {
  form.value.fileUrl = undefined;
  fileImportList.value = [];
}

//提交信息
function submit() {
  loading.value = true;
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      let req = JSON.parse(JSON.stringify(form.value));
      importCollection(req)
        .then((res) => {
          proxy.$modal.msgSuccess("上传成功！");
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
    oldName: undefined,
    fileUrl: undefined,
    newName: undefined
  };
  fileImportList.value = [];
}

defineExpose({
  opendialog,
});
</script>

<style></style>
