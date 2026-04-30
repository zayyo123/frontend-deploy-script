<template>
  <div>
    <el-dialog title="编辑" v-model="open" @close="cancel">
      <el-row :gutter="20">
        <el-form :model="form" ref="formRef" :rules="rules" label-width="120px">
          <el-col :span="12">
            <el-form-item label="资产包名称" prop="packageName">
              <el-input v-model="form.packageName" placeholder="请输入资产包名称" maxlength="20" show-word-limit clearable
                style="width: 85%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="回款开户账号" prop="accountId">
              <el-select v-model="form.accountId" placeholder="请选择回款开户账号" clearable filterable :reserve-keyword="false"
                style="width: 85%">
                <el-option v-for="item in repayAccountList" :key="item.code" :label="item.info" :value="+item.code" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="el-form-item-label" label="收购成本:" prop="acquisitionCosts">
              <el-input placeholder="请输入" v-model="form.acquisitionCosts" style="width: 85%" type="number" />
              &nbsp;&nbsp;元
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="el-form-item-label" label="回款目标金额:" prop="targetAmount">
              <el-input placeholder="请输入" v-model="form.targetAmount" style="width: 85%" type="number" />
              &nbsp;&nbsp;元
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="回款目标周期:" prop="period">
              <div><el-date-picker v-model="form.period" type="daterange" start-placeholder="起止日期"
                  end-placeholder="截止日期" format="YYYY/MM/DD" value-format="YYYY-MM-DD" clearable style="width: 85%"
                  @change="handleChangeDatePicker" /></div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="el-form-item-label" label="费率:" prop="rate">
              <el-input placeholder="请输入" v-model="form.rate" type="number" style="width: 85%" />
              &nbsp;&nbsp;%
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="el-form-item-label" label="预期收益:" prop="expectedRevenue">
              <el-input placeholder="请输入" type="number" v-model="form.expectedRevenue" style="width: 85%" />
              &nbsp;&nbsp;元
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="el-form-item-label" label="收购日期:" prop="acquisitionDate">
              <el-date-picker v-model="form.acquisitionDate" type="date" style="width: 85%" value-format="YYYY-MM-DD"
                placeholder="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="交割日期:" prop="closingDate">
              <el-date-picker v-model="form.closingDate" type="date" style="width: 85%" value-format="YYYY-MM-DD"
                placeholder="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结清证明" prop="settleId">
              <el-select v-model="form.settleId" placeholder="请选择结清证明" clearable filterable :reserve-keyword="false"
                style="width: 85%" @change="chooseSettle">
                <el-option v-for="item in repaySettleList" :key="item.id" :label="item.templateName" :value="item.id" />
              </el-select>
              <el-button type="primary" class="ml10" :disabled="!form.settleId" link
                @click="templateDetails()">预览</el-button>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="el-form-item-label" label="入账清分账号:" prop="creditClearAccNo">
              <el-input placeholder="请输入"  v-model="form.creditClearAccNo" style="width: 85%" />
            </el-form-item>
          </el-col>
        </el-form>
      </el-row>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="loading" @click="submit">
            确 定
          </el-button>
          <el-button :loading="loading" @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
    <!-- 详情 -->
    <templateDetailsBox ref="templateDetailsBoxRef" />
  </div>
</template>
<script setup>
import { editCaseInfo, getAssetDetail, getRepayAccountList, getSettleList } from "@/api/assets/asset/asset";
import templateDetailsBox from "@/views/signature/signatureDocuments/page/templateDetails.vue";
const emit = defineEmits(["queryList"]);
const { proxy } = getCurrentInstance();

const open = ref(false);
const loading = ref(false);
const repayAccountList = ref([]);
const repaySettleList = ref([]);
const data = reactive({
  form: {
    id: undefined,
    acquisitionCosts: undefined,
    targetAmount: undefined,
    period: undefined,
    rate: undefined,
    expectedRevenue: undefined,
    creditClearAccNo:undefined,
    beginPeriod: undefined,
    endPeriod: undefined,
    acquisitionDate: undefined,
    packageName: undefined,
    accountId: undefined,
    closingDate: undefined,
    creditorAnnouncementDate: undefined,
    creditorAnnouncement: undefined,
    signingDate: undefined,
    protocolNumber: undefined,
    protocol: undefined,
  },
  rules: {
    closingDate: [
      { required: true, message: "请选择交割日期", trigger: "change" },
    ],
    packageName: [
      { required: true, message: "请输入资产包名称", trigger: "blur" },
    ],
  },
});
const { form, rules } = toRefs(data);

//获取回款账号
function getRepayAccount() {
  getRepayAccountList().then(res => {
    repayAccountList.value = res.data
  })
}
getRepayAccount();

//获取结清证明
function getrepaySettleList() {
  getSettleList().then(res => {
    repaySettleList.value = res.data
  })
}
getrepaySettleList();

// 选择日期
function handleChangeDatePicker(date) {
  if (Array.isArray(date) && date.length > 0) {
    form.value.beginPeriod = date[0];
    form.value.endPeriod = date[1];
  } else {
    form.value.beginPeriod = undefined
    form.value.endPeriod = undefined
  }

}

function submit() {
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      loading.value = true;
      // settle
      const req = JSON.parse(JSON.stringify(form.value));
      req.openAccount = repayAccountList.value.find(item => item.code == req.accountId)?.info
      editCaseInfo(req)
        .then((res) => {
          emit("queryList");
          cancel();
          proxy.$modal.msgSuccess("操作成功");
        })
        .catch((err) => {
          cancel();
          proxy.$modal.msgError(err.mssage);
        });
    }
  });
}

function cancel() {
  proxy.$refs["formRef"].resetFields();
  open.value = false;
  loading.value = false;
  form.value = {
    id: undefined,
    acquisitionCosts: undefined,
    targetAmount: undefined,
    period: undefined,
    rate: undefined,
    expectedRevenue: undefined,
    creditClearAccNo:undefined,
    beginPeriod: undefined,
    endPeriod: undefined,
    acquisitionDate: undefined,
    packageName: undefined,
    accountId: undefined,
    closingDate: undefined,
    creditorAnnouncementDate: undefined,
    creditorAnnouncement: undefined,
    signingDate: undefined,
    protocolNumber: undefined,
    protocol: undefined,
  }
}

//预览
function templateDetails() {
  proxy.$refs["templateDetailsBoxRef"].opendialog(form.value.settleId);
}

function chooseSettle(value) {
  form.value.settleName = repaySettleList.value.filter(item => item.id == value)[0].templateName || '';
}

// 打开弹窗
function opendialog(row) {

  getAssetDetail(row.id)
    .then((res) => {

      form.value = res.data;
      form.value.beginPeriod = res.data.beginPeriod;
      form.value.endPeriod = res.data.endPeriod;
      form.value.period = [res.data.beginPeriod, res.data.endPeriod];
      if (res.data.settleId) {
        form.value.settleId = parseInt(res.data.settleId);
      }
      open.value = true;
      proxy.$refs["formRef"].resetFields();
    })
    .catch((err) => {
      proxy.$modal.msgError(err.mssage);
    });

}

// 暴露方法给父组件调用
defineExpose({
  opendialog,
});
</script>
<style lang="scss" scoped>
.el-form {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
}

.el-form-item {
  font-weight: 700 !important;
}
</style>