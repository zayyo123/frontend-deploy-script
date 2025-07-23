<template>
  <el-dialog title="模版停催" v-model="open" append-to-body width="600px" :before-close="cancel">
    <el-form :model="form" :rules="rules" ref="formRef" label-width="124px">
      <el-form-item label="停催类型">
        <el-select v-model="form.stopUrgingType" placeholder="请选择" style="width: 280px" clearable :reserve-keyword="false">
          <el-option
            v-for="item in stopUrgingTypeOption"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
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
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" :loading="loading" @click="submit">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>

  <el-dialog v-model="hintOpen" append-to-body width="890px" :before-close="toBack">
    <div class="text-center reset-pwd">
      <div class="step-icon">
        <el-icon class="check-icon" color="#FFFFFF">
          <check />
        </el-icon>
      </div>
      <h2>
        分案申请已经提交成功，等待分案审核，审核通过后系统将自动执行分案操作！
      </h2>
    </div>
    <div class="text-center mt30">
      <el-button @click="toBack">返回</el-button>
    </div>
  </el-dialog>
</template>

<script setup>
import { formatDate1 } from "@/utils/getTime";
import { getToken } from "@/utils/auth";
import { templateAllocation } from "@/api/assets/casemanage.js";
const { proxy } = getCurrentInstance();
const emits = defineEmits(["querylist"]);
const open = ref(false);
const loading = ref(false);
const data = reactive({
  form: {
    stopUrgingType:undefined,
    bringDiary: false,
    aiDringDiary: 'A',
    templateFileUrl: undefined,
    targetBackMoney: undefined,
  },
  rules: {
    targetBackMoney: [
      { required: true, message: "请输入回款目标！", trigger: "blur" },
      {
        pattern: /(^[0-9]+?(\.[0-9]{1,3})?$)|(^0+([0-9]+)?(\.[0-9]{1,3})?$)/,
        message: "请输⼊正整数，小数点保留三位",
      },
    ],
  },
});

const { form, rules } = toRefs(data);

const stopUrgingTypeOption = ref([
  {
    code:'剩余本金<100',
    info:'剩余本金<100',
  },
  {
    code:'特殊预留',
    info:'特殊预留',
  },
  {
    code:'债务人已死亡',
    info:'债务人已死亡',
  },
  {
    code:'债转前已结清',
    info:'债转前已结清',
  },
  {
    code:'客户年龄<20岁',
    info:'客户年龄<20岁',
  },
  {
    code:'客户投诉',
    info:'客户投诉',
  },
  {
    code:'指导金额<100',
    info:'指导金额<100',
  },
  {
    code:'债权回购',
    info:'债权回购',
  },
  {
    code:'诉讼短信已发送',
    info:'诉讼短信已发送',
  }
]);

const upload = reactive({
  // 设置上传的请求头部
  headers: { Authorization: "Bearer " + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});
const files = ref([]); //上传成功文件列表

const hintOpen = ref(false);

//打开弹窗
function opendialog() {
  open.value = true;
}

//是否携带催记
function bringDiaryChange(val) {
  val || (form.value.aiDringDiary = undefined);
}

const currentDate = formatDate1(new Date(), 'yyyyMMdd');
// const fileName = `停催${currentDate}.xlsx`;
//下载模板
function downTpl() {
  proxy.download(
    "caseManage/case/manage/stopUrgingTemplate",
    {},
    `停催${currentDate}.xlsx`
  );
}

//上传文件
function submitFile() {
  proxy.$refs["uploadRef"].submit();
}

/** 文件上传前的处理*/
const handleFileUploadBefore = (file) => {
  let size = file.size;
  if (size > 10 * 1024 * 1024) {
    proxy.$modal.msgWarning("上传的单个文件不能超过10M!");
    return false;
  }
};

//文件列表变化
function handleEditChange(file, fileList) {
  if (file.size > 10 * 1024 * 1024) {
    proxy.$modal.msgWarning("上传的单个文件不能超过10M!");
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
      fileUrl: data.url,
    };
    files.value.push(obj);
  }
};

//取消
function cancel() {
  proxy.resetForm("formRef");
  form.value = {
    stopUrgingType:undefined,
    bringDiary: false,
    aiDringDiary: true,
    templateFileUrl: undefined,
  };
  files.value = [];
  open.value = false;
}

//提交操作数据
function submit() {
  if (files.value.length === 0) {
    proxy.$modal.msgWarning("请上传文件后再操作吧～");
    return false;
  }
  form.value.templateFileUrl = files.value[0].fileUrl;
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      loading.value = true;
      let reqFrom = JSON.parse(JSON.stringify(form.value));
      if (reqFrom.bringDiary) {
        reqFrom.historyPower = reqFrom.historicalCate?.map(i => `${reqFrom.aiDringDiary}${i}`).join('')
      }else{
        reqFrom.historyPower = reqFrom.aiDringDiary
      }
      reqFrom = JSON.parse(JSON.stringify(reqFrom))
      reqFrom.aiDringDiary = true
      reqFrom.bringDiary = false
      templateAllocation(reqFrom)
        .then((res) => {
          loading.value = false;
          cancel();
          hintOpen.value = true;
        })
        .catch(() => {
          loading.value = false;
        });
    }
  });
}

//返回
function toBack() {
  hintOpen.value = false;
  emits("querylist");
}

defineExpose({
  opendialog,
});
</script>

<style lang="scss" scoped>
.ml-12 {
  margin-left: 12px !important;
}

.reset-pwd {
  text-align: center;
  margin: 32px auto 25px;

  .step-icon {
    width: 48px;
    height: 48px;
    display: flex;
    justify-content: space-around;
    align-items: center;
    margin: 0 auto;
    background-color: #3cc556;
    border-radius: 50%;

    .check-icon {
      font-size: 34px;
    }
  }

  h2 {
    font-weight: 500;
    line-height: 17px;
    color: #3f3f3f;
    font-size: 18px;
    margin-bottom: 25px;
  }

  p {
    font-size: 12px;
    font-weight: 400;
    line-height: 10px;
    color: #888888;
  }
}
</style>
<style>
.topbut input::-webkit-outer-spin-button,
.topbut input::-webkit-inner-spin-button {
  -webkit-appearance: none;
}

.topbut input[type="number"] {
  -moz-appearance: textfield;
}

.botbut inpit {
  border: none;
}
</style>
