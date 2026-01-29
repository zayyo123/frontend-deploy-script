<template>
  <el-dialog title="邮件发送" v-model="open" width="800px" :before-close="cancel" :close-on-click-modal="false">
    <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
      <el-form-item label="邮箱名称" prop="emailName" required>
        <el-select v-model="form.emailName" placeholder="请选择邮箱名称" style="width: 100%" @change="handleEmailChange">
          <el-option v-for="item in emailOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>

      <el-form-item label="邮箱账号" prop="emailAccount">
        <el-input v-model="form.emailAccount" placeholder="请输入邮箱账号" disabled style="width: 100%" />
      </el-form-item>

      <el-form-item label="抄送人邮箱号" prop="ccEmails">
        <el-select v-model="form.ccEmails" multiple filterable allow-create default-first-option
          :reserve-keyword="false" placeholder="请输入抄送人邮箱号，可添加多个" style="width: 100%">
          <el-option v-for="item in ccEmailOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>

      <el-form-item label="邮件发送模板" prop="templateId" required>
        <el-select v-model="form.templateId" placeholder="请选择邮件发送模板" style="width: 100%"
          @change="handleTemplateChange">
          <el-option v-for="item in templateOptions" :key="item.id" :label="item.templateName" :value="item.id" />
        </el-select>
      </el-form-item>

      <el-form-item label="预览模板内容" prop="templateContent">
        <div class="template-preview" v-html="form.templateContent"></div>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" :loading="sendLoading" @click="handleSend">发送</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { sendEmail, getEmailList, getEmailTemplateList, getEmailTemplateContent } from "@/api/team/team";

const { proxy } = getCurrentInstance();
const emit = defineEmits(["success"]);

const open = ref(false);
const sendLoading = ref(false);
const formRef = ref(null);

const form = ref({
  emailName: undefined,
  emailAccount: undefined,
  ccEmails: [],
  templateId: undefined,
  templateContent: "",
});

const rules = ref({
  emailName: [{ required: true, message: "请选择邮箱名称", trigger: "change" }],
  templateId: [{ required: true, message: "请选择邮件发送模板", trigger: "change" }],
});

// 邮箱选项
const emailOptions = ref([
  { label: "机构发送专用", value: "1", account: "agency@company.com" },
  { label: "系统通知专用", value: "2", account: "system@company.com" },
  { label: "业务发送专用", value: "3", account: "business@company.com" },
]);

// 抄送人邮箱选项
const ccEmailOptions = ref([]);

// 模板选项
const templateOptions = ref([
  { id: 1, templateName: "月度目标模板", content: "<p>这是月度目标模板的预览内容...</p>" },
  { id: 2, templateName: "周报模板", content: "<p>这是周报模板的预览内容...</p>" },
  { id: 3, templateName: "通知模板", content: "<p>这是通知模板的预览内容...</p>" },
]);

// 接收选中的数据
const selectedData = ref([]);

// 打开弹窗
function openDialog(data = []) {
  open.value = true;
  selectedData.value = data;
  resetForm();
  getEmailOptions();
  getTemplateOptions();
}

// 获取邮箱列表
function getEmailOptions() {
  // TODO: 调用实际API
  // getEmailList().then((res) => {
  //   emailOptions.value = res.data;
  // });
}

// 获取模板列表
function getTemplateOptions() {
  // TODO: 调用实际API
  // getEmailTemplateList({ type: 'target' }).then((res) => {
  //   templateOptions.value = res.data;
  // });
}

// 邮箱选择变化
function handleEmailChange(value) {
  const email = emailOptions.value.find(item => item.value === value);
  if (email) {
    form.value.emailAccount = email.account;
  }
}

// 模板选择变化
function handleTemplateChange(value) {
  const template = templateOptions.value.find(item => item.id === value);
  if (template) {
    // TODO: 调用实际API获取模板内容
    // getEmailTemplateContent({ templateId: value }).then((res) => {
    //   form.value.templateContent = res.data;
    // });
    form.value.templateContent = template.content;
  }
}

// 发送邮件
function handleSend() {
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      sendLoading.value = true;
      const data = {
        emailName: form.value.emailName,
        emailAccount: form.value.emailAccount,
        ccEmails: form.value.ccEmails.join(","),
        templateId: form.value.templateId,
        targetData: selectedData.value,
      };

      // TODO: 调用实际API
      // sendEmail(data)
      //   .then((res) => {
      //     proxy.$modal.msgSuccess("邮件发送成功！");
      //     cancel();
      //     emit("success");
      //   })
      //   .finally(() => {
      //     sendLoading.value = false;
      //   });

      // 模拟发送
      setTimeout(() => {
        proxy.$modal.msgSuccess("邮件发送成功！");
        sendLoading.value = false;
        cancel();
        emit("success");
      }, 1000);
    }
  });
}

// 重置表单
function resetForm() {
  form.value = {
    emailName: undefined,
    emailAccount: undefined,
    ccEmails: [],
    templateId: undefined,
    templateContent: "",
  };
  proxy.$refs["formRef"]?.resetFields();
}

// 取消
function cancel() {
  open.value = false;
  sendLoading.value = false;
  resetForm();
}

defineExpose({
  openDialog,
});
</script>

<style lang="scss" scoped>
.template-preview {
  width: 100%;
  min-height: 300px;
  max-height: 400px;
  overflow-y: auto;
  padding: 15px;
  background-color: #f5f7fa;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  color: #606266;
  line-height: 1.6;

  :deep(p) {
    margin: 0 0 10px 0;
  }

  :deep(h1),
  :deep(h2),
  :deep(h3) {
    margin: 10px 0;
  }

  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0;

    th,
    td {
      border: 1px solid #dcdfe6;
      padding: 8px;
      text-align: left;
    }

    th {
      background-color: #f0f0f0;
    }
  }
}

:deep(.el-select__tags) {
  max-width: 100%;
  overflow-x: auto;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
