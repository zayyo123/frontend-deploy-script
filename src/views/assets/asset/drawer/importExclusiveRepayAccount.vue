<template>
  <el-drawer
    v-model="drawerVisible"
    title="导入专属账户信息"
    size="720px"
    @closed="handleClosed"
  >
    <div class="drawer-body">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="导入批次号">
          <div class="batch-line">
            <span class="value">{{ batchNum || "-" }}</span>
            <el-button
              type="primary"
              link
              class="ml20"
              style="text-decoration: underline"
              @click="downloadTpl"
            >
              点击下载导入专属账户模版
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="专属专属账户文件" prop="fileUrl">
          <div class="upload-content">
            <el-input v-show="false" v-model="form.fileUrl" />
            <el-upload
              ref="uploadRef"
              drag
              show-file-list
              :limit="1"
              v-model:file-list="fileList"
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
                <div class="text-danger" style="font-size: 12px">
                  注：如案件已存在1对1专属账户，本次导入将会更新1对1专属账户信息
                </div>
              </template>
            </el-upload>
          </div>
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="close">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submit"
          >提交</el-button
        >
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { caseExAcctByAssetApi } from "@/api/assets/asset/asset";
import { getToken } from "@/utils/auth";
const { proxy } = getCurrentInstance();
const emit = defineEmits(["success"]);
const router = useRouter();

const drawerVisible = ref(false);
const submitting = ref(false);
const fileList = ref([]);

const upload = reactive({
  // 设置上传的请求头部
  headers: { Authorization: "Bearer " + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
  //合同上传地址
  curl: import.meta.env.VITE_APP_BASE_API + "/caseManage/asset/contract/upload",
});


const batchNum = ref("");
const selectedProduct = ref({});

const formRef = ref(null);
const form = reactive({
  fileUrl: undefined,
  originalFilename: undefined,
});

const rules = reactive({
  fileUrl: [
    { required: true, message: "请上传专属账户文件！", trigger: "blur" },
  ],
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
  fileList.value = [];
}

function handleFileEditChange(file, fileListData) {
  fileList.value = fileListData;
  
  if (fileListData.length > 1) {
    proxy.$modal.msgWarning("只能上传一个文件");
    // 移除当前添加的文件
    fileList.value = fileListData.slice(0, -1);
    // 清空 upload 组件并重新添加
    uploadRef.value.clearFiles();
    fileList.value.forEach(f => {
      uploadRef.value.handleStart(f);
    });
    return false;
  }
}
/* 案件上传文件移除 */
function handleRemove(file, fileList) {
  console.log(file, fileList);
  fileList = [];
  fileList.value = [];
  form.fileUrl = "";
   return true
}
/* 案件上传文件上传成功处理 */
const handleFileSuccess = (response, file, fileList) => {
  const { code, data } = response;
  if (code !== 200) {
    proxy.$modal.msgWarning(`文件《${file.name}》上传失败！`);
    file.status = "error";
    return false;
  } else {
    proxy.$modal.msgSuccess("文件上传成功！");
    form.fileUrl = data.url;
    form.originalFilename = file.name;
  }
};

function opendrawer(row) {
  selectedProduct.value = {};
  batchNum.value = row.batchNum || "";
  form.id = row.id || "";
  fileList.value = [];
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
  const reqApth = "caseManage/asset/import/downloadCaseExAcctTemplate";
  proxy.downloadforjson(reqApth, {}, `专属还款账号模板.xlsx`);
}



function goExclusiveImportLogTab() {
  router.push({
    path: "/assets/importLog",
    query: { type: "10" },
  });
}

function submitExclusiveImport() {
  emit("success");
  close();
  proxy.$modal
    .confirm(
      "专属账户导入任务已生成，请前往导入日志-导入专属账户页面查看导入状态",
      "提示",
      {
        type: "success",
        confirmButtonText: "查看状态",
        cancelButtonText: "知道了",
        closeOnClickModal: false,
        distinguishCancelAndClose: true,
      }
    )
    .then(() => {
      goExclusiveImportLogTab();
    })
    .catch((action) => {
      // 「知道了」对应 cancel；关闭角标/遮罩为 close，不跳转
      // if (action === "cancel") {
      //   goExclusiveImportLogTab();
      // }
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
  if (!form.fileUrl || uploadState.uploading || uploadState.uploadError) {
    const blockedReasons = [];
    if (!form.fileUrl)
      blockedReasons.push("fileUrl 为空（未拿到上传返回地址）");
    if (uploadState.uploading)
      blockedReasons.push("uploading=true（上传状态仍在进行中）");
    if (uploadState.uploadError)
      blockedReasons.push(`uploadError=${uploadState.uploadError}`);
    proxy.$modal.msgWarning("文件未上传成功，待文件上传成功后再点击提交");
    return;
  }

  formRef.value?.validate?.(async (valid) => {
    if (!valid) return;
    submitting.value = true;
    try {
      const res = await caseExAcctByAssetApi({
        id: form.id,
        fileUrl: form.fileUrl,
        originalFilename: form.originalFilename,
      });
      if (res.code !== 200) {
        proxy.$modal.msgWarning(`专属账户导入失败，错误信息：${res.msg || "未知错误"}`);
        return;
      }
      proxy.$modal.msgSuccess("专属账户导入任务已生成，请前往导入日志-导入专属账户页面查看导入状态");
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

