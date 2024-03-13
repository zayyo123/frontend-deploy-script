<template>
  <el-dialog
    :title="exType == 0 ? '添加模板' : '编辑模板'"
    v-model="open"
    width="800px"
    :before-close="cancel"
    append-to-body
  >
    <el-form :model="form" class="mt10" label-width="180px" :rules="rules" ref="formRef">
      <el-form-item class="mar0" label="模板类型" prop="smsType">
        <el-select
          v-model="form.smsType"
          placeholder="请选择模板类型"
          :disabled="exType == 0 ? false : true"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 360px"
        >
          <el-option label="轻催模板" :value="0"/>
          <el-option label="重催模板" :value="1"/>
          <el-option label="通知模板" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="签名名称" prop="autographName">
        <el-select
          v-model="form.autographId"
          placeholder="请选择签名名称"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 360px"
          @focus="getSignature"
          @change="changeSignature"
        >
          <el-option
            v-for="item in signatureList"
            :key="item.id"
            :label="item.autographName"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="短信通道" prop="smsChannel">
        <el-select
          v-model="form.smsChannel"
          placeholder="请选择短信通道"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 360px"
          @focus="getAutograph"
        >
          <el-option
            v-for="item in autographList"
            :key="item.info"
            :label="item.code"
            :value="item.info"
          />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="每天允许最多发送次数" prop="allowMaxNum">
        <el-tooltip effect="light" placement="bottom-start">
          <div>
            <svg-icon class="hint-item text-warning" icon-class="question" />
          </div>
          <template #content>
            <div class="info-tip">
              <el-icon class="info-tip-icon" :size="16">
                <warning-filled />
              </el-icon>
              <div style="width:400px">
                <p>
                  指的是当前模板一个手机号码每天提交发送的最多次数，不是以发送状态为标准，而是以提交发送为标准
                </p>
              </div>
            </div>
          </template>
        </el-tooltip>
        <el-input v-model="form.allowMaxNum" style="width: 360px;margin-left:10px" show-word-limit  placeholder="请输入" /><span class="ml20">次</span>
      </el-form-item>
      <el-form-item class="mar0" label="模板内容" prop="templateContent">
        <el-col :span="16">
          <el-input
            v-model="form.templateContent"
            type="textarea"
            id="templateContent"
            :rows="8"
            maxlength="1000"
            show-word-limit
            :value="form.templateContent"
            placeholder="请输入模板内容"
          />
        </el-col>
        <el-col :span="8" style="height: 100%">
          <div class="template-box">
            <div
              class="template-item"
              title=""
              v-for="(item, index) in templateList"
              :key="index"
              @click="writeContent(item.code)"
            >
              {{ item.code }}
            </div>
          </div>
        </el-col>
      </el-form-item>
       <el-form-item label="状态" prop="status">
        <el-switch class="myswitch" v-model="form.status" :active-value="0" :inactive-value="1" active-text="启用"
          inactive-text="禁用"></el-switch>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" :loading="loading" @click="submit">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import {
  getNoteTab,
  getSelectAutograph,
  getSelectChannel,
  addTemplate,
  updateTemplate,
} from "@/api/note/template";
//全局配置
const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList"]);
//枚举数组
const templateList = ref([]);
const signatureList = ref([]);
const autographList = ref([]);
//表单属性
const open = ref(false);
const loading = ref(false);
const exType = ref(0);
const reqId = ref(undefined);
//表单参数
const data = reactive({
  form: {
    autographId: undefined,
    autographName: undefined,
    templateContent: undefined,
    smsChannel: undefined,
    smsType:undefined,
    allowMaxNum:undefined,
    status:0,
  },
  rules: {
    smsType: [{ required: true, message:  proxy.pleaseSelect('模板类型'), trigger: "change" }],
    autographName: [{ required: true, message:  proxy.pleaseSelect('签名名称'), trigger: "change" }],
    smsChannel: [{ required: true, message:  proxy.pleaseSelect('短信通道'), trigger: "blur" }],
    templateContent: [{ required: true, message: proxy.pleaseInput('模板内容'), trigger: "blur" }],
    allowMaxNum: [
      { required: true, message:  proxy.pleaseInput('每天允许最多发送次数'), trigger: "blur" },
      { pattern: /^([1-9][0-9]*)$/, message:  proxy.pleaseInput('正整数'), trigger: "blur" }
    ],
    status: [{ required: true, message:  proxy.pleaseSelect('状态'), trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);
const typeInfo = ref([addTemplate, updateTemplate]);

async function opendialog(type, row) {
  getTemplate();
  getAutograph();
  await getSignature(type);
  open.value = true;
  exType.value = type;
  reqId.value = type == 1 ? row.id : undefined;
  form.value.templateContent = type == 1 ? row.templateContent : undefined;
  form.value.smsChannel = type == 1 ? row.smsChannel : undefined;
  if (type == 1) {
    form.value.autographId = row.autographId;
    form.value.autographName = row.autographName;
    form.value.smsType = row.smsType;
    form.value.allowMaxNum = row.allowMaxNum;
    form.value.status = row.status;
  }
}

//重置表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    autographId: undefined,
    autographName: undefined,
    templateContent: undefined,
    smsChannel: undefined,
    smsType:undefined,
    status:0,
  };
}

//改变签名名称
function changeSignature() {
  autographList.value.forEach((item, index) => {
    if (item.id == form.value.autographId) {
      form.value.autographName = item.autographName;
    }
  });
}

function writeContent(text) {
  let element = document.getElementById("templateContent"); // 获取到指定标签
  let startPos = element.selectionStart; // 获取光标开始的位置
  let endPos = element.selectionEnd; // 获取光标结束的位置
  if (startPos === undefined || endPos === undefined) {
    form.value.templateContent = form.value.templateContent
      ? `${form.value.templateContent}${text}`
      : text;
    // 如果没有光标位置 加在后面
  } else {
    let oldTxt = element.value; // 获取输入框的文本内容
    let result =
      oldTxt.substring(0, startPos) + text + oldTxt.substring(endPos); // 将文本插入
      document.getElementById("templateContent").value = result;
    // form.value.templateContent = result; // 将拼接好的文本设置为输入框的值
    element.focus();
    element.selectionStart  = startPos + text.length  // 设置光标开始的位置
    element.selectionEnd = startPos + text.length // 设置光标结束的位置
    form.value.templateContent = result
  }
}

//取消
function cancel() {
  reset();
  open.value = false;
}

//获取模板枚举
function getTemplate() {
  getNoteTab().then((res) => {
    templateList.value = res.data;
  });
}

//获取通道
function getAutograph() {
  getSelectChannel().then((res) => {
    autographList.value = res.data;
  });
}

//获取签名
async function getSignature(type) {
  getSelectAutograph().then((res) => {
    signatureList.value = res.rows;
    if (res.rows.length > 0 && type != 1 && !form.value.autographId && !form.value.autographName) {
      form.value.autographId = res.rows[0].id;
      form.value.autographName = res.rows[0].autographName;
    }
  });
}

//提交
function submit() {
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      loading.value = true;
      let req = JSON.parse(JSON.stringify(form.value));
      if (exType.value == 1) {
        req.id = reqId.value;
      }
      typeInfo.value[exType.value](req)
        .then((res) => {
          loading.value = false;
          proxy.$modal.msgSuccess("操作成功");
          cancel();
          emit("getList");
        })
        .catch(() => {
          loading.value = false;
        });
    } else {
      loading.value = false;
    }
  });
}

defineExpose({
  opendialog,
});
</script>
<style lang="scss" scoped>
.template-box {
  height: 178px;
  margin-left: 5px;
  background-color: #ececec;
  width: 140px;
  overflow-y: auto;
  padding: 5px;
  .template-item {
    width: 100%;
    height: 35px;
    margin-bottom: 10px;
    background-color: var(--theme);
    color: #fff;
    text-align: center;
    border-radius: 4px;
    font-size: 14px;
    line-height: 35px;
    cursor: pointer;
  }
}
:deep(.myswitch.el-switch .el-switch__core){
    width: 60px !important;
}
:deep(.el-switch .el-switch__label){
  width: 60px !important;
}
</style>
