<template>
  <div class="app-container">
    <div class="wcc-el-steps">
      <el-steps :active="stepActive" align-center>
        <el-step title="上传文件"></el-step>
        <el-step title="数据匹配"></el-step>
        <el-step title="任务执行"></el-step>
        <el-step title="导入完成"></el-step>
      </el-steps>
    </div>
    <div v-show="stepActive === 0" class="step-item pt20">
      <div v-if="!matching">
        <el-form class="width450" ref="formRef">
          <el-form-item label="文件导入">
            <el-upload
              ref="uploadRef"
              multiple
              accept=".xls, .xlsx"
              :headers="upload.headers"
              :limit="1"
              :action="upload.url"
              :before-upload="handleFileUploadBefore"
              :on-change="handleEditChange"
              :before-remove="handleRemove"
              :on-success="handleFileSuccess"
              :auto-upload="false"
              :disabled="fileList.length >= 1"
              :file-list="fileList"
              drag
            >
              <el-icon class="el-icon--upload"><upload-filled /></el-icon>
              <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
              <template #tip>
                <div class="el-upload__tip">
                  <span>只能上传xlsx文件，且不超过10Mb</span>
                </div>
                <el-button type="success" @click="submitFile">上传到服务器</el-button>
                <el-button type="primary" plain @click="downTpl">下载模板</el-button>
              </template>
            </el-upload>
          </el-form-item>
        </el-form>
        <div class="text-center mt30">
          <el-button @click="toBack">取消</el-button>
          <el-button type="primary" plain @click="handle(0)">批量删除</el-button>
          <el-button type="primary" plain @click="handle(1)">批量停案</el-button>
          <!-- <el-button type="primary" plain @click="handle(2)">批量退案</el-button> -->
          <!-- <el-button type="primary" plain @click="handle(3)">批量留案</el-button> -->
          <el-button type="primary" plain @click="handle(4)">批量回收</el-button>
        </div>
      </div>
      <div class="pro-hint-box" v-else>
        <el-progress
          :percentage="100"
          :duration="6"
          :indeterminate="true"
          :show-text="false"
          :stroke-width="12"
        />
        <div class="pro-hint text-center mb20">数据匹配中，等待时间较长......</div>
      </div>
    </div>

    <div v-show="stepActive === 1" class="step-item pt20">
      <div class="resluts mb8">
        <span class="tit">匹配成功数量条数：</span>
        <span class="text-navy">{{ proxy.formatAmountWithComma(resluts.success ||0)}}</span>
        <span class="tit ml10">匹配失败数量条数：</span>
        <span class="text-danger">{{proxy.formatAmountWithComma( resluts.fails||0) }}</span>
      </div>
      <el-table :data="failsTable">
        <el-table-column label="转让方" prop="entrustingPartyName" align="center" />
        <el-table-column label="姓名" prop="clientName" align="center" />
        <el-table-column label="证件号码" prop="clientIdcard" align="center" />
        <el-table-column label="失败原因" prop="reason" align="center" />
      </el-table>
      <div class="text-center mt20">
        <el-button type="primary" plain @click="preStep">返回，重新上传</el-button>
        <el-button type="primary" @click="nextStep" :loading="loading"
          >跳过失败数据，下一步</el-button
        >
      </div>
    </div>

    <div v-show="stepActive === 2" class="step-item pt20">
      <div class="pro-hint-box">
        <el-progress
          :percentage="100"
          :duration="6"
          :indeterminate="true"
          :show-text="false"
          :stroke-width="12"
        />
        <div class="pro-hint text-center mb20">数据匹配中，等待时间较长......</div>
      </div>
    </div>

    <div v-show="stepActive === 3" class="step-item pt20">
      <div class="text-center reset-pwd">
        <div class="step-icon">
          <el-icon class="check-icon" color="#FFFFFF">
            <check />
          </el-icon>
        </div>
        <h2>操作成功</h2>
        <p>{{ resultTxt }}</p>
      </div>
      <div class="text-center mt30">
        <el-button @click="toBack">返回</el-button>
      </div>
    </div>

    <!-- 批量留案弹窗 -->
    <el-dialog
      title="提示"
      v-model="openforStayCase"
      width="420"
      append-to-body
      :before-close="cancelStayCase"
    >
      <div class="hint-warp">
        <el-icon class="hint-icon"><WarningFilled /></el-icon>
        <span>此操作会将所导入的案件，案件状态变成留案，是否确认？</span>
      </div>
      <el-form
        :model="stayCaseform"
        :rules="stayCaserules"
        ref="stayCaseformRef"
        label-width="106px"
      >
        <el-form-item label="选择留案时间" prop="stayCaseDate">
          <el-date-picker
            v-model="stayCaseform.stayCaseDate"
            value-format="YYYY-MM-DD"
            type="date"
            placeholder="请选择时间"
            style="width: 200px"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelStayCase">取 消</el-button>
          <el-button type="primary" :loading="dialogLoading" @click="submitStayCase"
            >确 定</el-button
          >
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="BatchHandle">
import { getToken } from "@/utils/auth";
import { dataMatching, batchOperation } from "@/api/assets/casemanage/batchHandle.js";

const { proxy } = getCurrentInstance();

const stepActive = ref(0);
const loading = ref(false);
const upload = reactive({
  // 设置上传的请求头部
  headers: { Authorization: "Bearer " + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/file/upload",
});
const fileList = ref([]);
const files = ref([]); //上传成功文件列表
const matching = ref(false); //是否匹配中
const resluts = ref({
  success: 0,
  fails: 0,
});
const failsTable = ref([]);
const reqObj = ref({});
const type_arr = ["删除案件", "停案", "退案", "留案", "回收案件"];
const resultTxt = ref("");

const dialogLoading = ref(false); //选择留案时间loading
const openforStayCase = ref(false);
const formData = reactive({
  stayCaseform: {},
  stayCaserules: {
    stayCaseDate: [{ required: true, message: "请选择留案时间！", trigger: "blur" }],
  },
});
const { stayCaseform, stayCaserules } = toRefs(formData);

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
function handleEditChange(file, list) {
  if (list.length > 1) {
    proxy.$modal.msgWarning("只能上传单个文件哦～");
    list.pop();
    return false;
  }
  if (file.size > 10 * 1024 * 1024) {
    proxy.$modal.msgWarning("上传的单个文件不能超过10M!");
    list.pop();
    return false;
  }
}

/* 文件移除 */
function handleRemove(file, list) {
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
const handleFileSuccess = (response, file, list) => {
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
      originalFilename: data.originalFilename,
    };
    files.value = [obj];
  }
};

//下载模板
function downTpl() {
  proxy.download(
    "caseManage/case/download/batchOperationTemplate",
    {},
    `tpl_批量操作.xlsx`
  );
}

//重置
function resetStayCase() {
  proxy.resetForm("stayCaseformRef");
  stayCaseform.value = {
    stayCaseDate: undefined,
  };
}

//打开留案弹窗提示
function openStayCase() {
  resetStayCase();
  openforStayCase.value = true;
}

//取消
function cancelStayCase() {
  resetStayCase();
  openforStayCase.value = false;
}

//提交留案
function submitStayCase() {
  proxy.$refs["stayCaseformRef"].validate((valid) => {
    if (valid) {
      let req = {
        fileUrl: files.value[0].fileUrl,
        originalFilename: files.value[0].originalFilename,
        operation: 3,
        stayCaseDate: stayCaseform.value.stayCaseDate,
      };
      openforStayCase.value = false;
      reqObj.value = req;
      matching.value = true;
      dataMatching(reqObj.value)
        .then((res) => {
          matching.value = false;
          resluts.value.success = res.data.success.length;
          resluts.value.fails = res.data.fails.length;
          failsTable.value = res.data.fails;
          stepActive.value = 1;
        })
        .catch(() => {
          matching.value = false;
        });
    }
  });
}

//批量操作
function handle(type) {
  if (!files.value.length) {
    proxy.$modal.msgWarning("请上传文件后再操作吧～");
    return false;
  }
  const text = [
    "此操作将会修改案件状态，是否确认？",
    "此操作会将所导入的案件退回到资产端，案件状态变成停催，且无法进行催记作业，是否确认？",
    "此操作会将导入的案件退回到资产端，分配状态变成资产未分配、案件状态变成退案，是否确认？",
    "此操作会将所导入的案件，案件状态变成留案，是否确认？",
    "此操作将会修改案件状态，是否确认？",
  ];
  if (type == 3) {
    //留案
    openStayCase();
    return;
  }
  proxy.$modal
    .confirm(text[type])
    .then(function () {
      let req = {
        fileUrl: files.value[0].fileUrl,
        operation: type,
        originalFilename: files.value[0].originalFilename,
      };
      reqObj.value = req;
      matching.value = true;
      return dataMatching(req);
    })
    .then((res) => {
      matching.value = false;
      resluts.value.success = res.data.success.length;
      resluts.value.fails = res.data.fails.length;
      failsTable.value = res.data.fails;
      stepActive.value = 1;
    })
    .catch(() => {
      matching.value = false;
    });
}

//上一步
function preStep() {
  stepActive.value--;
}

//下一步
function nextStep() {
  loading.value = true;
  stepActive.value = 2;
  batchOperation(reqObj.value)
    .then((res) => {
      loading.value = false;
      resultTxt.value = `成功${type_arr[reqObj.value.operation]}${res.data}条`;
      stepActive.value = 3;
    })
    .catch(() => {
      loading.value = false;
      stepActive.value = 2;
    });
}

//取消
const toBack = () => {
  const obj = { path: "/assets/caseManage" };
  proxy.$tab.closeOpenPage(obj);
};
</script>

<style lang="scss" scoped>
.step-item {
  width: 70%;
  margin: 0 auto;
}
.width450 {
  width: 450px;
  margin: 0 auto;
}
.pro-hint-box {
  margin-top: 60px;
}
.pro-hint {
  font-size: 14px;
  color: #888888;
  margin-top: 50px;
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
    margin: 0 auto 8px auto;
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

.hint-warp {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 10px;
  .hint-icon {
    color: #e6a23c;
    font-size: 24px !important;
    margin-right: 12px;
  }
}
</style>
