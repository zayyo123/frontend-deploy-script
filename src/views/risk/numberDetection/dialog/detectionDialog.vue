<template>
  <el-dialog
    v-model="open"
    title="号码检测"
    :width="600"
    :before-close="cancel"
  >
    <el-form
      ref="queryRef"
      :model="form"
      :rules="rules"
      label-width="auto"
    >
      <el-form-item
        label="批次名称"
        prop="batchName"
      >
        <el-input
          v-model="form.batchName"
          placeholder="请输入批次名称"
          :maxlength="30"
        />
      </el-form-item>
      <el-form-item
        label="导入文件"
        prop="excelFilePath"
      >
        <el-upload
          class="upload-demo"
          drag
          :limit="1"
          accept=".xls, .xlsx"
          :headers="upload.headers"
          :action="upload.url"
          :before-upload="handleFileUploadBefore"
          :before-remove="handleRemove"
          :on-success="handleFileSuccess"
          :on-change="handleEditChange"
          :file-list="fileList"
          :auto-upload="true"
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">
            将文件拖到此处，或<em>点击上传</em>
            <p>文件大小支持10M 支持扩展名：.xlsx</p>
          </div>
          <template #tip>
            <div>
              点击下载<el-button
                class="ml5 mr5"
                type="text"
                @click="proxy.downloadforjson('/caseManage/numberDetectionBatch/exportTemplate', {}, `号码检测模板${ + new Date() }.xlsx`)"
              >号码检测</el-button>模板
            </div>
          </template>
        </el-upload>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button
          type="primary"
          @click="successSend"
          :loading="loading"
        > 提交检测 </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { importData } from "@/api/risk/numberDetection"
const { proxy } = getCurrentInstance();

const emits = defineEmits(['getList'])

import { getToken } from "@/utils/auth";
const upload = reactive({
  // 设置上传的请求头部
  headers: { Authorization: getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/caseManage/numberDetectionBatch/upload",
});

const form = ref({});
const open = ref(false);
const loading = ref(false);

const rules = ref({
  batchName: [{ required: true, message: "请输入批次名称", trigger: "blur" }],
  excelFilePath: [{ required: true, message: "请上传文件", trigger: "blur" }],
})

const fileList = ref([]);

function openDialog () {
  open.value = true;
}


function resetData () {
  proxy.$refs['queryRef'].resetFields();
  fileList.value = [];
}

function cancel () {
  resetData();
  open.value = false;
}

const successSend = () => {
  proxy.$refs["queryRef"].validate((valid) => {
    if (valid) {
      loading.value = true;
      importData(form.value)
        .then(() => {
          cancel();
          proxy.$modal.msgSuccess("提交成功！");
          emits("getList");
        })
        .catch((error) => {
          proxy.$modal.msgWarning(error.message);
        })
        .finally(() => {
          loading.value = false;
        })
    }
  })
}


const handleRemove = () => {
  fileList.value = [];
  form.value.excelFilePath = undefined;
}

const handleFileUploadBefore = (file) => {
  let size = file.size;
  if (size > 100 * 1024 * 1024) {
    proxy.$modal.msgWarning("上传的单个文件不能超过100M!");
    return false;
  }
  return true;
};

//文件列表变化
function handleEditChange (file, fileList) {
  if (file.size > 100 * 1024 * 1024) {
    proxy.$modal.msgWarning("上传的单个文件不能超过100M!");
    fileList.pop();
    return false;
  }
}

const handleFileSuccess = (response, file, fileList) => {
  const { code, data, msg } = response;
  if (code !== 200) {
    proxy.$modal.msgWarning(msg);
    return false;
  } else {
    form.value.excelFilePath = data.fileUrl[0]
    proxy.$modal.msgSuccess("文件上传成功！");
  }
};

defineExpose({ openDialog })

</script>

<style lang="scss" scoped>
.upload-demo {
  width: 300px;
}
</style>