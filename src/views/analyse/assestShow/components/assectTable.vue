<template>
  <div class="assect-box">
    <div class="title">逾期账期</div>
    <el-table
      v-loading="loading"
      ref="multipleTableRef"
      :data="dataList"
    >
      <el-table-column
        label="排名"
        align="center"
        key="sort"
        prop="sort"
        sortable="sort"
        :show-overflow-tooltip="true"
      >   
  
 
      </el-table-column>
      <el-table-column
        label="区间"
        align="center"
        key="section"
        sortable="section"
        prop="section"
        
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="案件总量"
        align="center"
        key="quantity"
        prop="quantity"
        sortable="quantity"
        :show-overflow-tooltip="true"
      >
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.quantity || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="总金额"
        prop="totalAmount"
        key="totalAmount"
        align="center"
        sortable="totalAmount"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.totalAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="回收金额"
        prop="recoveredAmount"
        key="recoveredAmount"
        align="center"
        sortable="recoveredAmount"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.recoveredAmount || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="回收比"
        align="center"
        key="recoveryRatio"
        prop="recoveryRatio"
        sortable="recoveryRatio"
        :show-overflow-tooltip="true"
      >
      <template #default="{ row  }">
        {{row.recoveryRatio}}%
      </template>
      </el-table-column>
      <el-table-column
        label="案件占比"
        align="center"
        key="proportionCases"
        prop="proportionCases"
        sortable="proportionCases"
        :show-overflow-tooltip="true"
      >
        <template #default="{ row  }">
        {{row.proportionCases}}%
      </template>
       </el-table-column>
    </el-table>
  </div>
</template>
<script setup>
//全局属性
const { proxy } = getCurrentInstance();
const router = useRouter();
import { accountingPeriodInterval } from "@/api/analyse/business";
//数据
const dataList = ref([]);
const loading = ref(false);

const props = defineProps({
  query:{
    type: Object,
    required: true,
  },
});

//获取数据
function getList(){
  loading.value = true;
  let batchNumList = [];
  props.query.checkNodeList.forEach(item => {
    item.list.forEach(v =>{
      batchNumList.push(v.id)
    })
  });
  let req = {
    startTime:props.query.clientOverdueStart?.length == 0?undefined:props.query.clientOverdueStart?.[0],
    endTime:props.query.clientOverdueStart?.length == 0?undefined:props.query.clientOverdueStart?.[1],
    batchNums:batchNumList
  }
  if(props.query.period == '本月' && props.query.clientOverdueStart?.length == 0){
    req.startTime = getMonthDate()[0];
    req.endTime = getMonthDate()[1]
  }else if(props.query.period == '本周' && props.query.clientOverdueStart?.length == 0){
    req.startTime = getWeekDate()[0];
    req.endTime = getWeekDate()[1]
  }else if(props.query.period == '今年' && props.query.clientOverdueStart?.length == 0){
    req.startTime = getYearsDate()[0];
    req.endTime = getYearsDate()[1]
  }
  accountingPeriodInterval(req).then((res) => {
      loading.value = false;
      dataList.value = res.data
  })
  .catch(() => {loading.value = false;});
}
getList()

//格式化时间
function getMonthDate(){
    var date = new Date();
    date.setDate(1)
    var before = new Date(date.getFullYear(), date.getMonth() + 1, 0); //前一天
    var year = date.getFullYear()
    var month = date.getMonth() + 1
    var day = date.getDate(1);

    var beforeMonth = before.getMonth() + 1;
    var beforeDay = before.getDate(0);

    month = month >= 10 ? month : '0' + month;
    day = day >= 10 ? day : '0' + day;
    beforeMonth = beforeMonth >= 10 ? beforeMonth : '0' + beforeMonth
    beforeDay = beforeDay >= 10 ? beforeDay : '0' + beforeDay

    return [`${year}-${month}-${day} 00:00:00`,`${year}-${beforeMonth}-${beforeDay} 00:00:00`]
}

//获取当前周
function getWeekDate(){
    var date = new Date(new Date().getTime()-(3600*1000*24* (new Date().getDay()-1)))
    var before = new Date(new Date().getTime()+(3600*1000*24* (7- new Date().getDay())))
    var year = date.getFullYear()
    var month = date.getMonth() + 1
    var day = date.getDate(1);

    var beforeMonth = before.getMonth() + 1;
    var beforeDay = before.getDate(0);

    month = month >= 10 ? month : '0' + month;
    day = day >= 10 ? day : '0' + day;
    beforeMonth = beforeMonth >= 10 ? beforeMonth : '0' + beforeMonth
    beforeDay = beforeDay >= 10 ? beforeDay : '0' + beforeDay

    return [`${year}-${month}-${day} 00:00:00`,`${year}-${beforeMonth}-${beforeDay} 00:00:00`]
}

//获取当前年
function getYearsDate(){
    var date = new Date();
    var year = date.getFullYear()

    return [`${year}-01-01 00:00:00`,`${year}-12-31 00:00:00`]
}

defineExpose({
  getList,
});


</script>
<style lang="scss" scoped>
.assect-box{
    width: 100%;
    margin-bottom: 40px;
    min-height: 400px;
    .title{
        font-size: 18px;
        font-weight: 700;
        margin:20px 0px;
        border-left: 4px solid var(--theme);
        padding-left: 20px;
    }
}
</style>
