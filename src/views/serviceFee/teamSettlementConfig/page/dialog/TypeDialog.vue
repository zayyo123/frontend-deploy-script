<template>
  <el-dialog
    v-model="dialogVisible"
    title="新增类型"
    width="500px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form
      ref="typeFormRef"
      :model="typeForm"
      :rules="typeFormRules"
      label-width="100px"
    >
      <el-form-item label="类型名称：" required prop="typeName">
        <el-input
          v-model="typeForm.typeName"
          placeholder="请输入类型名称"
          maxlength="50"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleAddType">
        确定
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, getCurrentInstance } from "vue";
import { solutionTypeAdd } from "@/api/serviceFee/teamSettlementConfig";

const { proxy } = getCurrentInstance();

const dialogVisible = ref(false);
const loading = ref(false);
const typeFormRef = ref(null);
const typeForm = reactive({
  typeName: "",
});

// 表单验证规则
const typeFormRules = {
  typeName: [
    { required: true, message: "请输入类型名称", trigger: "blur" },
    { max: 50, message: "类型名称不能超过50个字符", trigger: "blur" },
  ],
};

// 打开弹窗
function open() {
  dialogVisible.value = true;
  resetForm();
}

// 关闭弹窗
function handleClose() {
  dialogVisible.value = false;
  resetForm();
}

// 重置表单
function resetForm() {
  typeForm.typeName = "";
  typeFormRef.value?.clearValidate();
}

// 新建类型
async function handleAddType() {
  typeFormRef.value?.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        const res = await solutionTypeAdd({ typeName: typeForm.typeName });
        if (res.code === 200) {
          proxy.$modal.msgSuccess("新建类型成功");
          dialogVisible.value = false;
          // 通知父组件刷新列表
          emit("refresh");
        } else {
          proxy.$modal.msgError(res.msg || "新建类型失败");
        }
      } catch (error) {
        console.error("新建类型失败:", error);
        proxy.$modal.msgError("新建类型失败");
      } finally {
        loading.value = false;
      }
    }
  });
}

// 定义事件
const emit = defineEmits(["refresh"]);

// 暴露方法给父组件
defineExpose({
  open,
});
</script>

<style lang="scss" scoped>
</style>
