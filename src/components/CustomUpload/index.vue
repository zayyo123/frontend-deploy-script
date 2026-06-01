<template>
  <div class="custom-upload-container">
    <el-upload
      ref="uploadRef"
      v-model:file-list="fileList"
      :action="uploadUrl"
      :multiple="multiple"
      :before-upload="beforeUpload"
      :http-request="handleUpload"
      :on-remove="handleRemove"
      :accept="accept"
      :limit="limit"
      :on-exceed="handleExceed"
    >
      <div class="upload-trigger">
        <el-icon><Plus /></el-icon>
      </div>
      
      <template #tip v-if="tip">
        <div class="upload-tip">
          {{ tip }}
        </div>
      </template>

      <template #file="{ file }">
        <div class="custom-file-item">
          <div class="file-main">
            <el-icon class="paperclip-icon"><Paperclip /></el-icon>
            <span class="file-name" :title="file.name">{{ file.name }}</span>
            <el-icon class="close-icon" @click="handleRemove(file)"><Close /></el-icon>
          </div>
          <div class="file-progress-wrapper" v-if="file.status === 'uploading'">
            <div class="progress-bar" :style="{ width: (file.percentage || 0) + '%' }"></div>
          </div>
        </div>
      </template>
    </el-upload>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { Plus, Close, Paperclip } from '@element-plus/icons-vue';
import axios from 'axios';
import { getToken } from "@/utils/auth";
import { ElMessage } from 'element-plus';

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  },
  uploadUrl: {
    type: String,
    default: '/file/upload'
  },
  multiple: {
    type: Boolean,
    default: true
  },
  limit: {
    type: Number,
    default: undefined
  },
  fileSize: {
    type: Number,
    default: undefined
  },
  accept: {
    type: String,
    default: undefined
  },
  tip: {
    type: String,
    default: undefined
  }
});

const emit = defineEmits([
  "update:modelValue",
  // 上传成功时透出后端返回值，便于业务层调试/回显
  "upload-success",
  // 上传失败时透出后端返回值（如有），便于业务层调试/提示
  "upload-error",
  // 文件上传状态变化（是否存在上传中的文件）
  "uploading-change",
]);

const uploadRef = ref(null);
const fileList = ref([...props.modelValue]);

// 监听外部 modelValue 的变化，同步到内部列表
watch(() => props.modelValue, (newVal) => {
  // 避免循环更新
  const isSame = JSON.stringify(newVal) === JSON.stringify(fileList.value.filter(f => f.status === 'success' || !f.status));
  if (!isSame) {
    fileList.value = [...newVal];
  }
}, { deep: true });

// 监听内部列表变化，同步到外部
watch(() => fileList.value, (newVal) => {
  const successFiles = newVal.filter(f => f.status === 'success' || !f.status);
  emit('update:modelValue', successFiles);
  const hasUploading = newVal.some((f) => f?.status === "uploading");
  emit("uploading-change", hasUploading);
}, { deep: true });

function beforeUpload(file) {
  // 格式校验
  if (props.accept) {
    const acceptList = props.accept.split(',').map(item => item.trim().toLowerCase());
    const isTypeValid = acceptList.some(ext => file.name.toLowerCase().endsWith(ext));
    if (!isTypeValid) {
      ElMessage.error(`文件 ${file.name} 格式不正确`);
      return false;
    }
  }

  // 大小校验
  if (props.fileSize) {
    const isSizeValid = file.size / 1024 / 1024 < props.fileSize;
    if (!isSizeValid) {
      ElMessage.error(`文件 ${file.name} 大小不能超过 ${props.fileSize}MB`);
      return false;
    }
  }

  return true;
}

function handleUpload(options) {
  const { file, onProgress, onSuccess, onError } = options;
  
  // 找到当前正在上传的文件对象
  const fileItem = fileList.value.find(f => f.uid === file.uid);
  
  const formData = new FormData();
  formData.append('file', file);

  const baseUrl = import.meta.env.VITE_APP_BASE_API || '';
  const fullUrl = props.uploadUrl.startsWith('http') ? props.uploadUrl : baseUrl + props.uploadUrl;

  axios.post(fullUrl, formData, {
    headers: {
      'Authorization': 'Bearer ' + getToken(),
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress: (progressEvent) => {
      const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      if (fileItem) fileItem.percentage = percent;
      onProgress({ percent });
    }
  }).then(res => {
    const resp = res?.data;
    if (resp?.code === 200) {
      const target = fileItem || file;
      const fileData = resp?.data || {};
      const finalUrl = fileData.url || resp.url || "";
      const finalName = fileData.originalFilename || fileData.fileName || fileData.name || resp.originalFilename || resp.fileName || resp.name || target?.name;
      if (target) {
        target.status = "success";
        target.url = finalUrl;
        // 兼容业务层保存字段口径
        target.fileUrl = finalUrl;
        target.path = finalUrl;
        target.fileName = finalName;
        target.name = finalName;
      }
      // 兜底：确保成功文件一定落到 fileList，避免表单校验仍认为空
      const existingIndex = fileList.value.findIndex((f) => f?.uid === (target?.uid || file?.uid));
      const normalizedFile = {
        ...(target || file || {}),
        uid: target?.uid || file?.uid,
        status: "success",
        url: finalUrl,
        fileUrl: finalUrl,
        path: finalUrl,
        fileName: finalName,
        name: finalName,
      };
      if (existingIndex > -1) {
        fileList.value.splice(existingIndex, 1, normalizedFile);
      } else {
        fileList.value.push(normalizedFile);
      }

      // 向外抛出完整接口返回值（res.data）
      emit("upload-success", resp);

      // onSuccess 只传 response（element-plus 期望签名），让 fileList 的状态正确落到 success
      onSuccess(resp);
    } else {
      const msg = resp?.msg || "上传失败";
      const target = fileItem || file;
      if (target) target.status = "fail";
      ElMessage.error(msg);
      emit("upload-error", resp);
      onError(new Error(msg));
    }
  }).catch(err => {
    const target = fileItem || file;
    if (target) target.status = 'fail';
    ElMessage.error("上传失败");
    emit("upload-error", err);
    onError(err);
  });
}

function handleExceed() {
  ElMessage.error(`最多只能上传 ${props.limit} 个文件`);
}

function handleRemove(file) {
  const index = fileList.value.findIndex(item => item.uid === file.uid);
  if (index !== -1) {
    fileList.value.splice(index, 1);
  }
}
</script>

<style lang="scss" scoped>
.custom-upload-container {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.upload-trigger {
  width: 120px;
  height: 120px;
  border: 1px dashed #dcdfe6;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  background-color: #fff;
  
  &:hover {
    border-color: var(--theme, #409eff);
    background-color: rgba(64, 158, 255, 0.02);
  }
  
  .el-icon {
    font-size: 32px;
    color: #c0c4cc;
  }
}

.upload-tip {
  color: #606266;
  font-size: 14px;
  margin: 12px 0;
  line-height: 1.4;
}

.custom-file-list {
  width: 100%;
  max-width: 600px;
}

.custom-file-item {
  margin-bottom: 12px;
  position: relative;
  
  .file-main {
    display: flex;
    align-items: center;
    padding: 4px 0;
    
    .paperclip-icon {
      font-size: 16px;
      color: #909399;
      margin-right: 8px;
      transform: rotate(45deg);
    }
    
    .file-name {
      font-size: 14px;
      color: #606266;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      margin-right: 12px;
    }
    
    .close-icon {
      font-size: 14px;
      color: #909399;
      cursor: pointer;
      transition: color 0.2s;
      
      &:hover {
        color: #f56c6c;
      }
    }
  }
  
  .file-progress-wrapper {
    height: 2px;
    background-color: #f5f7fa;
    border-radius: 1px;
    overflow: hidden;
    margin-top: 2px;
    width: 80%;
    
    .progress-bar {
      height: 100%;
      background-color: var(--theme, #409eff);
      transition: width 0.3s ease;
    }
  }
}

.list-enter-active,
.list-leave-active {
  transition: all 0.4s cubic-bezier(0.55, 0, 0.1, 1);
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.list-leave-active {
  position: absolute;
}
</style>
