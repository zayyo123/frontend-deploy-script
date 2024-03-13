<template>
  <div class="app-container">
    <div v-if="currentId === '*'" class="title mb8">发布消息</div>
    <div class="content">
      <el-form :model="form" :rules="rules" ref="formRef">
        <el-form-item v-if="currentId === '*'" label="消息类型" prop="noticeType">
          <el-radio-group v-model="form.noticeType">
            <el-radio label="1">通知</el-radio>
            <el-radio label="2">公告</el-radio>
            <el-radio label="3">知识库</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="currentId === '*'" label="推送方式" prop="pushMode">
          <el-radio-group v-model="form.pushMode">
            <el-radio label="0">实时推送</el-radio>
            <el-radio label="1">定时推送</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          v-if="currentId === '*' && form.pushMode === '1'"
          label="推送时间"
          prop="pushTime"
        >
          <el-date-picker
            v-model="form.pushTime"
            type="datetime"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DD HH:mm"
            placeholder="请选择日期和时间"
          />
        </el-form-item>
        <el-form-item v-if="currentId === '*'" label="推送人群" prop="pushCrowd">
          <!-- 0-所有人，1-资产端账号，2-催收端账号，3-催收端主账号 -->
          <el-radio-group v-model="form.pushCrowd">
            <el-radio label="0">所有人</el-radio>
            <el-radio label="1">资产端账号</el-radio>
            <el-radio label="2">催收端账号</el-radio>
            <el-radio label="3">催收端主账号</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="currentId === '*'" label="提醒方式" prop="reminderModes">
          <el-checkbox-group v-model="form.reminderModes">
            <el-checkbox label="红点" name="红点" :disabled="true" />
            <el-checkbox label="弹窗" name="弹窗" />
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="消息标题" prop="noticeTitle">
          <el-input v-model="form.noticeTitle" placeholder="请输入" maxlength="128" />
        </el-form-item>
        <el-form-item label="公告内容" prop="noticeContent">
          <el-input v-show="false" v-model="form.noticeContent" type="textarea" />
          <myEditor v-model:modelValue="form.noticeContent" :imgUploadUrl="uploadurl" />
        </el-form-item>
      </el-form>
      <div class="text-center">
        <el-button @click="cancel"> 取 消 </el-button>
        <el-button type="primary" plain :loading="loading" @click="submit"
          >{{ currentId === "*" ? "发布消息" : "保存消息" }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup name="AddMesg">
import myEditor from "@/components/MyEditor";
import { addMessage, getMesgDetail, updatedMesg } from "@/api/message/sysMessage";

const route = useRoute();
const currentId = ref("*");
const { proxy } = getCurrentInstance();

onBeforeMount(() => {
  currentId.value = route.params.mesgId[0];
  if (currentId.value != "*") {
    getMesgDetail(currentId.value).then((res) => {
      form.value = res.data;
      form.value.noticeContent = JSON.parse(form.value.noticeContent);
    });
  }
});

const validatePushtiem = (rule, value, callback) => {
  if (!value || value == "") {
    callback(new Error("请选择日期时间"));
  } else {
    let time = new Date(value);
    let now = new Date();
    if (now > time.getTime()) {
      callback(new Error("选择的时间必须大于当前时间"));
    } else {
      callback();
    }
  }
};
const data = reactive({
  form: {
    noticeType: undefined,
    pushMode: "0",
    pushTime: undefined,
    pushCrowd: "0",
    reminderModes: ["红点"],
    noticeTitle: undefined,
    noticeContent: undefined,
  },
  rules: {
    noticeType: [{ required: true, message: proxy.pleaseSelect('消息类型'), trigger: "change" }],
    pushMode: [{ required: true, message: proxy.pleaseSelect('推送方式'), trigger: "change" }],
    pushTime: [{ required: true, validator: validatePushtiem, trigger: "change" }],
    pushCrowd: [{ required: true, message: proxy.pleaseSelect('推送人群'), trigger: "change" }],
    reminderModes: [{ required: true, message: proxy.pleaseSelect('提醒方式'), trigger: "change" }],
    noticeTitle: [{ required: true, message: proxy.pleaseInput('消息标题'), trigger: "blur" }],
    noticeContent: [{ required: true, message:  proxy.pleaseInput('消息内容'), trigger: "blur" }],
  },
});
const uploadurl = ref(import.meta.env.VITE_APP_BASE_API + "/file/upload");
const loading = ref(false);
const { form, rules } = toRefs(data);

//取消
function cancel() {
  const obj = { path: "/message/sysMessage" };
  proxy.$tab.closeOpenPage(obj);
}

function submit() {
  loading.value = true;
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      let reqform = JSON.parse(JSON.stringify(form.value));
      reqform.noticeContent = JSON.stringify(form.value.noticeContent);
      if (form.value.noticeId) {
        updatedMesg(reqform)
          .then((res) => {
            proxy.$modal.msgSuccess("保存成功！");
            cancel();
          })
          .finally(() => {
            loading.value = false;
          });
      } else {
        addMessage(reqform)
          .then((res) => {
            proxy.$modal.msgSuccess("添加成功！");
            cancel();
          })
          .finally(() => {
            loading.value = false;
          });
      }
    } else {
      loading.value = false;
    }
  });
}
</script>

<style lang="scss" scoped>
.title {
  font-size: 20px;
  font-weight: bold;
}
.content {
  border: 1px solid #f4f4f5;
  padding: 10px 20px;
}
</style>
