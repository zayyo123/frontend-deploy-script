<template>
  <el-dialog title="模板分案" v-model="open" append-to-body width="890px" :before-close="cancel">
    <el-form :model="form" :rules="rules" ref="formRef" label-width="124px">
      <div>
        <div style="width: 50%; display: inline-block">
          <el-form-item label="退案时间" prop="returnCaseDate">
            <el-date-picker v-model="form.returnCaseDate" value-format="YYYY-MM-DD" type="date" placeholder="请选择时间"
              style="width: 240px" />
          </el-form-item>
        </div>
        <div style="width: 50%; display: inline-block">
          <el-form-item label="回款目标" prop="targetBackMoney">
            <el-input style="width: 80%" class="topbut botbut" placeholder="请输入回款目标" type="number"
              v-model="form.targetBackMoney" /><span class="ml10">%</span>
          </el-form-item>
        </div>
      </div>
      <el-form-item label="是否携带记录" prop="bringDiary">
        <el-radio-group v-model="form.bringDiary" size="default" @change="bringDiaryChange">
          <el-radio :label="true">携带</el-radio>
          <el-radio :label="false">不携带</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="form.bringDiary" label="是否携带历史记录" prop="aiDringDiary">
        <el-radio-group v-model="form.aiDringDiary" size="default">
          <el-radio label="A">是，仅携带本机构历史记录</el-radio>
          <el-radio label="B">否，携带历史所有机构的历史记录</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="form.bringDiary" label="历史记录类别" prop="historicalCate">
        <el-checkbox-group v-model="form.historicalCate">
          <el-checkbox :label="1">催收记录</el-checkbox>
           <!-- <el-checkbox :label="2">调执记录</el-checkbox> --> 
          <el-checkbox :label="3">调诉执记录</el-checkbox>
        </el-checkbox-group>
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
      <div class="info-tip">
        <el-icon class="info-tip-icon" :size="16"><warning-filled /></el-icon>
        <div>
          <p>
            1、智能携带催记：是指该案件之前在某委案公司进行过催收产生的催记，再次分案时将之前在该公司的催收记录分配给该公司；
          </p>
          <p>
            2、填写的退案时间和回款目标将为模板内的全部案件批次的退案时间和回款目标，如需设置不一样的时间和目标请分批操作！
          </p>
        </div>
      </div>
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
import { getToken } from "@/utils/auth";
import { templateAllocation } from "@/api/assets/casemanage.js";
import { ElMessageBox } from "element-plus";
const { proxy } = getCurrentInstance();
const router = useRouter();
const emits = defineEmits(["querylist"]);
const open = ref(false);
const loading = ref(false);
const data = reactive({
  form: {
    returnCaseDate: undefined,
    bringDiary: false,
    aiDringDiary: 'A',
    templateFileUrl: undefined,
    targetBackMoney: undefined,
  },
  rules: {
    returnCaseDate: [
      { required: true, message: "请选择退案时间！", trigger: "change" },
    ],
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

const upload = reactive({
  // 设置上传的请求头部
  headers: { Authorization: "Bearer " + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});
const files = ref([]); //上传成功文件列表

const hintOpen = ref(false);
const LITIGATION_CONFIG_PATH = "/assetLitigationManagement/litigationConfig";

//打开弹窗
function opendialog() {
  open.value = true;
}

//是否携带催记
function bringDiaryChange(val) {
  val || (form.value.aiDringDiary = undefined);
}

//下载模板
function downTpl() {
  proxy.download(
    "caseManage/case/download/allocationTemplate",
    {},
    `tpl_模板分案.xlsx`
  );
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
      fileUrl: data.url,
    };
    files.value.push(obj);
  }
};

//取消
function cancel() {
  proxy.resetForm("formRef");
  form.value = {
    returnCaseDate: undefined,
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
        .catch(async (err) => {
          loading.value = false;
          const msg =
            err?.msg ||
            err?.message ||
            err?.response?.data?.msg ||
            "";
          if (!msg.includes("暂未关联诉讼配置")) return;
          const lawsuitConfigErrorMessage =
            "即将委案调诉通机构的案件，所属的资产批次，暂未关联诉讼配置，请先前往关联诉讼配置";
          try {
            await ElMessageBox.confirm(lawsuitConfigErrorMessage, "系统校验提示", {
              type: "warning",
              confirmButtonText: "立即前往",
              cancelButtonText: "知道了",
              closeOnClickModal: false,
              closeOnPressEscape: false,
              distinguishCancelAndClose: true,
            });
            open.value = false;
            hintOpen.value = false;
            router.push({ path: LITIGATION_CONFIG_PATH });
          } catch (_) {

          }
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
