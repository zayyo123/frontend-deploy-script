<template>
  <div class="app-container">
    <div class="wcc-el-steps">
      <!--
        stepActive 对应：
        0=填写机构资料、1=填写合同信息、2=填写保证金信息、3=安全与设置、4=完成页
      -->
      <el-steps :active="stepActive" align-center>
        <el-step title="填写机构资料"></el-step>
        <el-step title="填写合同信息"></el-step>
        <el-step title="填写保证金信息"></el-step>
        <el-step title="安全与设置"></el-step>
        <el-step title="完成"></el-step>
      </el-steps>
    </div>
    <div class="step-item">
      <!-- 第 1 步：机构资料 -->
      <team-info ref="teaminfoRef" v-show="stepActive === 0" />
      <!-- 第 2 步：合同信息 -->
      <contract-info
        ref="contractInfoRef"
        v-show="stepActive === 1"
        v-model="submitForm.createUtils"
      />
      <!-- 第 3 步：保证金信息 -->
      <deposit-info
        ref="depositInfoRef"
        v-show="stepActive === 2"
        v-model="submitForm.createUtils"
      />
      <!-- 第 4 步：安全与设置 -->
      <safe-set v-show="stepActive === 3" />
    </div>
    <!-- 第 5 步：提交成功后的展示页（不再继续下一步） -->
    <div class="step-item step3" v-show="stepActive === 4">
      <div class="step-item-last">
        <div class="step-icon">
          <el-icon class="check-icon" color="#FFFFFF">
            <check />
          </el-icon>
        </div>
        <h2>设置成功</h2>
        <!-- <p>系统账号和密码发送通知短信到手机</p> -->
        <p>系统账号：{{ systemAccount }}</p>
        <p>密码：zws123456</p>
        <!-- <p>发放手机：{{ submitForm.createUtils.contact }}</p> -->
      </div>
    </div>
    <div class="text-center">
      <el-button v-if="stepActive == 0" @click="toBack">取消</el-button>
      <el-button v-if="stepActive > 0 && stepActive < 4" @click="prevStep"
        >上一步</el-button
      >
      <el-button
        v-if="stepActive != 4"
        :loading="subloading"
        type="primary"
        @click="nextStep"
        >保存，下一步</el-button
      >
      <el-button
        v-if="stepActive === 1 || stepActive === 2"
        :disabled="subloading"
        @click="skipStep"
      >
        跳过
      </el-button>
      <el-button v-if="stepActive === 4" type="primary" @click="toBack"
        >委托机构设置完成，返回列表</el-button
      >
    </div>
  </div>
</template>

<script setup name="AddTeam">
import teamInfo from "./teaminfo.vue";
import contractInfo from "./contractInfo.vue";
import depositInfo from "./depositInfo.vue";
import safeSet from "./safeset.vue";

import { createTeam } from "@/api/team/team";
import { useStore } from "vuex";
import { onBeforeUnmount, watch } from "vue";
import { onBeforeRouteLeave } from "vue-router";
const { proxy } = getCurrentInstance();
const route = useRoute()
const teaminfoRef = ref();
const contractInfoRef = ref();
const depositInfoRef = ref();
const step1Account = ref("");

const router = useRouter();
const store = useStore();
const systemAccount = computed(() => {
  return (
    step1Account.value ||
    submitForm.value?.createUtils?.account ||
    store.state.addTeamDraft?.step0?.account ||
    ""
  );
});
// 步骤序号：0~3 为表单步骤，4 为提交成功页
const stepActive = ref(0);
const subloading = ref(false);
const submitForm = ref({
  createUtils: {},
  labels: [
    { labelContent: "未标签", stateLabel: 0 },
    { labelContent: "未标签", stateLabel: 0 },
    { labelContent: "未标签", stateLabel: 0 },
    { labelContent: "未标签", stateLabel: 0 },
    { labelContent: "未标签", stateLabel: 0 },
    { labelContent: "未标签", stateLabel: 0 },
    { labelContent: "未标签", stateLabel: 0 },
  ],
  white: {
    whitelistName: undefined,
    addressIp: undefined,
    note: undefined,
  },
  state: {
    whitelistStatus: 0,
    informationStatus: 0,
    restrictedState: 0,
    settingStatus: 0,
    authorizationStatus: 0,
    authenticationStatus: 0,
    exportSettingStatus:1
  },
  teamAttachments: [],
  desensitization: [
    {
      filed: "dname",
      fieldname: "姓名",
      status: 0,
      rules: "只展示姓名第一个字，例：李**",
    },
    {
      filed: "numbers",
      fieldname: "手机号码",
      status: 0,
      rules: "脱敏中间四位数字，例:134****4532",
    },
    {
      filed: "cardId",
      fieldname: "证件号码",
      status: 0,
      rules: "前6位和后4位不脱敏，中间脱敏，例:333344********7232",
    },
    {
      filed: "bankCard",
      fieldname: "银行卡号",
      status: 0,
      rules: "除前6位和后4位不脱敏，中间脱敏，例：632243******6543",
    },
    {
      filed: "qq",
      fieldname: "QQ",
      status: 0,
      rules: "除前3位和后3位不脱敏，中间脱敏，例：442***789",
    },
    {
      filed: "weChat",
      fieldname: "微信",
      status: 0,
      rules: "除前3位和后3位不脱敏，中间脱敏，例：442***789",
    },
    {
      filed: "households",
      fieldname: "户籍地址",
      status: 0,
      rules: "从第4位开始脱敏,脱敏8位，例：湖南省花********六组",
    },
    {
      filed: "unitAddress",
      fieldname: "单位详细地址",
      status: 0,
      rules: "从第4位开始脱敏,脱敏8位，例：湖南省花********六组",
    },
    {
      filed: "residentialAddress",
      fieldname: "居住地址",
      status: 0,
      rules: "从第4位开始脱敏,脱敏8位，例：湖南省花********六组",
    },
    {
      filed: "homeAddress",
      fieldname: "家庭地址",
      status: 0,
      rules: "从第4位开始脱敏,脱敏8位，例：湖南省花********六组",
    },
    {
      filed: "entityName",
      fieldname: "单位名称",
      status: 0,
      rules: "从第4位开始脱敏,脱敏8位，例：湖南省花********六组",
    },
  ],
  // 新增：记录跳过状态
  skippedSteps: {
    step1: false,  // 合同信息步骤是否跳过
    step2: false,  // 保证金信息步骤是否跳过
  }
});
provide("labels", submitForm.value.labels);
provide("white", submitForm.value.white);
provide("state", submitForm.value.state);
provide("teamAttachments", submitForm.value.teamAttachments);
provide("desensitization", submitForm.value.desensitization);

function clearDraft(shouldClearAccount = true) {
  store.commit("addTeamDraft/CLEAR_DRAFT");
  // 重置跳过状态
  submitForm.value.skippedSteps.step1 = false;
  submitForm.value.skippedSteps.step2 = false;
  if (shouldClearAccount) {
    step1Account.value = "";
  }
}

onBeforeRouteLeave(() => {
  clearDraft();
});

onBeforeUnmount(() => {
  clearDraft();
});

function restoreStepDraft(step) {
  const draft = store.state.addTeamDraft;
  if (!draft) return;
  const draftCname = draft.step0?.cname ?? draft.step1?.cname ?? submitForm.value.createUtils?.cname;
  if (step === 0 && draft.step0) {
    submitForm.value.createUtils = {
      ...submitForm.value.createUtils,
      ...draft.step0,
    };
    teaminfoRef.value?.setForm?.(draft.step0);
    return;
  }
  if (step === 1 && draft.step1) {
    // 第 2 步“机构名称”来自第 1 步（draft.step0.cname），避免 contractInfo 初次挂载时 props 为空导致显示为空
    const merged = {
      ...(draft.step1 || {}),
      cname: draft.step0?.cname ?? draft.step1?.cname,
    };
    submitForm.value.createUtils = {
      ...submitForm.value.createUtils,
      ...(draft.step1 || {}),
      ...(draft.step0 || {}),
      cname: merged.cname,
    };
    contractInfoRef.value?.setForm(merged);
    return;
  }
  if (step === 2 && draft.step2) {
    const teamNameFromCname = draftCname ?? draft.step2?.teamName;
    depositInfoRef.value?.setForm({
      ...(draft.step2 || {}),
      cname: teamNameFromCname,
      teamName: teamNameFromCname,
    });
  }
}

watch(
  () => stepActive.value,
  (v) => {
    // 切换回表单步骤时，恢复该步骤已保存的草稿内容
    if (v === 0 || v === 1 || v === 2) restoreStepDraft(v);
  }
);

//返回列表
function toBack() {
  const obj = { path: route.query.path};
  proxy.$tab.closeOpenPage(obj);
}

// 上一步：仅允许回退到表单步骤（0~3）
function prevStep() {
  if (stepActive.value > 0) {
    stepActive.value--;
  }
}

// 下一步：按 stepActive 顺序校验/保存草稿，最后提交整单
function nextStep() {
  if (stepActive.value === 0) {
    // 第一步：校验并保存到 Vuex 草稿后进入第二步
    subloading.value = true;
    teaminfoRef.value
      .saveTeamInfo()
      .then((data) => {
        subloading.value = false;
        if (data) {
          store.commit("addTeamDraft/SET_STEP0", data);
          step1Account.value = data?.account || "";
          submitForm.value.createUtils = { ...submitForm.value.createUtils, ...data };
          // 第 2 步机构名称必须来自第 1 步，避免 contractInfo 初次挂载时 props 为空导致显示为空
          contractInfoRef.value?.setForm?.({ cname: data.cname });
          // 第 3 步“机构名称”来自第 2 步模型口径（depositInfo 用 teamName 展示），第 1 步保存成功后立即下发
          depositInfoRef.value?.setForm?.({ cname: data?.cname, teamName: data?.cname });
          // 同时补齐 v-model 数据口径，避免后续 setForm/合并丢失
          submitForm.value.createUtils.cname = data?.cname;
          submitForm.value.createUtils.teamName = data?.cname;
          stepActive.value++;
        }
      })
      .catch(() => {
        subloading.value = false;
      });
    return;
  }
  if (stepActive.value === 1) {
    // 第二步：校验并保存到 Vuex 草稿后进入第三步
    subloading.value = true;
    contractInfoRef.value
      ?.saveContractInfo?.()
      .then((data) => {
        subloading.value = false;
        if (data) {
          store.commit("addTeamDraft/SET_STEP1", data);
          submitForm.value.createUtils = {
            // 确保保留第一步的所有字段
            ...(store.state.addTeamDraft.step0 || {}),
            // 保留当前 createUtils 中已有的字段
            ...submitForm.value.createUtils,
            // 添加第二步的字段
            ...(data || {}),
            cname: data?.cname ?? store.state.addTeamDraft.step0?.cname,
            teamName: data?.cname ?? store.state.addTeamDraft.step0?.cname,
          };
          depositInfoRef.value?.setForm?.({
            cname: data?.cname ?? store.state.addTeamDraft.step0?.cname,
            teamName: data?.cname ?? store.state.addTeamDraft.step0?.cname,
          });
          stepActive.value++;
        }
      })
      .catch(() => {
        subloading.value = false;
      });
    return;
  }
  if (stepActive.value === 2) {
    // 第三步：校验并保存到 Vuex 草稿后进入第四步
    subloading.value = true;
    depositInfoRef.value
      ?.saveDepositInfo?.()
      .then((data) => {
        subloading.value = false;
        if (data) {
          store.commit("addTeamDraft/SET_STEP2", data);
          submitForm.value.createUtils = {
            // 确保保留第一步的所有字段
            ...(store.state.addTeamDraft.step0 || {}),
            // 保留当前 createUtils 中已有的字段
            ...submitForm.value.createUtils,
            // 添加第二步的字段
            ...(store.state.addTeamDraft.step1 || {}),
            // 添加第三步的字段
            ...(data || {}),
            // 供第 3 步/后续展示字段使用
            teamName:
              store.state.addTeamDraft.step0?.cname ??
              store.state.addTeamDraft.step0?.teamName ??
              submitForm.value.createUtils?.teamName,
          };

          stepActive.value++;
        }
      })
      .catch((error) => {
        console.error(error, "后端校验接口失败");
        subloading.value = false;
      });
  }
  if (stepActive.value === 3) {
    // 第四步：安全与设置，提交所有设置（完成并跳到第 5 步）
    subloading.value = true;

    // 处理其他设置数据
    let submitValue = JSON.parse(JSON.stringify(submitForm.value));
    //总开关未开不传数据
    if (!submitValue.state.whitelistStatus) {
      delete submitValue.white;
    }
    let arr = JSON.parse(JSON.stringify(submitValue.desensitization));
    let desensitization = {};
    if (!submitValue.state.informationStatus) {
      delete submitValue.desensitization;
    } else {
      // 信息脱敏数据处理
      for (let i = 0; i < arr.length; i++) {
        desensitization[arr[i].filed] = arr[i].status;
      }
      submitValue.desensitization = desensitization;
    }

    // 兜底逻辑：确保包含第一步的所有字段
    const step0Data = store.state.addTeamDraft.step0 || {};
    const enhancedCreateUtils = {
      // 确保包含第一步的所有字段
      ...step0Data,
      // 保留当前 createUtils 中的字段
      ...submitValue.createUtils,
      // 确保关键字段不被覆盖
      cname: submitValue.createUtils?.cname || step0Data.cname,
      contact: submitValue.createUtils?.contact || step0Data.contact,
      account: submitValue.createUtils?.account || step0Data.account,
      teamLevelType: submitValue.createUtils?.teamLevelType || step0Data.teamLevelType,
      category: submitValue.createUtils?.category || step0Data.category,
      teamType: submitValue.createUtils?.teamType || step0Data.teamType,
      machine: submitValue.createUtils?.machine || step0Data.machine,
      numbers: submitValue.createUtils?.numbers || step0Data.numbers,
      email: submitValue.createUtils?.email || step0Data.email,
      cooperation: submitValue.createUtils?.cooperation || step0Data.cooperation,
      commissionRatio: submitValue.createUtils?.commissionRatio || step0Data.commissionRatio,
      companyContactName: submitValue.createUtils?.companyContactName || step0Data.companyContactName,
      describes: submitValue.createUtils?.describes || step0Data.describes,
      lettersPermission: submitValue.createUtils?.lettersPermission || step0Data.lettersPermission,
      outsideAddress: submitValue.createUtils?.outsideAddress || step0Data.outsideAddress,
      longitudeAtitudeStart: submitValue.createUtils?.longitudeAtitudeStart || step0Data.longitudeAtitudeStart || "116.404,39.915",
      
      // LawyerInfo 字段 - 仅当发函权限启用时
      ...(submitValue.createUtils?.lettersPermission === 0 ? {
        lawyerContactPhone: submitValue.createUtils?.lawyerContactPhone || step0Data.lawyerContactPhone,
        enterpriseLandline: submitValue.createUtils?.enterpriseLandline || step0Data.enterpriseLandline,
        enterpriseMobile: submitValue.createUtils?.enterpriseMobile || step0Data.enterpriseMobile,
        enterpriseEmail: submitValue.createUtils?.enterpriseEmail || step0Data.enterpriseEmail,
      } : {}),
      
      // 其他业务数据
      ...(!submitForm.value.skippedSteps.step1
        ? { teamContract: extractTeamContract() }
        : {}),
      ...(!submitForm.value.skippedSteps.step2
        ? { teamDeposit: extractTeamDeposit() }
        : {}),
      teamAttachments: buildTeamAttachments(),
    };
    if (
      Object.prototype.toString.call(enhancedCreateUtils.teamContract) === "[object Object]" &&
      Object.keys(enhancedCreateUtils.teamContract).length === 0
    ) {
      delete enhancedCreateUtils.teamContract;
    }

    const payload = {
      companyContactName: enhancedCreateUtils.companyContactName,
      createUtils: enhancedCreateUtils,
      labels: submitValue.labels || [],
      state: submitValue.state || {},
      ...(submitValue.white ? { white: submitValue.white } : {}),
      ...(submitValue.desensitization
        ? { desensitization: submitValue.desensitization }
        : {}),
    };

    createTeam(payload)
      .then((res) => {
        const latestAccount =
          res?.data?.account ||
          res?.data?.createUtils?.account ||
          res?.data?.create?.account;
        if (latestAccount) {
          submitForm.value.createUtils.account = latestAccount;
        }
        stepActive.value++;
        subloading.value = false;
        clearDraft(false);
      })
      .catch((err) => {
        subloading.value = false;
      });
  }
}

// 提取团队合同数据
function extractTeamContract() {
  // 如果第二步被跳过，返回空对象
  if (submitForm.value.skippedSteps.step1) {
    return {};
  }
  
  const contractData = store.state.addTeamDraft.step1 || {};
  // contractInfo.vue 中合同附件字段名为 teamAttachments
  const { cname, teamAttachments, ...teamContract } = contractData;
  if (teamContract.contractTerm) {
    teamContract.contractTerm = Number(teamContract.contractTerm);
  }
  return teamContract;
}

// 提取团队保证金数据
function extractTeamDeposit() {
  // 如果第三步被跳过，返回空对象
  if (submitForm.value.skippedSteps.step2) {
    return {};
  }
  
  const depositData = store.state.addTeamDraft.step2 || {};
  // 处理 needDeposit 值转换
  const docNeedDeposit = depositData.needDeposit === 0 ? 1 : 0;
  const teamDeposit = {
    needDeposit: docNeedDeposit,
    remark: String(depositData.remark ?? depositData.notes ?? "").trim(),
  };
  
  if (docNeedDeposit === 1) {
    Object.assign(teamDeposit, {
      changeSubject: depositData.changeSubject,
      requiredAmount: depositData.requiredAmount,
      actualAmount: depositData.actualAmount,
      paySubject: depositData.paySubject,
      payMethod: depositData.payMethod,
      payTime: depositData.payTime,
      needReceipt: depositData.needReceipt,
      receiptProcessTime: depositData.receiptProcessTime,
      receivedClearance: depositData.receivedClearance,
      clearanceReceiveTime: depositData.clearanceReceiveTime
    });
  }
  
  return teamDeposit;
}

// 构建团队附件数据
// CustomUpload 上传回填字段在不同版本/时序下可能不一致：
// - 有的直接带 fileUrl/url
// - 有的把上传结果放在 file.response.data.url
// 保存时统一兜底，避免 fileUrl 为空导致附件无法提交
const getFileUrl = (file) =>
  file?.fileUrl ||
  file?.url ||
  file?.response?.data?.url ||
  file?.response?.url ||
  "";
const getFileName = (file) =>
  file?.fileName ||
  file?.name ||
  file?.response?.data?.originalFilename ||
  file?.response?.data?.fileName ||
  file?.response?.data?.name ||
  "";

function buildTeamAttachments() {
  const attachments = [];
  
  // 第一步：基本信息附件 (fileType: 1)
  const basicAttachments = (submitForm.value.teamAttachments || [])
    .map((file) => ({
      fileType: 1,
      fileName: getFileName(file),
      fileUrl: getFileUrl(file),
    }));
  attachments.push(...basicAttachments);

  // 合同附件 (fileType: 2)
  const contractAttachments = (store.state.addTeamDraft.step1?.teamAttachments || [])
    .map((file) => ({
      fileType: 2,
      fileName: getFileName(file),
      fileUrl: getFileUrl(file),
    }));
  attachments.push(...contractAttachments);
  
  // 第三步：保证金附件 (fileType: 3,4,5)
  const depositAttachments = extractDepositAttachments();
  attachments.push(...depositAttachments);
  
  return attachments.filter((item) => item.fileName && item.fileUrl);
}

// 提取保证金附件数据
function extractDepositAttachments() {
  const attachments = [];
  const depositForm = depositInfoRef.value?.getForm?.() || store.state.addTeamDraft.step2 || {};

  (depositForm.depositVoucherFiles || []).forEach((file) => {
    attachments.push({
      fileType: 3,
      fileName: getFileName(file),
      fileUrl: getFileUrl(file),
    });
  });

  (depositForm.depositReceiptFiles || []).forEach((file) => {
    attachments.push({
      fileType: 4,
      fileName: getFileName(file),
      fileUrl: getFileUrl(file),
    });
  });

  const reportingAttachment =
    depositForm.reportingAttachment || depositForm.depositRefundVoucherFiles || [];
  reportingAttachment.forEach((file) => {
    attachments.push({
      fileType: 5,
      fileName: getFileName(file),
      fileUrl: getFileUrl(file),
    });
  });
  
  return attachments.filter((item) => item.fileName && item.fileUrl);
}

// 跳过：仅在第 2/第 3 步允许跳过，直接进入下一步（不校验当前步骤的值）
function skipStep() {
  if (stepActive.value === 1) {
    // 第二步跳过：不保存合同信息，直接进入第三步
    submitForm.value.skippedSteps.step1 = true;  // 记录跳过状态
    
    const cname =
      store.state.addTeamDraft.step0?.cname ??
      submitForm.value.createUtils?.cname ??
      submitForm.value.createUtils?.teamName;
    
    // 只保留机构名称，不处理当前步骤的其他值
    submitForm.value.createUtils = {
      ...submitForm.value.createUtils,
      cname,
      teamName: cname,
    };
    
    // 为第三步设置机构名称
    depositInfoRef.value?.setForm?.({
      cname,
      teamName: cname,
    });
    
    stepActive.value++;
    return;
  }
  
  if (stepActive.value === 2) {
    // 第三步跳过：不保存保证金信息，直接进入第四步
    submitForm.value.skippedSteps.step2 = true;  // 记录跳过状态
    stepActive.value++;
  }
}
</script>

<style lang="scss" scoped>
.step-item {
  width: 70%;
  margin: 0 auto;
}
.step-item-last {
  text-align: center;
  margin: 32px auto 25px;
  .step-icon {
    width: 48px;
    height: 48px;
    display: flex;
    justify-content: space-around;
    align-items: center;
    margin: 0 auto;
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
    line-height: 20px;
    color: #888888;
  }
}
</style>
