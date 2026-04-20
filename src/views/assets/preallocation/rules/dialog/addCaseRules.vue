<template>
  <el-drawer
    :title="isEdit ? '编辑规则' : '添加规则'"
    v-model="open"
    size="1000px"
    :before-close="cancel"
    append-to-body
    destroy-on-close
    :close-on-click-modal="true"
    ref="dialogRef"
  >
    <el-form :model="checkData" class="mt10" :rules="rules" ref="formRef">
      <el-form-item class="mar0" label-width="120px" label="规则状态">
        <el-switch
          v-model="checkData.isEnable"
          :active-value="'1'"
          :inactive-value="'0'"
          inline-prompt
          active-text="开"
          inactive-text="关"
        />
      </el-form-item>
      <el-form-item
        class="mar0"
        label-width="120px"
        label="规则名称"
        prop="ruleName"
      >
        <el-input
          v-model="checkData.ruleName"
          clearable
          show-word-limit
          maxlength="20"
          style="width: 360px"
          placeholder="请输入"
          :disabled="[1,2].includes(checkData.ruleId)"
        />
      </el-form-item>
      <el-form-item
        class="mar0"
        label-width="120px"
        label="规则类型"
        prop="operationType"
      >
        <el-select
          v-model="checkData.operationType"
          clearable
          placeholder="请选择"
          style="width: 360px"
          :disabled="[1,2].includes(checkData.ruleId)"
        >
          <el-option
            v-for="item in ruleTypeList"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="case-exclusion-section">
      <div class="section-title">案件剔除条件设置</div>
      <div class="status-container">
        <!-- 资产分配状态 -->
        <el-card>
          <template #header>资产分配状态</template>
          <el-checkbox-group v-model="checkData.assetAllocationStatus">
            <el-checkbox label="未分配" value="未分配">未分配</el-checkbox>
            <el-checkbox label="已分配" value="已分配">已分配</el-checkbox>
            <el-checkbox label="等待审核" value="等待审核"
              >等待审核</el-checkbox
            >
          </el-checkbox-group>
        </el-card>

        <!-- 案件状态 -->
        <el-card>
          <template #header>案件状态</template>
          <el-checkbox-group v-model="checkData.caseStatus">
            <el-checkbox label="未分配" value="未分配">未分配</el-checkbox>
            <el-checkbox label="已分配" value="已分配">已分配</el-checkbox>
            <el-checkbox label="停催" value="停催">停催</el-checkbox>
            <el-checkbox label="退案" value="退案">退案</el-checkbox>
            <el-checkbox label="留案" value="留案">留案</el-checkbox>
          </el-checkbox-group>
        </el-card>

        <!-- 还款状态 -->
        <el-card>
          <template #header>还款状态</template>
          <el-checkbox-group v-model="checkData.repaymentStatus">
            <el-checkbox label="未还款" value="未还款">未还款</el-checkbox>
            <el-checkbox label="部分还款" value="部分还款"
              >部分还款</el-checkbox
            >
            <el-checkbox label="已结清" value="已结清">已结清</el-checkbox>
          </el-checkbox-group>
        </el-card>

        <!-- 留案审核状态 -->
        <el-card>
          <template #header>留案审核状态</template>
          <el-checkbox-group v-model="checkData.retainReviewStatus">
            <el-checkbox label="待审核" value="待审核">待审核</el-checkbox>
            <el-checkbox label="审核中" value="审核中">审核中</el-checkbox>
            <el-checkbox label="已通过" value="已通过">已通过</el-checkbox>
            <el-checkbox label="未通过" value="未通过">未通过</el-checkbox>
          </el-checkbox-group>
        </el-card>

        <!-- 结清还款审核状态 -->
        <el-card>
          <template #header>结清还款审核状态</template>
          <el-checkbox-group v-model="checkData.repaymentReviewStatus">
            <el-checkbox label="待审核" value="待审核">待审核</el-checkbox>
            <el-checkbox label="审核中" value="审核中">审核中</el-checkbox>
            <el-checkbox label="已通过" value="已通过">已通过</el-checkbox>
            <el-checkbox label="未通过" value="未通过">未通过</el-checkbox>
          </el-checkbox-group>
        </el-card>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" :loading="loading" @click="submit"
          >确定</el-button
        >
      </div>
    </template>
  </el-drawer>
</template>
<script setup>
import {
  updateRule,
  addRule,
  queryRuleDetail,
} from "@/api/assets/casemanage.js";
const isEdit = ref(false);//是否编辑模式

const checkData = reactive({
  ruleId: undefined,
  ruleName: undefined,
  operationType: undefined,
  isEnable: '0',
  assetAllocationStatus: [],
  caseStatus: [],
  repaymentStatus: [],
  retainReviewStatus: [],
  repaymentReviewStatus: [],
});

//全局配置
const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList"]);

// 规则类型列表
const ruleTypeList = [
  { value: '人工操作', label: "人工操作" },
  { value: '系统操作', label: "系统操作" },
];

//表单属性
const open = ref(false);
const loading = ref(false);
const ruleId = ref(undefined);
//表单参数
const data = reactive({
  rules: {
    ruleName: [
      { required: true, message: "请输入规则名称！", trigger: "blur" },
    ],
    operationType: [
      { required: true, message: "请选择规则类型！", trigger: "change" },
    ],
  },
});
const removeIds = ref([]);
const { form, rules } = toRefs(data);

function resetData() {
  checkData.ruleId = undefined;
  checkData.ruleName = undefined;
  checkData.operationType = undefined;
  checkData.isEnable = '0';
  checkData.assetAllocationStatus = [];
  checkData.caseStatus = [];
  checkData.repaymentStatus = [];
  checkData.retainReviewStatus = [];
  checkData.repaymentReviewStatus = [];
}

//开启弹窗
function opendialog(type, id) {
  open.value = true;
  isEdit.value = type;
  //先重置数据
  resetData();
  if (type) {
    ruleId.value = id;//规则id
    queryRuleDetail(id).then((res) => {
      checkData.ruleId = res.data.ruleId;
      checkData.ruleName = res.data.ruleName;
      checkData.operationType = res.data.operationType;
      checkData.isEnable = res.data.isEnable;
      checkData.assetAllocationStatus = res.data.assetAllocationStatus ? res.data.assetAllocationStatus.split(',').filter(item => item.trim()) : [];
      checkData.caseStatus = res.data.caseStatus ? res.data.caseStatus.split(',').filter(item => item.trim()) : [];
      checkData.repaymentStatus = res.data.repaymentStatus ? res.data.repaymentStatus.split(',').filter(item => item.trim()) : [];
      checkData.retainReviewStatus = res.data.retainReviewStatus ? res.data.retainReviewStatus.split(',').filter(item => item.trim()) : [];
      checkData.repaymentReviewStatus = res.data.repaymentReviewStatus ? res.data.repaymentReviewStatus.split(',').filter(item => item.trim()) : [];
    });
  }
}

//提交
function submit() {
  let req = JSON.parse(JSON.stringify(checkData));
  //数组转化为字符串拼接，过滤空值
  req.assetAllocationStatus = checkData.assetAllocationStatus.filter(item => item && item.trim()).join(',');
  req.caseStatus = checkData.caseStatus.filter(item => item && item.trim()).join(',');
  req.repaymentStatus = checkData.repaymentStatus.filter(item => item && item.trim()).join(',');
  req.retainReviewStatus = checkData.retainReviewStatus.filter(item => item && item.trim()).join(',');
  req.repaymentReviewStatus = checkData.repaymentReviewStatus.filter(item => item && item.trim()).join(',');
  if (!isEdit.value) {
    proxy.$refs["formRef"].validate((valid) => {
      if (valid) {
        loading.value = true;
        addRule(req)
          .then((res) => {
            cancel();
          })
          .finally(() => {
            emit("getList");
            loading.value = false;
          });
      }
    });
  } else {
    loading.value = true;
    updateRule({ ...req, ruleId: ruleId.value }).then((res) => {
      cancel();
      emit("getList");
    }).finally(() => {
      loading.value = false;
    });
  }
}

//重置表单
function reset() {
  // proxy.resetForm("formRef");
  // removeIds.value = [];
}

//取消
function cancel() {
  reset();
  resetData()
  open.value = false;
}

defineExpose({
  opendialog,
});
</script>
<style lang="scss" scoped>
:deep(.el-table thead) {
  display: none;
}

.case-exclusion-section {
  margin-top: 20px;
  padding: 20px;
  border-radius: 4px;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 20px;
  color: #333;
  background-color: #eee;
  padding: 10px;
  width: 800px;
}

.status-container {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.el-checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.switch-label {
  margin-left: 10px;
  color: #606266;
}
</style>
