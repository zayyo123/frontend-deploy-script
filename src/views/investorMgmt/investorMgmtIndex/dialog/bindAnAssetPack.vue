<template>
  <el-dialog title="绑定资产包" v-model="open" width="850px" :before-close="cancel" append-to-body>
    <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
      <el-form-item label="已选人员" prop="userId">
        <el-select v-model="form.userId" placeholder="请输入或选择资产包名称" clearable filterable :reserve-keyword="false"
          multiple style="width: 90%">
          <el-option v-for="item in personnel" :key="item.userId" :label="`${item.nickName}(${item.employeeId})`"
            :value="item.userId" />
        </el-select>
      </el-form-item>
      <el-form-item label="选择资产包" prop="packageNameList">
        <SelectBox ref="SelectBoxRef" v-model:selectOptions="packageNameOptions"
          v-model:selectedArr="form.packageNameList" style="width:90%" />
      </el-form-item>
      <el-form-item label="投资开始日期" v-if="packageListShow.length">
        <div class="package-list" style="width: 90%">
          <div class="package-item" v-for="v in packageListShow" :key="v">
            <Tooltip :content="`${v.packageName}`" :length="20" />
            <el-date-picker style="width: 100%;" class="ml20" v-model="v.date" placeholder="请选择投资日期"
              value-format="YYYY-MM-DD" type="date" />
          </div>
        </div>
      </el-form-item>
      <el-form-item label="报表显示" prop="reportList">
        <el-row :gutter="24">
          <el-col v-for="v in reportList" :key="v" :span="8">
            <el-checkbox-group v-model="form.reportList">
              <el-checkbox :label="v.label" :value="v.label">{{ v.label }}</el-checkbox>
            </el-checkbox-group>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item label="授权案件详情" prop="authorizationDetails">
        <el-radio-group v-model="form.authorizationDetails">
          <el-radio v-for="(v, i) in isNoEnum" :key="i" :name="v" :label="v">{{ v }}</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class=" dialog-footer">
        <el-button type="primary" :loading="loading" @click="submit">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { gitManageList, updateInvestorConfig, getAssetBatchNumsByIdApi } from "@/api/investorMgmt/investorMgmtIndex";
import SelectBox from '../components/selectBox';
import { getDictRedemptionOrderApi } from "@/api/options";
import { isNoEnum } from "@/utils/enum";
const emit = defineEmits(["parentgetList"]);
const { proxy } = getCurrentInstance();
const open = ref(false);
const loading = ref(false);
const data = reactive({
  form: {
    packageNameList: []
  },
  rules: {
    userId: [{ required: true, message: '请选择人员', trigger: 'change' }],
    reportList: [{ required: true, message: '请选择报表', trigger: 'blur' }],
    packageNameList: [{ required: true, message: '请选择资产包', trigger: 'blur' }],
    authorizationDetails: [{ required: true, message: '请选择授权案件详情', trigger: 'blur' }],
  }
})
const { form, rules } = toRefs(data);
const reportList = ref([
  {
    label: '批次回收率情况表 ',
    prop: 'batchRecoveryRateDto',
    children: ['本月初委案笔数', '本月初委案户数', '剩余本金（单位：元）', '本月委案笔数', '本月委案户数', '委案本金比例', '本月回款额（单位：元）', '本月委案本金回收率', '本月目标（单位：元）', '本月目标达成率']
  },
  {
    label: '处置回款额表 ',
    prop: 'disposalOfRecoveredFundsDto',
    children: ['日期', '当月实际入账金额(单位：元)', '当月实际结算金额(单位：元)', '当月未归属金额(单位：元)', '本金回收率%']
  },
  {
    label: '项目经营表 ',
    prop: 'projectManagementDto',
    children: ['日期', '资产包名称', '债权转让时间', '总债权转让户数', '未结清债权转让户数', '总债权转让笔数', '未结清债权转让笔数', '债权转让剩余本金（单位：元）', '债权转让总额（单位：元）']
  },
  {
    label: '各处置方式回收数据表',
    prop: 'variousDisposalMethodsDto',
    children: ['日期', '当月实际结算金额(单位：元)', '催收调解回款额(单位：元)', '催收调解回款额占比%', '诉讼回款额(单位：元)', '诉讼回款额占比%', '仲裁回款额(单位：元)', '仲裁回款额占比%']
  },
  {
    label: '投资人收益表',
    prop: 'investorReturnsDto',
    children: ['日期', '资产包名称', '兑付顺序', '投资方名称', '投资金额(单位：元)', '已回收金额(单位：元)', '已实现收益(单位：元)', '已收取管理费(单位：元)']
  },
  {
    label: 'AMC相关费用表',
    prop: 'amcRelatedExpensesDto',
    children: ['日期', '资产包名称', '当月AMC管理费结算金额(单位：元)', '管理费点值%', '当月AMC资金收益结算金额(单位：元)', '资金收益点值%']
  },
  {
    label: '处置费用表',
    prop: 'disposalCostsDto',
    children: ['日期', '资产包名称', '实际结算金额(单位：元)', '处置费用结算金额(单位：元)', '处置费点值%', '官费(单位：元)']
  },
])
const personnel = ref([])
const priorityOption = ref([])
const packageNameOptions = ref([])

//打开弹窗
function opendialog(selectList) {
  reset()
  open.value = true
  personnel.value = selectList
  form.value.userId = selectList.map(item => item.userId);
  getAssetBatchNumsByIdFun({ userId: form.value.userId[0] })
  proxy.$refs['SelectBoxRef']?.setSelectedList([])
  getInvestorConfigList().then(() => {
    if (selectList.length == 1) {
      let packageNameListStr = ''
      let assetRedemptionOrderStr = ''
      selectList.forEach((v, i) => {
        if (i == 0) {
          packageNameListStr = v.assetBatchNums || ''
          assetRedemptionOrderStr = v.assetRedemptionOrder || ''
        } else {
          packageNameListStr += `,${v.assetBatchNums}`
          assetRedemptionOrderStr += `,${v.assetRedemptionOrder}`
        }
      })
      const assetRedemptionOrderList = assetRedemptionOrderStr.split(',')
      let packageNameList = packageNameListStr.split(',')
      form.value.packageNameList = packageNameList
      packageNameList.forEach((v1, i1) => {
        const packageNameInfo = packageNameOptions.value.find(v2 => v2.batchNum == v1)
        if (packageNameInfo) {
          packageNameInfo.radio = assetRedemptionOrderList[i1]
        }
      })
      const newPackageNameList = []
      packageNameOptions.value.forEach(v => {
        if (packageNameList.includes(v.batchNum)) {
          v.disabled = true
          newPackageNameList.push(v.batchNum)
        }
      })
      proxy.$refs['SelectBoxRef']?.setSelectedList(newPackageNameList)
    }
  })
}

// 获取详情
function getAssetBatchNumsByIdFun(data) {
  getAssetBatchNumsByIdApi(data).then(res => {
    console.log(1111111111, res);

  })
}

// 获取资产包
function getInvestorConfigList() {
  return new Promise((resolve) => {
    gitManageList().then((res) => {
      packageNameOptions.value = res.rows.map(v => ({ ...v, radioOption: priorityOption.value }))
      resolve()
    })
  })

}

//提交
function submit() {

  // 过滤出在 list1 中存在的 batchNum，并构建新的数组
  const filteredList1 = packageNameOptions.value.filter(item => form.value.packageNameList.includes(item.batchNum));
  // 拼接 packageName 和 batchNum，并用逗号分隔
  const result = filteredList1.map(item => `${item.packageName}(${item.batchNum})`).join(', ');
  // 拼接 packageName 和 batchNum，并用逗号分隔
  const assetRedemptionOrder = String(filteredList1.map(item => item.radio));

  const req = {
    userIds: form.value.userId,
    assetBatchNumsList: form.value.packageNameList,
    assetBatchNames: result,
    assetRedemptionOrder
  }

  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      loading.value = true;
      updateInvestorConfig(req).then(() => {
        emit("parentgetList");
        proxy.$modal.msgSuccess("操作成功");
      }).finally((err) => {
        cancel();
        loading.value = false;
      });
    }
  });
}
getDictRedemptionOrderFun()
function getDictRedemptionOrderFun() {
  getDictRedemptionOrderApi().then(res => {
    priorityOption.value = res.data
  })
}

//重置
function reset() {
  form.value = {
    userId: undefined,
    entrustMoneyId: undefined,
    packageNameList: []
  }
  proxy.resetForm('formRef');
}

//取消
function cancel() {
  reset()
  open.value = false
}
const packageListShow = computed(() => packageNameOptions.value.filter(v => form.value.packageNameList.includes(v.batchNum)))
defineExpose({
  opendialog
})
</script>

<style scoped lang="scss">
.package-list {
  padding: 0 20px 0 0;
  max-height: 450px;
  overflow: auto;

  .package-item {
    display: grid;
    align-items: center;
    grid-template-columns: 3fr 2fr;
  }
}
</style>