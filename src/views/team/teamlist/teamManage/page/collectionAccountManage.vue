<template>
  <div class="app-container collection-account-manage">
    <div class="page-title">收款账户管理</div>

    <div class="form-wrap">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="机构名称" prop="teamName">
          <el-input v-model="form.teamName" :disabled="true" />
        </el-form-item>
        <el-form-item label="收款人" prop="payee">
          <el-input v-model="form.payee" :disabled="!isEditing" />
        </el-form-item>
        <el-form-item label="收款账户" prop="payeeAccount">
          <el-input v-model="form.payeeAccount" :disabled="!isEditing" />
        </el-form-item>
        <el-form-item label="开户行" prop="bankName">
          <el-input v-model="form.bankName" :disabled="!isEditing" />
        </el-form-item>

        <div class="action-row">
          <el-button v-if="!isEditing" type="primary" @click="startEdit">
            编辑收款账户
          </el-button>
          <template v-else>
            <el-button type="primary" @click="saveEdit">保存收款账号</el-button>
            <el-button @click="cancelEdit">取消</el-button>
          </template>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup name="TeamCollectionAccountManage">
import { reactive, ref, onMounted, getCurrentInstance } from "vue";
import { useRoute } from "vue-router";
import {
  getTeamPayeeAccountLast,
  updateTeamPayeeAccount,
} from "@/api/team/collectionAccount";

const { proxy } = getCurrentInstance();
const route = useRoute();
const passedTeamName = ref(String(route.query.teamName || ""));
const formRef = ref();
const isEditing = ref(false);
const currentRecordId = ref(undefined);
const teamId = ref(route.params.teamId ? Number(route.params.teamId) : undefined);

const form = reactive({
  teamName: passedTeamName.value,
  payee: "",
  payeeAccount: "",
  bankName: "",
});

const snapshot = ref(null);

// 校验规则
const rules = {
  payee: [
    { required: true, message: "请输入收款人", trigger: "blur" }
  ],
  payeeAccount: [
    { required: true, message: "请输入收款账户", trigger: "blur" }
  ],
  bankName: [
    { required: true, message: "请输入开户行", trigger: "blur" }
  ],
};

function startEdit() {
  snapshot.value = { ...form };
  isEditing.value = true;
}

function cancelEdit() {
  if (snapshot.value) Object.assign(form, snapshot.value);
  isEditing.value = false;
}

function extractFirstRecord(res) {
  const data = res?.data;
  if (Array.isArray(data) && data.length) return data[0];
  if (Array.isArray(res) && res.length) return res[0];
  if (Array.isArray(res?.rows) && res.rows.length) return res.rows[0];
  if (data && typeof data === "object" && !Array.isArray(data)) return data;
  if (res && typeof res === "object" && !Array.isArray(res)) return res;
  return {};
}

function applyRecord(record = {}) {
  currentRecordId.value = record.id;
  form.teamName = record.teamName || form.teamName || "";
  form.payee = record.payee || "";
  form.payeeAccount = record.payeeAccount || "";
  form.bankName = record.bankName || "";
}

async function fetchAccount() {
  try {
    const res = await getTeamPayeeAccountLast({ teamId: teamId.value });
    const record = extractFirstRecord(res);
    applyRecord(record);
  } catch (error) {
    form.teamName = passedTeamName.value || "";
    form.payee = "";
    form.payeeAccount = "";
    form.bankName = "";
  }
}

async function saveEdit() {
  // 先进行表单校验
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) {
    return;
  }
  
  const payload = {
    teamPayeeAccount: {
      id: currentRecordId.value,
      teamId: teamId.value,
      payee: form.payee,
      payeeAccount: form.payeeAccount,
      bankName: form.bankName,
    },
  };
  try {
    await updateTeamPayeeAccount(payload);
    proxy?.$modal?.msgSuccess?.("保存成功");
    isEditing.value = false;
    fetchAccount();
  } catch (error) {
    proxy?.$modal?.msgError?.("保存失败");
  }
}

onMounted(() => {
  fetchAccount();
});
</script>

<style scoped>
.page-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
}

.form-wrap {
  max-width: 720px;
  padding: 12px 0;
}

.action-row {
  display: flex;
  justify-content: center;
  padding-top: 24px;
}
</style>

