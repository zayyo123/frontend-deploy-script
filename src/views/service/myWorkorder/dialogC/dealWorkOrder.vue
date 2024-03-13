<template>
  <el-dialog title="工单处理" v-model="open" append-to-body :before-close="cancel">
    <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
      <el-form-item label="处理状态" prop="orderState">
        <el-radio-group v-model="form.orderState">
          <el-radio :label="0">处理中</el-radio>
          <el-radio :label="1">已完成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="跟进内容" prop="workFollowContent">
        <el-input v-model="form.workFollowContent" type="textarea" :rows="4" placeholder="请输入" maxlength="300" show-word-limit />
      </el-form-item>
      <el-form-item label="附件" prop="accessory">
          <el-upload
            ref="uploadRef"
            accept=".xls, .xlsx, .docx, .doc, .mp3, .pdf, .zip, .jpg, .png "
            :headers="upload.headers"
            :action="upload.url"
            :before-upload="handleFileUploadBefore"
            :on-change="handleEditChange"
            :limit="5"
            :on-success="handleContractFileSuccess"
            :file-list="fileList"
            :auto-upload="false"
            :disabled="count >= 5"
          >
            <template #trigger>
              <el-button class="mr10" :disabled="count >= 5" type="primary"
                >选取文件</el-button
              >
            </template>
            <el-button type="success" @click="submitFile()">上传到服务器</el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持格式： .xls, .xlsx, .docx, .doc, .mp3, .pdf, .zip, .jpg, .png
                ，单个文件不能超过20MB,数量不超过5个；
              </div>
            </template>
          </el-upload>
        </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" :loading="loading" @click="submit">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { getToken } from "@/utils/auth";
import { followUpOrder } from '@/api/service/workorder'
const { proxy } = getCurrentInstance();
const emit = defineEmits(["getData"])

const open = ref(false);
const data = reactive({
  form: {
    orderState: 0,
    workFollowContent: '',
    workAnnex: undefined,
  },
  rules: {
    orderState: [{ required: true, message: '请选择处理状态！', trigger: 'change'}],
    workFollowContent: [{ required: true, message: '请填写跟进内容！', trigger: 'blur'}]
  }
})
const { form , rules } = toRefs(data);
const loading = ref(false);
//文件上传
const files = ref([]);
const count = ref(0);
const fileList = ref([]); //已上传文件列表
const upload = reactive({
  // 设置上传的请求头部
  headers: { Authorization: "Bearer " + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});


//打开弹窗
function opendialog(id) {
  form.value.orderId = id
  open.value = true
}

//提交
function submit() {
  loading.value = true;
  proxy.$refs['formRef'].validate(valid => {
    if (valid) {
      console.log(form.value)
      let newFileList = [];
      files.value.forEach((item,index) => {
        let obj = {
          fileName:item.name,
          fileUrl:item.response.data.url
        };
        newFileList.push(obj)
      });
      form.value.workAnnex = newFileList;
      followUpOrder(form.value).then(res => {
        proxy.$modal.msgSuccess('操作成功！')
        emit('getData');
        cancel()
      }).finally(() => {
        loading.value = false
      })
    } else {
      loading.value = false;
    }
  })
}

//上传文件
function submitFile() {
  proxy.$refs["uploadRef"].submit();
}

/** 文件上传前的处理*/
const handleFileUploadBefore = (file, fileList) => {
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
  count.value = fileList.length;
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
    files.value = fileList;
    console.log(files.value);
  }
};


//重置
function reset() {
  proxy.resetForm('formRef');
  proxy.$refs["uploadRef"]?.clearFiles();
  form.value = {
    orderState: 0,
    workFollowContent: '',
    workAnnex:undefined
  }
  files.value = [];
  fileList.value = []
  count.value = 0
}

//取消
function cancel() {
  reset();
  open.value = false
}

defineExpose({
  opendialog,
})
</script>

<style lang="scss" scoped>
   
</style>