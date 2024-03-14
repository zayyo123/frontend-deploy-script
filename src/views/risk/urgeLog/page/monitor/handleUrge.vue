<template>
  <el-dialog title="编辑" v-model="open" append-to-body>
    <el-form
      v-loading="logLoading"
      :model="form"
      :rules="rules"
      ref="formRef"
      label-width="144px"
    >
      <el-form-item label="联系人" prop="contactId">
        <el-select
          v-model="form.contactId"
          placeholder="请选择联系人"
          style="width: 240px"
        >
          <el-option
            v-for="item in contactOptions"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="联系渠道" prop="contactMedium">
        <el-radio-group v-model="form.contactMedium">
          <el-radio v-for="item in contactChannel" :key="item.info" :label="item.info">{{
            item.info
          }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="跟进状态" prop="followUpState">
        <el-radio-group v-model="form.followUpState" @change="followChange">
          <el-radio v-for="item in followOptions" :key="item.code" :label="item.info">{{
            item.info
          }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="催收状态" prop="urgeState">
        <el-radio-group class="pt5" v-model="form.urgeState" size="small">
          <el-radio
            class="mb8"
            v-for="item in urgeOptions"
            :key="item.code"
            :label="item.code"
            border
            >{{ item.code }}</el-radio
          >
        </el-radio-group>
      </el-form-item>
      <!-- 承诺还款显示 -->
      <div class="flex" v-if="form.urgeState == '承诺还款'">
        <div class="flex-item">
          <el-form-item
            label="承诺还款时间"
            prop="promiseRepaymentTime"
            label-width="124px"
          >
            <el-date-picker
              v-model="form.promiseRepaymentTime"
              value-format="YYYY-MM-DD"
              type="date"
              placeholder="请选择还款时间"
              style="width: 240px"
            />
          </el-form-item>
        </div>
        <div class="flex-item">
          <el-form-item
            label="承诺还款金额"
            prop="promiseRepaymentMoney"
            label-width="124px"
          >
            <el-input
              v-model="form.promiseRepaymentMoney"
              v-inputMoney
              placeholder="请输入还款金额"
              style="width: 240px"
            />
          </el-form-item>
        </div>
      </div>
      <!-- 承诺分期还款 -->
      <div class="flex" v-if="form.urgeState == '承诺分期还款'">
        <div class="flex-item">
          <el-form-item label="承诺分期还款" prop="promiseByStages" label-width="124px">
            <el-input-number
              v-model="form.promiseByStages"
              :min="1"
              :max="24"
              style="width: 150px"
            />
            &nbsp;期
          </el-form-item>
        </div>
        <div class="flex-item">
          <el-form-item
            label="承诺每期还款日"
            prop="promiseRepaymentDay"
            label-width="124px"
          >
            <el-input-number
              v-model="form.promiseRepaymentDay"
              :min="1"
              :max="31"
              style="width: 150px"
            />
            &nbsp;日
          </el-form-item>
        </div>
        <div class="flex-item">
          <el-form-item
            label="承诺每期还款金额"
            prop="promiseEveryMoney"
            label-width="124px"
          >
            <el-input
              v-model="form.promiseEveryMoney"
              v-inputMoney
              placeholder="请输入每期还款金额"
              style="width: 240px"
            />
            &nbsp;元
          </el-form-item>
        </div>
      </div>
      <el-form-item
        v-if="form.urgeState == '另约时间'"
        label="另约时间"
        prop="anotherTime"
      >
        <el-date-picker
          v-model="form.anotherTime"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择还款时间"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item>
        <el-tag
          class="mr10"
          v-for="(tag, index) in dynamicTags.labels"
          :key="tag"
          closable
          :disable-transitions="false"
          @close="handleClose(tag, index)"
          @click="addRemraks(tag)"
        >
          {{ tag }}
        </el-tag>
        <el-input
          v-if="inputVisible"
          ref="InputRef"
          v-model="inputValue"
          @keyup.enter="handleInputConfirm"
          @blur="handleInputConfirm"
          placeholder="请输入标签内容"
          style="width: 136px"
        />
        <el-button v-else icon="Plus" type="success" plain @click="showInput">
          添加标签内容
        </el-button>
      </el-form-item>
      <el-form-item label="" prop="content">
        <div>沟通内容（可使用标签便捷服务）：</div>
        <el-input
          v-model="form.content"
          type="textarea"
          :rows="5"
          show-word-limit
          maxlength="300"
          placeholder="请输入"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" :loading="loading" @click="submit">保存催记</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { getFollowUpState } from "@/api/assets/casemanage.js";
import {
  getUrgeMonitor,
  getContacts,
  getContactChannel,
  getUrgeStateByFollowUp,
  getLabel,
  editLabel,
  editUrgeMonitor,
} from "@/api/risk/urgelog/monitor";
const { proxy } = getCurrentInstance();

const data = reactive({
  form: {
    contactId: undefined,
    contactMedium: undefined,
    followUpState: "重点跟进",
    urgeState: undefined,
    promiseRepaymentTime: undefined,
    promiseRepaymentMoney: undefined,
    promiseByStages: undefined,
    promiseEveryMoney: undefined,
    promiseRepaymentDay: undefined,
    content: "",
  },
  rules: {
    contactId: [{ required: true, message:proxy.pleaseSelect('联系人') , trigger: "change" }],
    contactMedium: [{ required: true, message:proxy.pleaseSelect('联系渠道') , trigger: "change" }],
    followUpState: [{ required: true, message:proxy.pleaseSelect('跟进状态') , trigger: "change" }],
    urgeState: [{ required: true, message:proxy.pleaseSelect('催收状态') , trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);

const logLoading = ref(false);
const open = ref(false);
const loading = ref(false);
const contactOptions = ref([]); //联系人
const contactChannel = ref([]); //联系渠道
const followOptions = ref([]); //跟进状态
const urgeOptions = ref([]); //催收状态下拉

const dynamicTags = ref([]); //标签
const inputValue = ref("");
const inputVisible = ref(false);

const emit = defineEmits(["getList"]);

//打开弹窗
function opendialog(row) {
  open.value = true;
  logLoading.value = true;
  Promise.all([
    getUrgeMonitor(row.id),
    getContacts(row.caseId),
    getContactChannel(),
    getFollowUpState(),
  ])
    .then((res) => {
      contactOptions.value = res[1].data;
      contactChannel.value = res[2].data;
      followOptions.value = res[3].data;
      form.value = res[0].data;
      form.value.contactId = String(form.value.contactId);
      getUrgeStateByFollowUp({ followUpState: form.value.followUpState })
        .then((res) => {
          urgeOptions.value = res.data;
          getUrgeLabel();
        })
        .finally(() => {
          logLoading.value = false;
        })
        .catch(() => {
          open.value = false;
        });
        if(contactOptions.value.length == 0){
          form.value.contactId == undefined
        }else{
          let contactIdFlag = false;
          contactOptions.value.forEach((item,index) => {
            if(item.code == form.value.contactId){
              contactIdFlag = true;
            }
          });
          if(!contactIdFlag){
            contactOptions.value.push({code:form.value.contactId,info:form.value.liaison})
          }
        }
    })
    .catch(() => {
      logLoading.value = false;
      open.value = false;
    });
}

//跟进状态切换
async function followChange(val) {
  getUrgeState()
  form.value.urgeState = undefined;
  //获取催收状态
  for (let i = 0; i < followOptions.value.length; i++) {
    const item = followOptions.value[i];
    if (item.dictLabel == val) {
      urgeOptions.value = item.remark;
      break;
    }
  }
}

//跟进状态改变后切换催收标签
function getUrgeState(){
  getUrgeStateByFollowUp({ followUpState: form.value.followUpState })
    .then((res) => {
      urgeOptions.value = res.data;
    }).catch(() => {});
}

//显示添加标签输入框
function showInput() {
  inputVisible.value = true;
  nextTick(() => {
    proxy.$refs["InputRef"].focus();
  });
}

//查询标签
function getUrgeLabel() {
  getLabel().then((res) => {
    dynamicTags.value = res.data;
  });
}

//添加标签
function handleInputConfirm() {
  if (inputValue.value) {
    let labels = JSON.parse(JSON.stringify(dynamicTags.value.labels));
    labels.push(inputValue.value);
    let req = {
      id: dynamicTags.value.id,
      labels: labels,
    };
    editLabel(req).then(() => {
      dynamicTags.value.labels = labels;
    });
  }
  inputVisible.value = false;
  inputValue.value = "";
}

//删除标签
function handleClose(tag, index) {
  let labels = JSON.parse(JSON.stringify(dynamicTags.value.labels));
  labels.splice(index, 1);
  let req = {
    id: dynamicTags.value.id,
    labels: labels,
  };
  editLabel(req).then(() => {
    dynamicTags.value.labels = labels;
  });
}

//备注添加标签内容
function addRemraks(tag) {
  let str = tag;
  let content = form.value.content;
  if (content && content != "") {
    let i = content.indexOf(tag);
    if (i > -1) {
      if (i === 0 && content.indexOf(tag + ",") > -1) {
        //在头部
        return false;
      }
      if (i > 0) {
        if (content.indexOf("," + tag + ",") > -1) {
          //在中部
          return false;
        } else {
          //在尾部
          let j = content.lastIndexOf("," + tag);
          if (j + ("," + tag).length === content.length) {
            return false;
          }
        }
      }
    }
    str = "," + str;
  }
  form.value.content += str;
}

//重置标签
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    contactId: undefined,
    contactMedium: undefined,
    followUpState: "重点跟进",
    urgeState: undefined,
    promiseRepaymentTime: undefined,
    promiseRepaymentMoney: undefined,
    promiseByStages: undefined,
    promiseEveryMoney: undefined,
    promiseRepaymentDay: undefined,
    content: "",
  };
}

//取消
function cancel() {
  reset();
  open.value = false;
}

//提交
function submit() {
  loading.value = true;
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      editUrgeMonitor(form.value)
        .then((res) => {
          proxy.$modal.msgSuccess("保存成功！");
          emit("getList");
          cancel();
        })
        .finally(() => {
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
.flex {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
  .flex-item {
    margin-left: 20px;
  }
}
</style>
