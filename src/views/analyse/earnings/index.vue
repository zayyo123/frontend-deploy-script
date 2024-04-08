<template>
  <div class="app-container">
    <el-row>
      <el-tabs type="card" class="demo-tabs mt20">
        <el-tab-pane label="月收益表" name="0"> </el-tab-pane>
      </el-tabs>
    </el-row>
    <div class="mt10 mb20 tab-operation">
      <el-radio-group v-model="activeTab">
        <el-radio-button
          style="vertical-align: top"
          v-for="(item, index) in tabList"
          :key="index"
          :label="item.label"
          @change="tabChange"
        />
      </el-radio-group>
      <el-date-picker
        v-model="queryParams.year"
        type="year"
        value-format="YYYY"
        style="vertical-align: top"
        class="ml20"
        placeholder="请选择年份"
        @change="tabChange"
      />
      <el-button
        plain
        icon="Download"
        style="float: right"
        @click="handleExport"
        v-if="earningFlag == 1"
        v-hasPermi="['analyse:earnings:export']"
        >导出</el-button
      >
    </div>
    <el-row class="mt10 mb20">
      <el-table v-loading="loading" ref="multipleTableRef" :data="dataList">
        <el-table-column
          label="批次号"
          align="center"
          key="batchNum"
          prop="batchNum"
        />
        <el-table-column style="background-color: #e9edf8 !important" class="backMonry" label="收入" align="center">
          <el-table-column
            label="回款额（月）"
            align="center"
            key="amountReceived"
            prop="amountReceived"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row }">
              {{ proxy.numFilter(row.amountReceived || 0) }}
            </template>
          </el-table-column>
          <el-table-column
            label="团队罚款（月）"
            align="center"
            key="teamFines"
            prop="teamFines"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row, $index }">
              <el-input
                v-if="earningFlag == 0"
                v-model="dataList[$index].teamFines"
                placeholder="请输入"
                clearable
                @blur="getProfit($index,'teamFines')"
              />
              <span v-else>{{ row.teamFines }}</span>
            </template>
          </el-table-column>
          <el-table-column label="资金方" prop="funder" key="funder" align="center">
            <template #default="{ row, $index }">
              <el-input
                v-if="earningFlag == 0"
                v-model="dataList[$index].funder"
                placeholder="请输入"
                clearable
                @blur="getProfit($index,'funder')"
              />
              <span v-else>{{ row.funder }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="其他项"
            prop="otherItems"
            key="otherItems"
            align="center"
          >
            <template #default="{ row, $index }">
              <el-input
                v-if="earningFlag == 0"
                v-model="dataList[$index].otherItems"
                placeholder="请输入"
                clearable
                @blur="getProfit($index,'otherItems')"
              />
              <span v-else>{{ row.otherItems }}</span>
            </template>
          </el-table-column>
        </el-table-column>
        <el-table-column class="returnMoney" label="支出" align="center">
            <el-table-column
            label="佣金比"
            prop="commissionRatio"
            key="commissionRatio"
            align="center"
          >
            <template #default="{ row, $index }">
              <el-input
                v-if="earningFlag == 0"
                v-model="dataList[$index].commissionRatio"
                placeholder="请输入"
                clearable
                @blur="getProfit($index,'commissionRatio')"
              />
              <span v-else>{{ row.commissionRatio }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="佣金"
            align="center"
            key="commission"
            prop="commission"
            :show-overflow-tooltip="true"
          >
           <template #default="{ row }">
              <span>{{ proxy.numFilter(row.commission||0) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="团队奖励"
            align="center"
            key="teamRewards"
            prop="teamRewards"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row, $index }">
              <el-input
                v-if="earningFlag == 0"
                v-model="dataList[$index].teamRewards"
                placeholder="请输入"
                clearable
                @blur="getProfit($index,'teamRewards')"
              />
              <span v-else>{{ row.teamRewards }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="资金投入"
            align="center"
            key="capitalInvestment"
            prop="capitalInvestment"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row, $index }">
              <el-input
                v-if="earningFlag == 0"
                v-model="dataList[$index].capitalInvestment"
                placeholder="请输入"
                clearable
                @blur="getProfit($index,'capitalInvestment')"
              />
              <span v-else>{{ row.capitalInvestment }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="资金成本"
            align="center"
            key="costCapital"
            prop="costCapital"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row, $index }">
              <el-input
                v-if="earningFlag == 0"
                v-model="dataList[$index].costCapital"
                placeholder="请输入"
                clearable
                @blur="getProfit($index,'costCapital')"
              />
              <span v-else>{{ row.costCapital }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="综合成本"
            align="center"
            key="comprehensiveCost"
            prop="comprehensiveCost"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row, $index }">
              <el-input
                v-if="earningFlag == 0"
                v-model="dataList[$index].comprehensiveCost"
                placeholder="请输入"
                clearable
                @blur="getProfit($index,'comprehensiveCost')"
              />
              <span v-else>{{ row.costCapital }}</span>
            </template>
          </el-table-column>
        </el-table-column>
        <el-table-column
          label="收益"
          align="center"
          key="profit"
          prop="profit"
          :show-overflow-tooltip="true"
        >
          <template #default="{ row }">
            <span>{{ row.profit }}</span>
          </template>
        </el-table-column>
      </el-table>
    </el-row>
    <div class="text-center mt20 mb20" v-if="earningFlag == 0">
      <el-button 
       v-hasPermi="['analyse:earnings:commission']"
      type="primary" 
      @click="createTable">
      生成收益分析表
      </el-button>
    </div>
  </div>
</template>
<script setup name="Earnings">
import { incomeAnalysis,insertIncomeAnalysis } from "@/api/analyse/business";
const { proxy } = getCurrentInstance();
const activeTab = ref( `${new Date().getMonth()}月`);
const earningFlag = ref(0);
const tabList = ref([
  { code: 1, label: "1月" },
  { code: 2, label: "2月" },
  { code: 3, label: "3月" },
  { code: 4, label: "4月" },
  { code: 5, label: "5月" },
  { code: 6, label: "6月" },
  { code: 7, label: "7月" },
  { code: 8, label: "8月" },
  { code: 9, label: "9月" },
  { code: 10, label: "10月" },
  { code: 11, label: "11月" },
  { code: 12, label: "12月" },
]);

//参数
const data = reactive({
  queryParams: {
    year: undefined,
    month: undefined,
  },
});
const { queryParams } = toRefs(data);
//数据
const dataList = ref([]);
const loading = ref(false);

//获取数据
function getList() {
  loading.value = true;
  tabList.value.forEach((item, index) => {
    if (item.label == activeTab.value) {
      queryParams.value.month = item.code;
    }
  });
  if (!queryParams.value.year) {
    queryParams.value.year = new Date().getFullYear();
  }
  incomeAnalysis(queryParams.value)
    .then((res) => {
      loading.value = false;
      earningFlag.value = res.data.number;
      dataList.value = res.data.incomeAnalyses;
      dataList.value.forEach((item) =>{
        if(item.commission == null){
          item.commission = 0
        }
        if(item.profit == null){
          item.profit += item.amountReceived;
        }
      })
    })
    .catch(() => {
      loading.value = false;
    });
}
getList();

function tabChange() {
  getList();
}

function getProfit(index,columnName){
  let addList = ['amountReceived','teamFines','funder','otherItems'];
  let subtractList = ['teamRewards','capitalInvestment','costCapital','comprehensiveCost'];
  let testNumber = /[?!^\0-9\.]/g;
  if(dataList.value[index][columnName] && !testNumber.test(dataList.value[index][columnName])){
    dataList.value[index][columnName] = undefined;
    return proxy.$modal.msgWarning('请输入数字')
  }
  //收益计算
  let add = 0;
  addList.forEach((item) =>{
    add += dataList.value[index][item] && dataList.value[index][item] != null? parseInt(dataList.value[index][item]):0;
    if(dataList.value[index][item] && dataList.value[index][item] != null){
      dataList.value[index][item] = parseInt(dataList.value[index][item])
    }
  })
  let subtract = 0;
  if(dataList.value[index]['commissionRatio'] && dataList.value[index]['commissionRatio'] != null){
    subtract += parseInt(dataList.value[index]['commissionRatio'])/100 * parseInt(dataList.value[index]['commission'])
     dataList.value[index]['commissionRatio'] =  parseInt(dataList.value[index]['commissionRatio'])
  }
  subtractList.forEach((item) =>{
    subtract += dataList.value[index][item] && dataList.value[index][item] != null? parseInt(dataList.value[index][item]):0
    if(dataList.value[index][item] && dataList.value[index][item] != null){
      dataList.value[index][item] = parseInt(dataList.value[index][item])
    }
  })
  dataList.value[index].profit = add - subtract;
}

function createTable() {
    let req = {
      month:queryParams.value.month,
      year:queryParams.value.year,
      incomeAnalyses:dataList.value
    }
   proxy.$modal
      .confirm("收益分析表生成后将无法修改,请保证数据正确！")
      .then(function () {
        return insertIncomeAnalysis(req);
      })
      .then(() => {
        getList();
        proxy.$modal.msgSuccess("操作成功！");
      });
}

//导出
function handleExport(){
  let req = {
    year:queryParams.value.year,
    month:queryParams.value.month
  }
   proxy.download("/caseManage/assetsTeam/export", req, `tpl_${queryParams.value.year}_${queryParams.value.month}收益分析表.xlsx`);
}
</script>
<style lang="scss" scoped>
.tab-operation {
  vertical-align: top;
}
:deep(.el-table){
	.el-table__header {
		th {
			background-color: #f8f8f9 !important;
		}
    .is-group{
      tr:first-child{
        th:nth-child(2){
          background-color: #e9edf8 !important;
        }
        th:nth-child(3){
          background-color: #f8ede6  !important;
        }
      }
      tr:nth-child(2){
        th:nth-child(1),th:nth-child(2),th:nth-child(3),th:nth-child(4){
          background-color: #e9edf8 !important;
        }
        th:nth-child(6),th:nth-child(7),th:nth-child(8),th:nth-child(9),th:nth-child(10),th:nth-child(5){
          background-color: #f8ede6  !important;
        }
      }
    }
	}
}
</style>
