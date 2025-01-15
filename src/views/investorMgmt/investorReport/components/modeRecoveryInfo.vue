<template>
  <div>
    <el-table v-loading="loading" :data="dataList" :max-height="`${isDownload ? 'auto' : '350px'}`">
      <el-table-column align="center" prop="date" width="140" label="日期"/>
      <el-table-column align="center" prop="theAmountCredited" label="当月实际入账金额(单位：元)">
        <template #default="{ row }">
          <div>
            <span v-if="!row.isFundsDto || !isEdit">
              {{ row.theAmountCredited != null ? setNumberToFixed(row.theAmountCredited || 0) : '' }}
            </span>
            <InputNum v-if="row.isFundsDto && isEdit" v-model="row.theAmountCredited" clearable
                      placeholder="请输入当月实际入账金额(单位：元)"
                      @change="val => handleChangeInput(val, 'theAmountCredited')" style="width:90%;"/>
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" prop="collectionAndMediation" label="催收调解回款额(单位：元)">
        <template #default="{ row }">
          <div>
            <span v-if="!row.isFundsDto || !isEdit">
              {{ row.collectionAndMediation != null ? setNumberToFixed(row.collectionAndMediation || 0) : '' }}
            </span>
            <InputNum v-if="row.isFundsDto && isEdit" v-model="row.collectionAndMediation" clearable
                      placeholder="请输入当月实际入账金额(单位：元)"
                      @change="val => handleChangeInput(val, 'collectionAndMediation')" style="width:90%;"/>
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" prop="collectionAndMediationRate" label="催收调解回款额占比%"
                       :formatter="row => formatPercent(row.collectionAndMediationRate)"/>
      <el-table-column align="center" prop="lawsuitRecovered" label="诉讼回款额(单位：元)">
        <template #default="{ row }">
          <div>
            <span v-if="!row.isFundsDto || !isEdit">
              {{ row.lawsuitRecovered != null ? setNumberToFixed(row.lawsuitRecovered || 0) : '' }}
            </span>
            <InputNum v-if="row.isFundsDto && isEdit" v-model="row.lawsuitRecovered" clearable
                      placeholder="请输入当月实际入账金额(单位：元)"
                      @change="val => handleChangeInput(val, 'lawsuitRecovered')" style="width:90%;"/>
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" prop="lawsuitRecoveredRate" label="诉讼回款额占比%"
                       :formatter="row => formatPercent(row.lawsuitRecoveredRate)"/>
      <el-table-column align="center" prop="arbitrationProceeds" label="仲裁回款额(单位：元)">
        <template #default="{ row }">
          <div>
            <span v-if="!row.isFundsDto || !isEdit">
              {{ row.arbitrationProceeds != null ? setNumberToFixed(row.arbitrationProceeds || 0) : '' }}
            </span>
            <InputNum v-if="row.isFundsDto && isEdit" v-model="row.arbitrationProceeds" clearable
                      placeholder="请输入当月实际入账金额(单位：元)"
                      @change="val => handleChangeInput(val, 'arbitrationProceeds')" style="width:90%;"/>
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" prop="arbitrationProceedsRate" label="仲裁回款额占比%"
                       :formatter="row => formatPercent(row.arbitrationProceedsRate)"/>
    </el-table>
    <div class="text-right mt10 mb10" v-if="!isDownload">
      <el-button type="primary" v-if="isEdit" v-loading="loading" @click="submit">确认</el-button>
      <el-button type="primary" v-loading="loading" @click="isEdit = !isEdit">
        {{ `${isEdit ? '取消' : '修改'}` }}
      </el-button>
    </div>
    <div class="tip-msg">催收调解回款额占比＝催收调解回款/当月实际入账金额 诉讼回款额占比=诉讼回款额/当月实际入账金额
      仲裁回款额占比=仲裁回款额/当月实际入账金额
    </div>
    <!-- <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize" @pagination="getList" /> -->
    <div class="two-sided-layout">
      <Bar style="width:50%;" title="各处置方式回款额" :dataInfo="barInfo" :key="barInfo" id="modeRecoveryInfo-bar"/>
      <Pie style="width:50%;" title="当前月处置方式回款额占比" yAxisUnit="%" :dataInfo="pieInfo" :key="pieInfo"
           id="modeRecoveryInfo-pie"/>
    </div>
  </div>
</template>

<script setup>
import {selectVariousDisposalApi} from '@/api/investorMgmt/investorReport';
import Bar from '../echarts/Bar';
import Pie from '../echarts/Pie';
import {setNumberToFixed} from '@/utils/common';

const {proxy} = getCurrentInstance()
const props = defineProps({
  queryParams: {type: Object, default: {}},
  isDownload: {type: Boolean, default: false}
})
const barInfo = ref({})
const pieInfo = ref({})
const rangFiles = ["date"];
const dataList = ref([])
const loading = ref(false)
const aggregateData = ref({})
const fundsDtoInfo = ref({})  // 过渡期数据
getList()

function getList() {
  const reqForm = proxy.addFieldsRange(props.queryParams, rangFiles)
  loading.value = true
  selectVariousDisposalApi(reqForm).then(res => {
    dataList.value = res.data.methodsDtoList
    let theAmountCredited = 0
    let collectionAndMediation = 0
    let lawsuitRecovered = 0
    let arbitrationProceeds = 0
    let principalRecoveryRate = 0
    res.data.methodsDtoList.forEach((v) => {
      theAmountCredited += v.theAmountCredited || 0
      collectionAndMediation += v.collectionAndMediation || 0
      principalRecoveryRate += v.principalRecoveryRate || 0
      lawsuitRecovered += v.lawsuitRecovered || 0
      arbitrationProceeds += v.arbitrationProceeds || 0
      if (v.date == '过渡期') {
        v.isFundsDto = true
        fundsDtoInfo.value = v
      }
    })
    const totalInfo = {
      date: '合计',
      theAmountRecovered,
      theAmountCredited,
      lawsuitRecovered,
      arbitrationProceeds,
      collectionAndMediation,
      principalRecoveryRate,
    }
    dataList.value = [...res.data.methodsDtoList, totalInfo]
    getDataBar(res.data.monthList)
    getDataPie(res.data.methodsDtoList)
  }).finally(() => loading.value = false)
}

function handleChangeInput(val, filedName) {
  fundsDtoInfo.value[filedName] = val
}

function submit() {
  const reqForm = {fundsDto: {...JSON.parse(JSON.stringify(fundsDtoInfo.value)), date: '过渡期'}, ...props.queryParams}
  if (!reqForm.packageNameList || reqForm.packageNameList.length != 1) {
    proxy.$modal.msgWarning('请选择一个资产包！')
    return false
  }
  reqForm.fundsDto.principalRecoveryRate = ((+reqForm.fundsDto.theAmountRecovered || 0) / (+reqForm.fundsDto.residualPrincipal || 1)).toFixed(2)
  updateDisposalRecoveredApi(reqForm).then(res => {
    proxy.$modal.msgSuccess('操作成功！')
    getList()
  })
}

function getDataPie(dataList) {
  const xAxisData = []
  const seriesData = []
  const legendData = ['催收调解回款额', '诉讼回款额', '仲裁回款额']
  const seriesObj = {
    '催收调解回款额': 0,
    '诉讼回款额': 0,
    '仲裁回款额': 0,
  }
  let totalNum = 0
  dataList.forEach(v => {
    const collectionAndMediationRate = v.collectionAndMediationRate || 0
    const lawsuitRecoveredRate = v.lawsuitRecoveredRate || 0
    const arbitrationProceedsRate = v.arbitrationProceedsRate || 0
    totalNum += (collectionAndMediationRate + lawsuitRecoveredRate + arbitrationProceedsRate)
    seriesObj['催收调解回款额'] = collectionAndMediationRate
    seriesObj['诉讼回款额'] = lawsuitRecoveredRate
    seriesObj['仲裁回款额'] = arbitrationProceedsRate
  })
  for (const key in seriesObj) {
    if (Object.prototype.hasOwnProperty.call(seriesObj, key)) {
      seriesData.push({value: (seriesObj[key]).toFixed(2), name: key})
    }
  }
  pieInfo.value = {xAxisData, seriesData, legendData}
}

// 获取柱状图数据
function getDataBar(dataList) {
  const xAxisData = []
  const seriesData = []
  const legendData = ['催收调解回款额', '诉讼回款额', '仲裁回款额']
  const seriesObj = {
    '催收调解回款额': {
      name: '催收调解回款额',
      type: 'bar',
      itemStyle: {color: '#bcddff'},
      data: []
    },
    '诉讼回款额': {
      name: '诉讼回款额',
      type: 'bar',
      itemStyle: {color: '#72b7ff'},
      data: []
    },
    '仲裁回款额': {
      name: '仲裁回款额',
      type: 'bar',
      itemStyle: {color: '#facd91'},
      data: []
    },
  }
  let maxValue = 0
  let minValue = 0
  dataList.forEach((v, i) => {
    xAxisData.push(v.date)
    const collectionAndMediation = v.collectionAndMediation || 0
    const lawsuitRecovered = v.lawsuitRecovered || 0
    const arbitrationProceeds = v.arbitrationProceeds || 0
    maxValue = Math.max(maxValue, collectionAndMediation, lawsuitRecovered, arbitrationProceeds)
    minValue = Math.min(maxValue, collectionAndMediation, lawsuitRecovered, arbitrationProceeds)
    seriesObj['催收调解回款额'].data.push(collectionAndMediation)
    seriesObj['诉讼回款额'].data.push(lawsuitRecovered)
    seriesObj['仲裁回款额'].data.push(arbitrationProceeds)
  })
  for (const key in seriesObj) {
    if (Object.prototype.hasOwnProperty.call(seriesObj, key)) {
      seriesData.push(seriesObj[key])
    }
  }
  barInfo.value = {xAxisData, seriesData, maxValue, legendData}
}

function formatPercent(val) {
  return `${(val || 0).toFixed(3)}%`
}

defineExpose({getList})
</script>


<style lang="scss" scoped>
.tip-msg {
  margin-top: 10px;
  color: #666;
  font-size: 14px;
  text-align: right;
}
</style>