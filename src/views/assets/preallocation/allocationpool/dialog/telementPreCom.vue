<template>
    <el-dialog :title="title" v-model="open" append-to-body width="800px" :before-close="cancel">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="124px">
        <el-form-item label="模板下载">
          <el-button type="primary" link @click="downTpl">模板下载</el-button>
        </el-form-item>
        <el-form-item label="文件上传">
          <el-upload ref="uploadRef" :limit="1" accept=".xls, .xlsx" :headers="upload.headers" :action="upload.url"
            :file-list="files" :before-upload="handleFileUploadBefore" :on-change="handleEditChange"
            :before-remove="handleRemove" :on-success="handleFileSuccess" :auto-upload="false">
            <template #trigger>
              <el-button class="mr10" type="primary">选取文件</el-button>
            </template>
            <el-button class="ml-12" type="success" @click="submitFile">上传到服务器</el-button>
          </el-upload>
        </el-form-item>
      </el-form>
      <!-- <div class="hint text-danger mt10 ml20">{{ hint }}</div> -->
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="loading" @click="submit">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </template>
  
  <script setup>
  import { formatDate1 } from "@/utils/getTime";
  import { getToken } from "@/utils/auth";
  import { downloadTemplate } from "@/api/assets/preallocation/allocationpool.js";
  const { proxy } = getCurrentInstance();
  const emits = defineEmits(["querylist"]);
  const title = ref('');
  const open = ref(false);
  const loading = ref(false);
  const data = reactive({
    form: {
      files: undefined,
      originalFilename: undefined,
    },
    rules: {
      files: [{ required: true, message: "请上传文件！", trigger: "change" }],
    }
  });
  const { form, rules } = toRefs(data);
  const submitFun = ref(null);
  
  const upload = reactive({
    // 设置上传的请求头部
    headers: { Authorization: "Bearer " + getToken() },
    // 上传的地址
    url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
  });
  const files = ref([]); //上传成功文件列表
  
  //打开弹窗
  function opendialog(text,submitfun) {
    open.value = true;
    title.value = text;
    submitFun.value = submitfun;
  }


//下载模板
function downTpl() {
  downloadTemplate().then(res => {
    const blob = res instanceof Blob ? res : new Blob([res]);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.value}模板.xlsx`;
    a.click();
    window.URL.revokeObjectURL(url);
  });
}
  
  //上传文件
  function submitFile() {
    proxy.$refs["uploadRef"].submit();
  }
  
  /** 文件上传前的处理*/
  const handleFileUploadBefore = (file) => {
    let size = file.size;
    if (size > 100 * 1024 * 1024) {
      proxy.$modal.msgWarning("上传的单个文件不能超过100M!");
      return false;
    }
  };
  
  //文件列表变化
  function handleEditChange(file, fileList) {
    if (file.size > 100 * 1024 * 1024) {
      proxy.$modal.msgWarning("上传的单个文件不能超过100M!");
      fileList.pop();
      return false;
    }
  }
  
  /* 文件移除 */
  function handleRemove(file, fileList) {
    let name = "";
    if (file.response && file.response.code === 200) {
      name = file.response.data.name;
      for (let i = 0; i < files.value.length; i++) {
        if (files.value[i].modifyName == name) {
          files.value.splice(i, 1);
          break;
        }
      }
    }
  }
  
  /* 文件上传成功处理 */
  const handleFileSuccess = (response, file, fileList) => {
    const { code, data } = response;
    if (code !== 200) {
      proxy.$modal.msgWarning(`文件《${file.name}》上传失败！`);
      file.status = "error";
      return false;
    } else {
      proxy.$modal.msgSuccess("文件上传成功！");
      var obj = {
        firstName: file.name,
        modifyName: data.name,
        originalFilename: data.originalFilename,
        fileUrl: data.url,
      };
      files.value.push(obj);
    }
  };
  
  //取消
  function cancel() {
    proxy.resetForm("formRef");
    form.value = {
      files: undefined,
    };
    files.value = [];
    open.value = false;
    emits("querylist");
  }
  
  //提交操作数据
  function submit() {
    if (files.value.length === 0) {
      proxy.$modal.msgWarning("请上传文件后再操作吧～");
      return false;
    }
    form.value.files = files.value[0].fileUrl;
    form.value.originalFilename = files.value[0].originalFilename;
    proxy.$refs["formRef"].validate((valid) => {
      if (valid) {
        if (!submitFun.value || typeof submitFun.value !== 'function') {
          console.error('---调试---: submitFun 不是函数', submitFun.value);
          return;
        }
        loading.value = true;
        let params = {
          fileUrl: form.value.files,
          originalFilename: form.value.originalFilename,
        }
        const promise = submitFun.value(params);
        if (!promise || typeof promise.then !== 'function') {
          console.error('---调试---: submitFun 返回的不是 Promise', promise);
          loading.value = false;
          return;
        }
        promise
          .then((res) => {
            loading.value = false;
            proxy.$modal.msgSuccess(res.msg);
            cancel();
          })
          .catch((err) => {
            console.error('---调试---: catch 执行', err);
            loading.value = false;
          });
      }
    });
  }
  
  //返回
  // function toBack() {
  //   emits("querylist");
  // }
  
  defineExpose({
    opendialog,
  });
  </script>
  
  <style lang="scss" scoped>
  .ml-12 {
    margin-left: 12px !important;
  }
  </style>
  