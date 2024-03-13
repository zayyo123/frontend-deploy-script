<template>
  <div>
    <el-dialog title="编辑" v-model="open" @close="cancel">
      <el-row :gutter="20">
        <el-form :model="form" ref="formRef" :rules="rules" label-width="120px">
          <el-col :span="12">
            <el-form-item label="资产包名称" prop="packageName">
              <el-input v-model="form.packageName" placeholder="请输入资产包名称" maxlength="20" show-word-limit clearable
                style="width: 90%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="回款开户账号" prop="accountId">
              <el-select v-model="form.accountId" placeholder="请选择回款开户账号" clearable filterable :reserve-keyword="false"
                style="width: 90%">
                <el-option v-for="item in repayAccountList" :key="item.code" :label="item.info" :value="+item.code" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="el-form-item-label" label="收购成本:" prop="acquisitionCosts">
              <el-input placeholder="请输入" v-model="form.acquisitionCosts" style="width: 90%" type="number" />
              &nbsp;&nbsp;元
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="el-form-item-label" label="回款目标金额:" prop="targetAmount">
              <el-input placeholder="请输入" v-model="form.targetAmount" style="width: 90%" type="number" />
              &nbsp;&nbsp;元
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="回款目标周期:" prop="period" style="width: 92%">
              <el-date-picker v-model="form.period" type="daterange" start-placeholder="起止日期" end-placeholder="截止日期"
                format="YYYY/MM/DD" value-format="YYYY-MM-DD" clearable @change="handleChangeDatePicker" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="el-form-item-label" label="费率:" prop="rate">
              <el-input placeholder="请输入" v-model="form.rate" type="number" style="width: 90%" />
              &nbsp;&nbsp;%
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="el-form-item-label" label="预期收益:" prop="expectedRevenue">
              <el-input placeholder="请输入" type="number" v-model="form.expectedRevenue" style="width: 90%" />
              &nbsp;&nbsp;元
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="el-form-item-label" label="收购日期:" prop="acquisitionDate">
              <el-date-picker v-model="form.acquisitionDate" type="date" style="width: 90%" value-format="YYYY-MM-DD"
                placeholder="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="交割日期:" prop="closingDate">
              <el-date-picker v-model="form.closingDate" type="date" style="width: 90%" value-format="YYYY-MM-DD"
                placeholder="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="债权公告日:" prop="creditorAnnouncementDate">
              <el-date-picker v-model="form.creditorAnnouncementDate" type="date" style="width: 90%"
                value-format="YYYY-MM-DD" placeholder="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="债权公告:" prop="creditorAnnouncement">
              <el-input v-model="form.creditorAnnouncement" placeholder="请输入债权公告链接地址" style="width: 91%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="签订日:" prop="signingDate">
              <el-date-picker v-model="form.signingDate" type="date" style="width: 90%" value-format="YYYY-MM-DD"
                placeholder="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="协议编号:" prop="protocolNumber">
              <el-input v-model="form.protocolNumber" placeholder="请输入协议编号" style="width: 90%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="协议名称:" prop="protocol">
              <el-input v-model="form.protocol" placeholder="请输入协议名称" style="width: 90%" />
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
  </div>
</template>
<script setup>
import { editCaseInfo, getAssetDetail, getRepayAccountList } from "@/api/assets/asset/asset";
import { getCurrentInstance, reactive, toRefs } from "vue";
const emit = defineEmits(["queryList"]);
const { proxy } = getCurrentInstance();

const open = ref(false);
const loading = ref(false);
const repayAccountList = ref([]);
const data = reactive({
  form: {
    id: undefined,
    acquisitionCosts: undefined,
    targetAmount: undefined,
    period: undefined,
    rate: undefined,
    expectedRevenue: undefined,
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
    // acquisitionCosts: [
    //   { required: true, message: "请输入收购成本", trigger: "blur" },
    //   {
    //     pattern: /^([0-9]+)?(\.[0-9]{1,4})?$/,
    //     message: "小数点后面只能输入四位",
    //     trigger: "blur",
    //   },
    // ],
    // targetAmount: [
    //   { required: true, message: "请输入回款目标金额", trigger: "blur" },
    //   {
    //     pattern: /^([0-9]+)?(\.[0-9]{1,4})?$/,
    //     message: "小数点后面只能输入四位",
    //     trigger: "blur",
    //   },
    // ],
    // period: [
    //   { required: true, message: "请选择回款目标周期", trigger: "blur" },
    // ],
    // rate: [
    //   { required: true, message: "请输入费率", trigger: "blur" },
    //   {
    //     pattern:
    //       /^[0-9]([0-9])?(\.[0-9]{1,2})?$|^0+[0-9]([0-9])?(\.[0-9]{1,2})?$|100$/,
    //     message: "请输入 1 ~ 100 之内，小数点后面只能输入两位",
    //     trigger: "blur",
    //   },
    // ],
    // expectedRevenue: [
    //   { required: true, message: "请输入预期收益", trigger: "blur" },
    //   {
    //     pattern: /^([0-9]+)?(\.[0-9]{1,4})?$/,
    //     message: "小数点后面只能输入四位",
    //     trigger: "blur",
    //   },
    // ],
    closingDate: [
      { required: true, message: proxy.pleaseSelect('交割日期'), trigger: "change" },
    ],
    packageName: [
      { required: true, message: proxy.pleaseInput('资产包名称'), trigger: "blur" },
    ],
    accountId: [
      { required: true, message: proxy.pleaseSelect('回款开户账号'), trigger: "blur" },
    ],
  },
});
const { form, rules } = toRefs(data);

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
      const req = JSON.parse(JSON.stringify(form.value));
      req.openAccount = repayAccountList.value.find(item => item.code == req.accountId)?.info
      editCaseInfo(JSON.parse(JSON.stringify(req)))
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


//获取回款账号
function getRepayAccount() {
  getRepayAccountList().then(res => {
    repayAccountList.value = res.data
  })
}
getRepayAccount();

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

// 打开弹窗
function opendialog(row) {
  getAssetDetail(row.id)
    .then((res) => {
      form.value = res.data;
      form.value.beginPeriod = res.data.beginPeriod;
      form.value.endPeriod = res.data.endPeriod;
      form.value.period = [res.data.beginPeriod, res.data.endPeriod];
      open.value = true;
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