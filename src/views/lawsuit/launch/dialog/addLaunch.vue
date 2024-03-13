<template>
  <el-dialog
    title="添加诉讼进度"
    v-model="open"
    width="700px"
    :before-close="cancel"
    append-to-body
  >
    <el-form :model="form" class="mt10" label-width="120px" :rules="rules" ref="formRef">
      <el-form-item class="mar0" label="状态" prop="state">
        <el-select
          v-model="form.state"
          placeholder="请选择状态"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 240px"
        >
          <el-option
            v-for="item in launchList"
            :key="item.info"
            :label="item.label"
            :value="item.info"
          />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="说明" prop="explain">
        <el-input
          v-model="form.explain"
          type="textarea"
          :rows="4"
          placeholder="请选择说明"
        />
      </el-form-item>
      <el-form-item class="mar0" label="附件" prop="upload">
         <el-upload
              ref="uploadRef"
              accept=".zip, .doc, .docx, .pdf, .jpg, .png"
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
                <el-button class="mr10" :disabled="count >= 5" type="primary">选取文件</el-button>
              </template>
              <el-button type="success" @click="submitFile()">上传到服务器</el-button>
              <template #tip>
                <div class="el-upload__tip">
                  支持格式： .zip .doc .docx .pdf .jpg .png
                  ，单个文件不能超过20MB,数量不超过5个；
                </div>
              </template>
            </el-upload>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" :loading="loading" @click="submit">添加进度</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { insertSelective } from "@/api/lawsuit/launch";
import { getToken } from "@/utils/auth";

const files = ref([]);
const count = ref(0)
const fileList = ref([]); //已上传文件列表
const upload = reactive({
  // 设置上传的请求头部
  headers: { Authorization: "Bearer " + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});
//全局属性
const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList","resetCaseIds"]);
const router = useRouter();
const caseIds = ref([]);
const open = ref(false);
const loading = ref(false);
//状态
const launchList = ref([
  { info: 0, label: "诉讼中" },
  { info: 1, label: "已判决" },
  { info: 2, label: "执行中" },
  { info: 3, label: "终本" },
]);
//表单属性
const data = reactive({
  form: {
    state: undefined,
    explain: undefined,
  },
  rules: {
    state: [{ required: true, message: proxy.pleaseSelect('诉讼状态'), trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);

//开启弹窗
function opendialog(id) {
  open.value = true;
  caseIds.value = id;
}

//上传文件
function submitFile() {
  proxy.$refs["uploadRef"].submit();
}

/** 文件上传前的处理*/
const handleFileUploadBefore = (file,fileList) => {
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
    console.log(files.value.length)
  }
};

//取消
function cancel() {
  reset();
  open.value = false;
}

//提交
function submit() {
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      let pathList = [];
      files.value.forEach((item, index) => {
        if (item?.response.data.url) {
          pathList.push(item?.response.data.url);
        }
      });
      loading.value = true;
      let req = [];
      caseIds.value.forEach((item,index) =>{
        let obj = {
          caseId: item,
          state: form.value.state,
          explain: form.value.explain,
          fullFilePath: pathList,
        }
        req.push(obj)
      })
      insertSelective(req)
        .then((res) => {
          loading.value = false;
          proxy.$modal.msgSuccess("操作成功");
          cancel();
          emit("getList");
          emit('resetCaseIds')
        })
        .catch(() => {
          loading.value = false;
        });
    } else {
      loading.value = false;
    }
  });
}

//重置
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    state: undefined,
    explain: undefined,
  };
  count.value = 0;
   proxy.$refs["uploadRef"]?.clearFiles();
}

defineExpose({
  opendialog,
});
</script>
<style lang="scss" scoped>
:deep(.el-upload-list__item-file-name){
  width: 400px;
  text-align: left;
}
</style>
