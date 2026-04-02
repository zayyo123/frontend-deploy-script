<template>
  <div class="team-set">
    <div class="title">合同信息</div>
    <div class="pd20 form-box">
      <el-form
        ref="contractRef"
        :model="form"
        :rules="rules"
        label-width="106px"
      >
        <el-row>
          <el-col :span="24">
            <el-form-item label="机构名称">
              <el-input v-model="form.cname" disabled style="width: 320px" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="合同号" prop="contractNo">
              <el-input
                v-model="form.contractNo"
                placeholder="请输入档案编号"
                style="width: 320px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="地址" prop="contractAddress">
              <el-input
                v-model="form.contractAddress"
                placeholder="请输入地址"
                style="width: 320px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="合同签约主体" prop="contractTopic">
              <el-input
                v-model="form.contractTopic"
                placeholder="请输入银行账户"
                style="width: 320px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="合同期限" prop="contractTerm">
              <el-input
                v-model="form.contractTerm"
                placeholder="请输入合同期限"
                style="width: 320px"
              >
                <template #append>月</template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="合同签约日期" prop="signDate">
              <el-date-picker
                v-model="form.signDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择合同签约日期"
                style="width: 320px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="合同结束日期" prop="endDate">
              <el-date-picker
                v-model="form.endDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择合同结束日期"
                style="width: 320px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="合同附件">
              <CustomUpload
                v-model="form.teamAttachments"
                :multiple="true"
                :limit="100"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, toRefs, watch } from "vue";
import { verification } from "@/api/team/team";
import CustomUpload from "@/components/CustomUpload/index.vue";

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(["update:modelValue"]);

const contractRef = ref();

const data = reactive({
  form: {
    cname: props.modelValue.cname,
    contractNo: props.modelValue.contractNo,
    contractAddress: props.modelValue.contractAddress,
    contractTopic: props.modelValue.contractTopic,
    contractTerm: props.modelValue.contractTerm,
    signDate: props.modelValue.signDate,
    endDate: props.modelValue.endDate,
    teamAttachments: props.modelValue.teamAttachments || [],
  },
  rules: {
    contractNo: [{ required: true, message: "请输入合同号", trigger: "blur" }],
    signDate: [
      { required: true, message: "请选择合同签约日期", trigger: "change" },
    ],
    endDate: [
      { required: true, message: "请选择合同结束日期", trigger: "change" },
      {
        validator: (rule, value, callback) => {
          if (!value) {
            callback();
            return;
          }
          if (!form.value.signDate) {
            callback();
            return;
          }
          if (new Date(value) <= new Date(form.value.signDate)) {
            callback(new Error("合同结束日期必须晚于签约日期"));
            return;
          }
          callback();
        },
        trigger: "change",
      },
    ],
  },
});

const { form, rules } = toRefs(data);

watch(
  form,
  (val) => {
    emit("update:modelValue", { ...props.modelValue, ...val });
  },
  { deep: true }
);

// 监听签约日期变化，重新验证结束日期
watch(
  () => form.value.signDate,
  () => {
    // 如果结束日期已选择，重新验证结束日期
    if (form.value.endDate && contractRef.value) {
      contractRef.value.validateField('endDate');
    }
  }
);

function validate() {
  return new Promise((resolve) => {
    contractRef.value.validate((valid) => {
      resolve(valid);
    });
  });
}

function getForm() {
  return JSON.parse(JSON.stringify(form.value));
}

function setForm(payload = {}) {
  Object.assign(form.value, payload || {});
}

// 保存合同信息前，先发起“合同信息”校验
function saveContractInfo() {
  return new Promise((resolve) => {
    contractRef.value.validate((valid) => {
      if (!valid) {
        resolve(false);
        return;
      }

      const teamContract = {
        contractNo: form.value.contractNo,
        contractAddress: form.value.contractAddress,
        contractTopic: form.value.contractTopic,
        signDate: form.value.signDate,
        endDate: form.value.endDate,
      };

      const contractTerm = form.value.contractTerm;
      if (contractTerm !== undefined && contractTerm !== null && contractTerm !== "") {
        teamContract.contractTerm = Number(contractTerm);
      }

      // 合同附件（verify=2 时需要一起校验/提交给后端）
      // CustomUpload 产出的文件对象通常包含：fileName、url（以及可能的 name）
      const getFileUrl = (f) =>
        f?.fileUrl ||
        f?.url ||
        f?.response?.data?.url ||
        f?.response?.url ||
        "";
      const getFileName = (f) =>
        f?.fileName ||
        f?.name ||
        f?.response?.data?.originalFilename ||
        f?.response?.data?.fileName ||
        f?.response?.data?.name ||
        "";

      const teamAttachments = (form.value.teamAttachments || []).map((f) => ({
        fileType: 2, // 2-合同附件
        fileName: getFileName(f),
        fileUrl: getFileUrl(f),
        // 新增场景默认未删除；delFlag/bizId 按接口文档为可选
        delFlag: 0,
      }));

      verification({ verify: 2, teamContract, teamAttachments })
        .then(() => resolve(getForm()))
        .catch(() => resolve(false));
    });
  });
}

defineExpose({
  validate,
  getForm,
  setForm,
  saveContractInfo,
});
</script>

<style scoped>
.form-box {
  width: 800px;
  margin: 0 auto;
}
</style>

