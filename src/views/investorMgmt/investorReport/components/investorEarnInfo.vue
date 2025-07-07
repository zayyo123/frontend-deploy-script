<template>
  <div>
    <!-- <div class="cur-time">{{ getCurTime() }}</div> -->
    <el-table v-loading="loading" :data="dataList" :max-height="`${isDownload ? 'auto' : '350px'}`">
      <el-table-column align="center" prop="date" label="日期" />
      <el-table-column align="center" prop="packageName" label="资产包名称" :formatter="row=>row.packageName||'--'" />
      <el-table-column align="center" prop="redemptionOrder" label="兑付顺序" />
      <el-table-column align="center" prop="investorName" label="投资方名称" />
      <el-table-column align="center" prop="creditor" label="债权方" />
      <el-table-column align="center" prop="theAmountInvested" label="投资金额(单位：元)">
        <template #default="{ row }">
          <div>
            <span v-if="!isEdit">
              {{ setNumberToFixed(row.theAmountInvested) }}
            </span>
            <InputNum v-if="isEdit" v-model="row.theAmountInvested" clearable placeholder="请输入投资金额(单位：元)"
              style="width:90%;" />
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" label="已回收金额(单位：元)" prop="theAmountRecovered">
        <template #default="{ row }">
          <div>
            <span v-if="!isEdit">
              {{ setNumberToFixed(row.theAmountRecovered) }}
            </span>
            <InputNum v-if="isEdit" v-model="row.theAmountRecovered" clearable placeholder="请输入投资金额(单位：元)"
              style="width:90%;" />
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" prop="netIncome" label="扣除处置费用后收入 （单位：元）">
        <template #header>
          <div> 扣除处置费用后收入<br /> （单位：元） </div>
        </template>
                <template #default="{ row }">
                    <div>{{ setNumberToFixed(row.netIncome || 0) }}</div>
                </template>
      </el-table-column>
      <el-table-column align="center" prop="incomeShare" label="收入占比（收入/已回收金额）">
        <template #header>
          <div> 收入占比<br /> （（收入/已回收金额）） </div>
        </template>
         <template #default="{ row }">
                    <div>{{ row.incomeShare != null ? `${row.incomeShare.toFixed(3)}%` : '--' }}</div>
                </template>
      </el-table-column>
      <el-table-column align="center" prop="principalRecovery" label="当月本金回收率%" >
                <template #default="{ row }">
                    <div>{{ row.principalRecovery != null ? `${row.principalRecovery.toFixed(3)}%` : '--' }}</div>
                </template>
            </el-table-column>
      <el-table-column align="center" label="已实现收益(单位：元)" prop="realizedGains">
        <template #default="{ row }">
          <div>
            <span v-if="!isEdit">
              {{ setNumberToFixed(row.realizedGains) }} </span>
            <InputNum v-else v-model="row.realizedGains" clearable placeholder="请输入已实现收益(单位：元)" style="width:90%;" />
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" label="已收取管理费(单位：元)">
        <template #default="{ row }">
          <div>
            <span v-if="!isEdit">
              {{ setNumberToFixed(row.managementFee || 0) }}
            </span>
            <InputNum v-else v-model="row.managementFee" clearable placeholder="请输入已收取管理费(单位：元)" style="width:90%;" />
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
    <div class="two-sided-layout">
      <div class="progress-list" style="width:50%">
        <Progress class="mt20" v-for="(v, i) in progressList" :key="i" :info="v" />
      </div>
      <Pie style="width:50%" trigger yAxisUnit="%" :dataInfo="pieInfo" :key="pieInfo" title="各投资人投资回收占比"
        id="investorEarnInfo-pie" />
    </div>
  </div>
</template>

<script setup>
import { selectInvestorReturnsApi, updateInvestorReturnsApi } from '@/api/investorMgmt/investorReport';
import Pie from '../echarts/Pie';
import Line from '../echarts/Line';
import Progress from '../echarts/Progress';
import { colorArr } from '@/utils/color';
import { setNumberToFixed } from '@/utils/common';

const { proxy } = getCurrentInstance()
const props = defineProps({
  queryParams: { type: Object, default: {} },
  isDownload: { type: Boolean, default: false }
})
const rangFiles = ["date"];
const dataList = ref([])
const pieInfo = ref({})
const progressList = ref([])
const loading = ref(false)
const isEdit = ref(false)

// 确定修改
function submit() {
  const reqForm = { aggregateDataList: dataList.value, ...props.queryParams }
  if (!reqForm.packageNameList || reqForm.packageNameList.length != 1) {
    proxy.$modal.msgWarning('请选择一个资产包！')
    return false
  }
  loading.value = true
  updateInvestorReturnsApi(reqForm).then(res => {
    proxy.$modal.msgSuccess('操作成功！')
    getList()
    isEdit.value = false
  }).finally(() => loading.value = false)
}

function inputRestrict(val, formObj, filedName, len = 2, regType = 0) {
  const regTypeInfo = { 0: /[^(0-9.)]/g, 1: /[^0-9]/g }
  formObj[filedName] = val.replace(regTypeInfo[regType], '')
  const decimalsIndex = val.indexOf('.')
  if (decimalsIndex > -1) {
    const decimals = val.slice(decimalsIndex)
    if (decimals.length > 3) {
      formObj[filedName] = (+val).toFixed(len)
    }
  }
}

function updateCancel(type) {
  isEdit.value = !isEdit.value
  if (type == '取消') {
    getList()
  }
}
getList()

function getList() {
  const reqForm = proxy.addFieldsRange(props.queryParams, rangFiles)
  loading.value = true
  selectInvestorReturnsApi(reqForm).then(res => {
    dataList.value = res.data.aggregateDataList
    getDataPie(res.data.aggregateDataList)
    getDataProgress(res.data.aggregateDataList)
  }).finally(() => loading.value = false)
}

function getDataProgress(dataList) {
  const seriesObj = {}
  progressList.value = []
  dataList.forEach((v, i) => {
    if (Object.prototype.hasOwnProperty.call(seriesObj, v.investorName)) {
      seriesObj[v.investorName].theAmountInvested += v.theAmountInvested || 0
      seriesObj[v.investorName].theAmountRecovered += v.theAmountRecovered || 0
      seriesObj[v.investorName].realizedGains += v.realizedGains || 0
      seriesObj[v.investorName].managementFee += v.managementFee || 0
    } else {
      seriesObj[v.investorName] = {
        name: v.investorName,
        color: colorArr[i % colorArr.length],
        theAmountInvested: v.theAmountInvested || 0,
        theAmountRecovered: v.theAmountRecovered || 0,
        realizedGains: v.realizedGains || 0,
        managementFee: v.managementFee || 0,
      }
    }
  })
  for (const key in seriesObj) {
    if (Object.prototype.hasOwnProperty.call(seriesObj, key)) {
      progressList.value.push(seriesObj[key])
    }
  }
}

function getDataPie(dataList) {
  const xAxisData = []
  const seriesData = []
  const legendData = []
  const seriesObj = {}
  let totalRecover = 0
  dataList.forEach((v, i) => {
    const theAmountRecovered = v.theAmountRecovered || 0
    totalRecover += theAmountRecovered
    if (Object.prototype.hasOwnProperty.call(seriesObj, v.investorName)) {
      seriesObj[v.investorName].num += (theAmountRecovered)
    } else {
      seriesObj[v.investorName] = {
        num: (theAmountRecovered),
        itemStyleColor: colorArr[i % colorArr.length]
      }
    }
  })
  for (const key in seriesObj) {
    if (Object.prototype.hasOwnProperty.call(seriesObj, key)) {
      seriesData.push({
        value: ((seriesObj[key].num / (totalRecover || 1)) * 100).toFixed(2),
        name: key,
        itemStyle: { color: seriesObj[key].itemStyleColor }
      })
    }
  }

  pieInfo.value = { xAxisData, seriesData, legendData }
}

function getCurTime() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

defineExpose({ getList })
</script>


<style lang="scss" scoped>
.progress-list {
  max-height: 530px;
  overflow: auto;
}
</style>