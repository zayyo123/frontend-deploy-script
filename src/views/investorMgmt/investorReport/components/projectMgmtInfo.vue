<template>
  <div>
    <div class="money-list">
      <div v-for="(v, i) in listInfo" :key="i" class="money-item two-sided-layout">
        <div class="left" v-if="v.isLeft">
          <div class="circle-area">
            <svg-icon class="svg-icon" color="#fff" icon-class="user" @click.stop="click" />
          </div>
        </div>
        <div class="right" style="margin-right:15%;">
          <div class="top">{{ v.label }}</div>
          <div class="center">
            {{ v.isMoney ? formatAmountWithComma(aggregateData[v.prop1]) : aggregateData[v.prop1] }}</div>
          <div class="bottom">
            <span :class="`${getClass(aggregateData[v.prop2])} mr10`">
              {{ aggregateData[v.prop2] || 0 }}
            </span>同比上月
          </div>
        </div>
      </div>
    </div>
    <!-- <div class="cur-time">{{ getCurTime() }}</div> -->
    <el-table :loading="loading" :data="form?.monthlyDataList?.rows || []"
      :max-height="`${isDownload ? 'auto' : '350px'}`">
      <el-table-column align="center" prop="date" width="100" label="日期" />
      <el-table-column align="center" prop="assetPackageName" label="资产包名称" :formatter="row=>row.assetPackageName||'--'" />
      <el-table-column align="center" prop="timeOfDebtTransfer" width="140" label="债权转让时间" />
      <el-table-column align="center" prop="totalNumberOfDebtTransferAccounts" width="120" label="总债权转让户数">
        <template #default="{ row }">
          <div>
            <span v-if="!row.isFundsDto || !isEdit">
              {{ row.totalNumberOfDebtTransferAccounts || '--' }}
            </span>
            <InputNum v-else v-model="row.totalNumberOfDebtTransferAccounts" clearable placeholder="请输入总债权转让户数"
              @change="val => handleChangeInput(val, 'totalNumberOfDebtTransferAccounts')" :decimals="0"
              style="width:90%;" />
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" prop="numberOfOutstandingDebtTransferAccounts" width="160" label="未结清债权转让户数">
        <template #default="{ row }">
          <div>
            <span v-if="!row.isFundsDto || !isEdit">
              {{ row.numberOfOutstandingDebtTransferAccounts || '--' }}
            </span>
            <InputNum v-else v-model="row.numberOfOutstandingDebtTransferAccounts" :decimals="0" clearable
              placeholder="请输入未结清债权转让户数"
              @change="val => handleChangeInput(val, 'numberOfOutstandingDebtTransferAccounts')" style="width:90%;" />
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" prop="totalNumberOfDebtTransfers" width="120" label="总债权转让笔数">
        <template #default="{ row }">
          <div>
            <span v-if="!row.isFundsDto || !isEdit">
              {{ row.totalNumberOfDebtTransfers || '--' }}
            </span>
            <InputNum v-else v-model="row.totalNumberOfDebtTransfers" :decimals="0" clearable placeholder="请输入总债权转让笔数"
              @change="val => handleChangeInput(val, 'totalNumberOfDebtTransfers')" style="width:90%;" />
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" prop="numberOfOutstandingDebtTransfers" label="未结清债权转让笔数">
        <template #default="{ row }">
          <div>
            <span v-if="!row.isFundsDto || !isEdit">
              {{ row.numberOfOutstandingDebtTransfers || '--' }}
            </span>
            <InputNum v-else v-model="row.numberOfOutstandingDebtTransfers" :decimals="0" clearable
              placeholder="请输入未结清债权转让笔数" @change="val => handleChangeInput(val, 'numberOfOutstandingDebtTransfers')"
              style="width:90%;" />
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" prop="remainingPrincipalOfDebtTransfer" label="债权转让剩余本金（单位：元）">
        <template #default="{ row }">
          <div>
            <span v-if="!row.isFundsDto || !isEdit">
              {{ setNumberToFixed(row.remainingPrincipalOfDebtTransfer) }}
            </span>
            <InputNum v-else v-model="row.remainingPrincipalOfDebtTransfer" clearable placeholder="请输入债权转让剩余本金（单位：元）"
              @change="val => handleChangeInput(val, 'remainingPrincipalOfDebtTransfer')" style="width:90%;" />
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" prop="totalAmountOfDebtTransfer" label="债权转让总额（单位：元）">
        <template #default="{ row }">
          <div>
            <span v-if="!row.isFundsDto || !isEdit">
              {{ setNumberToFixed(row.totalAmountOfDebtTransfer) }}
            </span>
            <InputNum v-else v-model="row.totalAmountOfDebtTransfer" clearable placeholder="请输入债权转让总额（单位：元）"
              @change="val => handleChangeInput(val, 'totalAmountOfDebtTransfer')" style="width:90%;" />
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div class="text-right mt10 mb10" v-if="!isDownload">
      <el-button type="primary" v-if="isEdit" v-loading="loading" @click="submit">确认</el-button>
      <el-button type="primary" v-loading="loading" @click="updateCancel('取消')">
        {{ `${isEdit ? '取消' : '修改'}` }}
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { selectProjectManagementApi, updateProjectManagementApi } from '@/api/investorMgmt/investorReport';
import { setNumberToFixed, formatAmountWithComma } from '@/utils/common';

const { proxy } = getCurrentInstance()
const props = defineProps({
  queryParams: { type: Object, default: {} },
  isDownload: { type: Boolean, default: false }
})
const rangFiles = ["date"];
const loading = ref(false)
const isEdit = ref(false)
const form = ref({})
const aggregateData = ref({})
const fundsDtoInfo = ref({})  // 过渡期数据
const listInfo = ref([
  {
    label: '本月总债权转让户数',
    prop1: 'totalNumberOfDebtTransfersThisMonth',
    prop2: 'numberOfDebtHouseholdsTransfersProportion',
    isLeft: true
  },
  {
    label: '未结清债权转让户数',
    prop1: 'numberOfOutstandingDebtTransferAccounts',
    prop2: 'numberOfOutstandingDebtTransferProportion'
  },
  { label: '总债权转让笔数', prop1: 'totalNumberOfDebtTransfers', prop2: 'totalNumberOfDebtTransfersProportion' },
  { label: '未结清债权转让笔数', prop1: 'numberOfOutstandingTransfers', prop2: 'numberOfOutstandingTransfersProportion' },
  { label: '债权转让总额', prop1: 'totalAmountOfDebtTransfer', prop2: 'totalAmountOfDebtTransferProportion', isMoney: true },
  {
    label: '债权转让剩余本金',
    prop1: 'remainingPrincipalOfDebtTransfer',
    prop2: 'remainingPrincipalOfDebtTransferProportion', isMoney: true
  },
])
getList()

function getList() {
  const reqForm = proxy.addFieldsRange(props.queryParams, rangFiles)
  loading.value = true
  selectProjectManagementApi(reqForm).then(res => {
    form.value = res.data
    aggregateData.value = res.data.aggregateData
    let remainingPrincipalOfDebtTransfer = 0
    let totalAmountOfDebtTransfer = 0
    res.data?.monthlyDataList?.rows.forEach((v) => {
      remainingPrincipalOfDebtTransfer += v.remainingPrincipalOfDebtTransfer || 0
      totalAmountOfDebtTransfer += v.totalAmountOfDebtTransfer || 0
      if (v.date == '过渡期') {
        v.isFundsDto = true
        fundsDtoInfo.value = v
      }
    })
    const totalInfo = { serialNumber: '合计', remainingPrincipalOfDebtTransfer, totalAmountOfDebtTransfer, }
    form.value.monthlyDataList.rows = [...res.data?.monthlyDataList?.rows,]
  }).finally(() => loading.value = false)
}

function updateCancel(type) {
  isEdit.value = !isEdit.value
  if (type == '取消') {
    getList()
  }
}
function getClass(val) {
  if (val == null) return ''
  if (val.indexOf('-') > -1) {
    return 'green'
  } else {
    return 'red'
  }
}

function getCurTime() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

function handleChangeInput(val, filedName) {
  fundsDtoInfo.value[filedName] = val
}

// 确定修改
function submit() {
  const reqForm = { fundsDto: { ...JSON.parse(JSON.stringify(fundsDtoInfo.value)), date: '过渡期' }, ...props.queryParams }
  if (!reqForm.packageNameList || reqForm.packageNameList.length != 1) {
    proxy.$modal.msgWarning('请选择一个资产包！')
    return false
  }
  reqForm.projectManagementDto = {
    aggregateData: aggregateData.value,
    monthlyData: fundsDtoInfo.value,
  }
    loading.value =true
  updateProjectManagementApi(reqForm).then(res => {
    proxy.$modal.msgSuccess('操作成功！')
    getList()
    isEdit.value = false
    }).finally(()=>  loading.value =false)
}

defineExpose({ getList })
</script>


<style lang="scss" scoped>
.cur-time {
  color: #666;
  margin-bottom: 10px;
}

.money-list {
  display: flex;
  padding: 20px;
  border: 1px solid #f2f2f2;
  margin-bottom: 20px;

  .two-sided-layout {
    border-right: 1px solid #f2f2f2;
  }

  .money-item {
    flex: 1;
    padding: 0 20px;

    .top,
    .bottom {
      font-size: 12px;
      color: #999;
    }

    .center {
      font-size: 24px;
      margin: 5px 0;
    }

    .red,
    .green {
      &::before {
        position: absolute;
        content: '';
        left: -15px;
        width: 0;
        height: 0;
        transform: translateY(-50%);
        border: 5px solid transparent;
      }
    }

    .red {
      position: relative;
      color: red;

      &::before {
        top: 25%;
        border-bottom-color: red;
      }
    }

    .green {
      position: relative;
      color: green;

      &::before {
        top: 65%;
        border-top-color: green;
      }
    }
  }
}

.circle-area {
  padding: 15px;
  border-radius: 50%;
  background-color: #00b6f0;

  .svg-icon {
    width: 32px;
    height: 32px;
  }
}
</style>