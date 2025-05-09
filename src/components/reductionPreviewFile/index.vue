<template>
  <el-dialog title="预览" v-loading="loading" v-model="open" width="70vw" :before-close="cancel">
    <div class="reductionPreviewFile">
      <el-button type="text" style="font-size: 32px;" icon="ArrowLeftBold" :disabled="fileIndex == 0"
        @click="handlePre" />
      <div class="iframe iframe-content" v-if="isDownload(fileList[fileIndex]?.fileUrl)">
        《{{ fileList[fileIndex]?.firstName }}》文件预览不了，请<el-button type="text"
          @click="handleDownload(fileList[fileIndex])">点击下载</el-button>文件</div>
      <iframe class="iframe" v-else :src="fileList[fileIndex]?.fileUrl" :key="fileIndex" />
      <el-button type="text" style="font-size: 32px;" icon="ArrowRightBold" :disabled="fileIndex == fileList.length - 1"
        @click="handleNext" />
    </div>
  </el-dialog>
</template>

<script setup>
import { selectStagingRecord } from "@/api/assets/caseApprove/reduction";
const { proxy } = getCurrentInstance()
const fileList = ref([])
const fileIndex = ref(0)
const loading = ref(false)
const open = ref(false)
function openDialog(data) {
  loading.value = true
  selectStagingRecord({ id: data.id }).then(res => {
    if (!res.data.length) {
      proxy.$modal.msgWarning('用户没有上传凭证！')
      return flase
    }
    fileList.value = res.data
    open.value = true
  }).finally(() => loading.value = false)
}
// 下一个
function handleNext() {
  if (fileIndex.value < fileList.value.length) {
    fileIndex.value++
  }
}
// 上一个
function handlePre() {
  if (fileIndex.value > 0) {
    fileIndex.value--
  }
}

function handleDownload(fileInfo) {
  exportFile(fileInfo.fileUrl, fileInfo.firstName)
}

function exportFile(data, fileName) {
  // 地址不存在时，禁止操作
  if (!data) return;
  loading.value = true
  proxy.$modal.notify('正在下载中...')
  // 下载文件并保存到本地
  const callback = (data) => {
    // 创建a标签，使用 html5 download 属性下载，
    const link = document.createElement('a');
    // 创建url对象
    const objectUrl = window.URL.createObjectURL(new Blob([data]));
    link.style.display = 'none';
    link.href = objectUrl;
    // 自定义文件名称， fileName
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    // 适当释放url
    window.URL.revokeObjectURL(objectUrl);
  };
  // 把接口返回的url地址转换为 blob
  const xhr = new XMLHttpRequest();
  xhr.open('get', data, true);
  xhr.responseType = 'blob';
  xhr.onload = () => {
    // 返回文件流，进行下载处理
    callback(xhr.response);
    proxy.$modal.msgSuccess('操作成功！')
    loading.value = false
  };
  xhr.send(); // 不要忘记发送
};
function cancel() {
  open.value = false
  fileList.value = []
}
function isDownload(fileUrl) {
  if (!fileUrl) {
    return false
  }
  const fileTypeArr = ["xls", "xlsx", "docx", "doc"]
  const index = fileUrl.lastIndexOf('.')
  const fileType = fileUrl.slice(index + 1)
  return fileTypeArr.includes(fileType)
}
defineExpose({ openDialog })
</script>

<style lang="scss" scoped>
.iframe {
  height: 65vh;
  width: 100%;
}

.reductionPreviewFile {
  display: grid;
  max-height: 65vh;
  overflow: auto;
  align-items: center;
  grid-template-columns: 1fr 10fr 1fr;
}

.iframe-content {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
