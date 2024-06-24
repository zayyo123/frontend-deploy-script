<template>
  <el-dialog
    title="添加签章"
    v-model="open"
    width="800px"
    :before-close="cancel"
    append-to-body
  >
    <el-form :model="queryParams" :rules="rules" ref="queryRef" label-width="130px">
      <el-form-item label="签章名称" prop="signatureName">
        <el-input
          v-model="queryParams.signatureName"
          placeholder="请输入签章名称"
          maxlength="20"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="签章类型" prop="signatureType">
        <el-radio-group v-model="queryParams.signatureType">
          <el-radio :label="0">公司章</el-radio>
          <el-radio :label="1">个人章</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="签章ID" prop="signatureId">
        <el-input
          v-model="queryParams.signatureId"
          placeholder="请输入签章ID"
          maxlength="20"
          show-word-limit
        /><br />
        <span>签章ID来自深圳CA提供，如无请联系产品;</span>
      </el-form-item>
      <el-form-item label="状态" prop="signatureStatus">
        <el-radio-group v-model="queryParams.signatureStatus">
          <el-radio :label="1">启动</el-radio>
          <el-radio :label="0">禁用</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="选择机构" prop="signatureOrganize">
        <el-select
          v-model="queryParams.signatureOrganize"
          placeholder="请选择机构"
        ></el-select>
      </el-form-item>
      <el-form-item label="备注" prop="signatureRemark">
        <el-input
          v-model="queryParams.signatureRemark"
          type="textarea"
          maxlength="300"
          show-word-limit
          rows="4"
          placeholder="请输入备注"
        />
      </el-form-item>
      <el-form-item label="上传签章" prop="">
        <el-upload
          drag
          :limit="1"
          accept=".png,.jpg,jpeg"
          :headers="upload.headers"
          :action="upload.url"
          :before-upload="handleFileUploadBefore"
          :on-change="handleEditChange"
          :before-remove="handleContractRemove"
          :on-success="handleContractFileSuccess"
          :file-list="fileList"
          :disabled="isedit"
        >
          <el-icon class="avatar-uploader-icon" color="#999999" :size="40"
            ><Plus
          /></el-icon>
          <template #tip>
            <div class="el-upload__tip">
              <span class="mr10"
                >选择上传，上传内容为.png .jpg .jpeg 、内容不能超过20M</span
              >
            </div>
          </template>
        </el-upload>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button type="primary" @click="changeSuccess">确定</el-button>
      <el-button @click="cancel">取消</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { getToken } from "@/utils/auth";
const { proxy } = getCurrentInstance();

const upload = reactive({
  // 设置上传的请求头部
  headers: { Authorization: "Bearer " + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});

const open = ref(false);

const data = reactive({
  queryParams: {
    signatureName: undefined,
    signatureType: undefined,
    signatureId: undefined,
    signatureOrganize: undefined,
    signatureStatus: undefined,
    signatureRemark: undefined,
  },

  rules: {
    signatureName: [{ required: true, message: "请输入签章名称", trigger: "blur" }],
    signatureType: [{ required: true, message: "请选择签章类型", trigger: "change" }],
    signatureStatus: [{ required: true, message: "请选择签章状态", trigger: "change" }],
  },
});
const { queryParams, rules } = toRefs(data);

const openDialog = () => {
  open.value = true;
};

const cancel = () => {
  open.value = false;
};

const changeSuccess = () => {
  proxy.$refs["queryRef"].validate((valid) => {
    if (valid) {
    }
  });
};

//上传案件文件
function submitFile() {
  proxy.$refs["uploadRef"].submit();
}

/** 文件上传前的处理*/
const handleFileUploadBefore = (file, fileList) => {
  let size = file.size;
  if (size > 20 * 1024 * 1024) {
    proxy.$modal.msgWarning("上传的单个文件不能超过20M!");
    return false;
  }
};

function handleFileEditChange(file, fileList) {
  if (fileList?.length > 1) {
    proxy.$modal.msgWarning("只能上传一个文件");
    fileList.pop();
    return false;
  }
}

//文件列表变化
function handleEditChange(file, fileList) {
  if (file.size > 20 * 1024 * 1024) {
    proxy.$modal.msgWarning("上传的单个文件不能超过20M!");
    fileList.pop();
    return false;
  }
  if (fileList?.length > 1) {
    proxy.$modal.msgWarning("只能上传一个文件");
    fileList.pop();
    return false;
  }
}

//案件上传文件列表变化
function handleCaseEditChange(file, fileList) {
  if (file.name.indexOf(".xlsx") == -1 && file.name.indexOf(".vsb") == -1) {
    proxy.$modal.msgWarning("请上传.xlsx或.vsb格式文件！");
    fileList.pop();
    return false;
  }
  if (fileList.length > 1) {
    proxy.$modal.msgWarning("只能上传一个文件！");
    fileList.pop();
    return false;
  }
}

/* 案件上传文件移除 */
function handleRemove(file, fileList) {
  form.value.fileUrl = "";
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
    // form.value.fileUrl = data.url;
    // form.value.originalFilename = file.name;
  }
};

//委案合同上传文件移除
function handleContractRemove(file, fileList) {
  if (file.response && file.response.code === 200) {
    let id = file.response.data;
    // let index = form.value.contractIds.indexOf(id);
    // form.value.contractIds.splice(index, 1);
  }
}

/* 委案合同上传文件上传成功处理 */
const handleContractFileSuccess = (response, file, fileList) => {
  const { code, data } = response;
  if (code !== 200) {
    proxy.$modal.msgWarning(`文件《${file.name}》上传失败！`);
    file.status = "error";
    return false;
  } else {
    proxy.$modal.msgSuccess("文件上传成功！");
    // form.value.contractIds.push(response.data);
  }
};

defineExpose({ openDialog });
</script>

<style lang="scss" scoped>
:deep(.el-upload) {
  .el-upload-dragger {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 200px;
    height: 150px;
  }
}
</style>
