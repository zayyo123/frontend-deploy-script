<template>
  <el-drawer
    v-model="visible"
    title="确认结算"
    direction="rtl"
    size="800px"
    :close-on-click-modal="false"
    append-to-body
  >
    <div class="confirm-settlement-content">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="上传付款凭证" prop="files" required>
          <el-upload
            ref="uploadRef"
            v-model:file-list="fileList"
            :action="uploadUrl"
            :auto-upload="false"
            :limit="2"
            :on-change="handleChange"
            :on-remove="handleRemove"
            :before-upload="beforeUpload"
            accept=".pdf,.png,.jpeg,.jpg"
            drag
          >
            <el-icon class="el-icon--upload">
              <upload-filled />
            </el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
          </el-upload>
        </el-form-item>
        <div class="upload-tips">
          <p>1、支持.pdf、.png、.jpeg格式文件；</p>
          <p>2、最大上传两个文件，单文件最大20M；</p>
        </div>
      </el-form>
    </div>

    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleConfirm">
        确认结算
      </el-button>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref, reactive } from "vue";
import { getCurrentInstance } from "vue";
import { UploadFilled } from "@element-plus/icons-vue";
import { uploadPaymentVoucher } from "@/api/serviceFee/settlementData";

const { proxy } = getCurrentInstance();

const visible = ref(false);
const loading = ref(false);
const fileList = ref([]);
const orderId = ref(null);
const uploadUrl = ref(""); // 占位，实际不使用自动上传
const formRef = ref(null);

const formData = reactive({
  files: [],
});

// 自定义验证函数 - 验证文件是否已上传
const validateFiles = (_rule, _value, callback) => {
  if (fileList.value.length === 0) {
    callback(new Error("请上传付款凭证"));
  } else {
    callback();
  }
};

const rules = {
  files: [
    {
      required: true,
      validator: validateFiles,
      trigger: "change",
    },
  ],
};

// 显示抽屉
function show(id) {
  orderId.value = id;
  visible.value = true;
  fileList.value = [];
  // 重置表单验证
  setTimeout(() => {
    formRef.value?.clearValidate();
  }, 0);
}

// 文件变化时的钩子
function handleChange(file, uploadFileList) {
  fileList.value = uploadFileList;
}

// 移除文件时的钩子
function handleRemove(file, uploadFileList) {
  fileList.value = uploadFileList;
}

// 上传前校验
function beforeUpload(file) {
  const isValidType = [".pdf", ".png", ".jpeg", ".jpg"].some((type) =>
    file.name.toLowerCase().endsWith(type)
  );
  const isLt20M = file.size / 1024 / 1024 < 20;

  if (!isValidType) {
    proxy.$modal.msgError("只能上传.pdf、.png、.jpeg格式的文件！");
    return false;
  }
  if (!isLt20M) {
    proxy.$modal.msgError("上传文件大小不能超过20MB！");
    return false;
  }
  return false; // 阻止自动上传
}

// 取消
function handleCancel() {
  visible.value = false;
  fileList.value = [];
  formRef.value?.clearValidate();
}

// 确认结算
function handleConfirm() {
  // 先进行表单验证
  formRef.value?.validate((valid) => {
    if (!valid) {
      return false;
    }

    // 构建FormData
    const formData = new FormData();
    fileList.value.forEach((file) => {
      formData.append("files", file.raw);
    });
    formData.append("orderId", orderId.value);

    // console.log("=== FormData 内容 ===");
    // for (let [key, value] of formData.entries()) {
    //   console.log(key, value);
    // }
    // console.log("orderId:", orderId.value);
    // console.log("文件列表:", fileList.value);
    
    loading.value = true;
    uploadPaymentVoucher(formData)
      .then(() => {
        proxy.$modal.msgSuccess("确认结算成功");
        visible.value = false;
        fileList.value = [];
        proxy.$emit("success"); // 触发成功事件
      })
      .catch(() => {})
      .finally(() => {
        loading.value = false;
      });
  });
}

defineExpose({
  show,
});
</script>

<style lang="scss" scoped>
.confirm-settlement-content {
  padding: 0 20px;
}

.upload-tips {
  margin-top: 10px;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 12px;
  color: #606266;
  line-height: 1.8;

  p {
    margin: 0;
  }
}

:deep(.el-upload-dragger) {
  width: 100%;
  height: 200px;
}
</style>
