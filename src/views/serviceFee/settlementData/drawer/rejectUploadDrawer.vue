<template>
  <el-drawer
    v-model="visible"
    title="驳回上传"
    direction="rtl"
    size="800px"
    :close-on-click-modal="false"
    append-to-body
  >
    <div class="reject-upload-content">
      <!-- 提示语 -->
      <el-alert
        title="将驳回机构上传文件，机构需重新上传文件"
        type="warning"
        :closable="false"
        show-icon
        class="mb20"
      />

      <!-- 表单 -->
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="驳回原因" prop="remark" required>
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="6"
            maxlength="500"
            show-word-limit
            placeholder="请输入驳回原因"
          />
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleConfirm">
        确认驳回
      </el-button>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref, reactive } from "vue";
import { getCurrentInstance } from "vue";
import { rejectTheUpload } from "@/api/serviceFee/settlementData";

const emit = defineEmits(["success"]);
const { proxy } = getCurrentInstance();

const visible = ref(false);
const loading = ref(false);
const formRef = ref(null);
const orderId = ref(null);

const formData = reactive({
  remark: "",
});

const rules = {
  remark: [
    { required: true, message: "请输入驳回原因", trigger: "blur" },
    {
      max: 500,
      message: "驳回原因最多填写500字",
      trigger: "blur",
    },
  ],
};

// 显示抽屉
function show(id) {
  orderId.value = id;
  visible.value = true;
  formData.remark = "";
  // 重置表单验证
  setTimeout(() => {
    formRef.value?.clearValidate();
  }, 0);
}

// 取消
function handleCancel() {
  visible.value = false;
  formData.remark = "";
  formRef.value?.clearValidate();
}

// 确认驳回
function handleConfirm() {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return false;
    }

    loading.value = true;
    rejectTheUpload({
      id: orderId.value,
      remark: formData.remark,
    })
      .then(() => {
        proxy.$modal.msgSuccess("驳回成功");
        visible.value = false;
        formData.remark = "";
        emit("success");
      })
      .catch(() => {})
      .finally(() => {
        loading.value = false;
      });
  });
}

defineExpose({
  show,
});
</script>

<style lang="scss" scoped>

.mb20 {
  margin-bottom: 20px;
}
</style>
