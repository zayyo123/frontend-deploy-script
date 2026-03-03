<template>
  <el-drawer
    title="模板导入预分案案件池"
    v-model="open"
    width="1000px"
    :before-close="cancel"
    append-to-body
  >
    <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
      <el-form-item label="模板文件">
        <el-button type="primary" link @click="downloadTemplate">
          下载模板
        </el-button>
      </el-form-item>
      <el-form-item label="文件上传" prop="fileUrl" required>
        <el-upload
          ref="uploadRef"
          drag
          :limit="1"
          accept=".xls,.xlsx"
          :headers="upload.headers"
          :action="upload.url"
          :on-change="handleFileChange"
          :on-progress="handleUploadProgress"
          :before-remove="handleRemove"
          :on-success="handleFileSuccess"
          :on-error="handleUploadError"
          :auto-upload="true"
          :file-list="fileList"
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        </el-upload>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" :loading="loading" @click="submit"
          >确 定</el-button
        >
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { ElMessage } from "element-plus";
import { getToken } from "@/utils/auth";
import { UploadFilled } from "@element-plus/icons-vue";
import {
  addPool,
  importPreAllocation,
  downloadExport,
} from "@/api/assets/casemanage.js";

const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList"]);

const open = ref(false);
const loading = ref(false);
const fileList = ref([]);
const uploadProgress = ref(0);

const data = reactive({
  form: {
    fileUrl: "",
    fileName: "",
  },
  rules: {
    fileUrl: [{ required: true, message: "请上传文件", trigger: "change" }],
  },
});

const { form, rules } = toRefs(data);

// 上传配置
const upload = reactive({
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
  headers: {
    Authorization: getToken(),
  },
});

// 打开对话框
function opendialog() {
  open.value = true;
  // 重置表单
  form.value = {
    fileUrl: "",
    fileName: "",
    originalFilename: "",
  };
  fileList.value = [];
  uploadProgress.value = 0;
  nextTick(() => {
    proxy.$refs["formRef"]?.resetFields();
  });
}

// 下载模板
function downloadTemplate() {
  downloadExport()
    .then((res) => {
      const blob = res instanceof Blob ? res : new Blob([res]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "模板导入预分案案件.xlsx";
      a.click();
      window.URL.revokeObjectURL(url);
    })
    .catch((err) => {
      console.log(err, "err");
      proxy.$modal?.msgError("模板下载失败，请稍后重试");
    });
}

// 文件变化
function handleFileChange(file, fileList) {
  fileList.value = fileList;
  // 触发表单验证
  nextTick(() => {
    proxy.$refs["formRef"]?.validateField("fileUrl");
  });
}

// 上传进度
function handleUploadProgress(event, file, fileList) {
  uploadProgress.value = Math.round(event.percent);
  console.log("上传进度", uploadProgress.value);
}

// 上传成功
function handleFileSuccess(response, file, fileList) {
  console.log("上传成功", response, file);
  if (response.code === 200) {
    form.value.fileUrl = response.data?.url || response.data?.fileUrl || "";
    form.value.fileName = file.name;
    form.value.originalFilename = response.data?.originalFilename || "";
    fileList.value = fileList;
    // 触发表单验证
    nextTick(() => {
      proxy.$refs["formRef"]?.validateField("fileUrl");
    });
    proxy.$modal.msgSuccess("文件上传成功！");
  } else {
    proxy.$modal.msgError(response.msg || "文件上传失败！");
    // 移除失败的文件
    const filteredList = fileList.filter((item) => item.uid !== file.uid);
    fileList.value = filteredList;
    form.value.fileUrl = "";
    form.value.fileName = "";
    form.value.originalFilename = "";
  }
}

// 上传失败
function handleUploadError(err, file, fileList) {
  proxy.$modal.msgError("文件上传失败！");
  // 移除失败的文件
  const filteredList = fileList.filter((item) => item.uid !== file.uid);
  fileList.value = filteredList;
  form.value.fileUrl = "";
  form.value.fileName = "";
  form.value.originalFilename = "";
}

// 移除文件
function handleRemove(file, fileList) {
  form.value.fileUrl = "";
  form.value.fileName = "";
  form.value.originalFilename = "";
  fileList.value = fileList;
  return true;
}

// 提交
function submit() {
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      if (!form.value.fileUrl) {
        proxy.$modal.msgWarning("请先上传文件");
        return;
      }
      loading.value = true;
      importPreAllocation(form.value)
        .then(() => {
          proxy.$refs["formRef"]?.resetFields();
          emit("getList");
          proxy.$modal.msgSuccess("导入成功！");
          cancel();
        })
        .catch(() => {
          // 从 Error 对象的 message 属性中获取错误信息
          const errorMessage = err?.message || String(err) || "";

          // 只有当错误信息包含"【人工操作】预分案规则未开启！"时才弹出弹窗
          if (errorMessage.includes("【人工操作】预分案规则未开启！")) {
            // 关闭 request.js 中统一弹出的 message 提示
            ElMessage.closeAll();
            // 使用 nextTick 确保消息已关闭后再显示自定义弹窗
            nextTick(() => {
              ElMessageBox.confirm(
                `
                <div>
                  <div style="color:#303133;font-size:14px;">
                    请先开启人工类型的预分案规则设置
                  </div>
                  <div style="color:#909399;font-size:12px;margin-top:6px;">
                    需要先开启规则再操作放入预分案池
                  </div>
                </div>
                `,
                "提示",
                {
                  dangerouslyUseHTMLString: true,
                  type: "error",
                  confirmButtonText: "前往设置",
                  cancelButtonText: "关闭",
                }
              )
                .then(() => {
                  router.push("/assets/preallocation/rulesSetting");
                })
                .catch(() => {
                  // 用户点击关闭，不做任何操作
                });
            });
          }
        })
        .finally(() => {
          loading.value = false;
        });
    }
  });
}

// 取消
function cancel() {
  proxy.$refs["formRef"]?.resetFields();
  form.value = {
    fileUrl: "",
    fileName: "",
    originalFilename: "",
  };
  fileList.value = [];
  uploadProgress.value = 0;
  open.value = false;
}

defineExpose({
  opendialog,
});
</script>

<style lang="scss" scoped>
:deep(.el-upload-dragger) {
  width: 100%;
}

:deep(.el-upload__text) {
  color: #606266;
  font-size: 14px;
  margin-top: 15px;

  em {
    color: #409eff;
    font-style: normal;
  }
}

:deep(.el-upload-list) {
  margin-top: 10px;
}

// Element Plus 的 required 属性会自动显示红色星号，无需额外样式
</style>
