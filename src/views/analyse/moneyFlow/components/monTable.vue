<template>
  <div class="assect-box">
    <div class="title">
      金额区间分布
      <el-button plain style="float:right" v-hasPermi="['analyse:moneyFlow:check']" @click="openBelong()">查看回款详情</el-button>
    </div>
    <el-table v-loading="loading" ref="multipleTableRef" :data="dataList">
      <el-table-column
        label="批次号"
        align="center"
        key="batchNum"
        prop="batchNum"
      />
      <el-table-column
        label="案件量"
        align="center"
        key="number"
        prop="number"
        :show-overflow-tooltip="true"
      >
        <template #default="{ row }">
          {{ proxy.formatAmountWithComma(row.number || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="债权总额" prop="moneyEntrust" key="moneyEntrust" align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.moneyEntrust || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="回款总额"
        align="center"
        key="moneyCollection"
        prop="moneyCollection"
        :show-overflow-tooltip="true"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.moneyCollection || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="回款本金额"
        prop="moneyPrincipal"
        key="moneyPrincipal"
        align="center"
      >
        <template #default="{ row }">
          {{ proxy.numFilter(row.moneyPrincipal || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="回款率"
        align="center"
        key="collectionRate"
        prop="collectionRate"
        :show-overflow-tooltip="true"
      >
      <template #default="{ row }">
        <span>{{row.collectionRate}}%</span>
      </template>
      </el-table-column>
    </el-table>
     <pagination
            v-show="total > 0"
            :total="total"
            v-model:page="pageNum"
            v-model:limit="pageSize"
            :autoScroll="false"
            @pagination="getPage"
          />
  </div>
</template>
<script setup>
//全局属性
const { proxy } = getCurrentInstance();
const router = useRouter();
import { batchProcessingForm, transferorQuery } from "@/api/analyse/business";
import { checkPermi } from "@/utils/permission";
//数据
const dataList = ref([]);
const loading = ref(false);
const total = ref(0);
const pageNum = ref(1);
const pageSize = ref(10);

const props = defineProps({
  query: {
    type: Object,
    required: true,
  },
});

function openBelong(){
  if(checkPermi(["finance:belong:list"])){
    router.push('/finance/belong')
  }else{
    proxy.$modal.msgWarning("您没有回款归属详情页面权限，请联系管理员设置！");
  }
  
}

//获取权限菜单
function getTree() {
  transferorQuery()
    .then((res) => {
      let checkNodeList = [];
      res.data.forEach((item, index) => {
        let obj = {
          id: item.ownId,
          ownName: item.ownName,
          cheched: true,
          list: [],
        };
        let banNum = JSON.parse(JSON.stringify(item.list));
        banNum.forEach((v) => {
          let banList = {
            id: v,
            ownName: v,
            category: item.ownName,
          };
          obj.list.push(banList);
        });
        checkNodeList.push(obj);
      });
      getList(checkNodeList)
    })
    .catch(() => {});
}
getTree();

//获取数据
function getList(checkNodeList) {
  loading.value = true;
  let batchNumList = [];
  checkNodeList.forEach((item) => {
    item.list.forEach((v) => {
      batchNumList.push(v.id);
    });
  });
  let req = {
    startTime:
      props.query.clientOverdueStart.length == 0
        ?undefined : props.query.clientOverdueStart?.[0],
    endTime:
      props.query.clientOverdueStart.length == 0
        ? undefined : props.query.clientOverdueStart?.[1],
    batchNums: batchNumList,
    pageNum:pageNum.value,
    pageSize:pageSize.value
  };
  if (props.query.period == "本月" && props.query.clientOverdueStart.length == 0) {
    req.startTime = getMonthDate()[0];
    req.endTime = getMonthDate()[1];
  } else if (props.query.period == "本周" && props.query.clientOverdueStart.length == 0) {
    req.startTime = getWeekDate()[0];
    req.endTime = getWeekDate()[1];
  } else if (props.query.period == "今年" && props.query.clientOverdueStart.length == 0) {
    req.startTime = getYearsDate()[0];
    req.endTime = getYearsDate()[1];
  }
  batchProcessingForm(req)
    .then((res) => {
      loading.value = false;
      dataList.value = res.rows;
      total.value = res.total
    })
    .catch(() => {
      loading.value = false;
    });
}

function getPage(){
  getList(props.query.checkNodeList)
}
provide("getPage", Function, true);

getList(props.query.checkNodeList);

//格式化时间
function getMonthDate() {
  var date = new Date();
  date.setDate(1);
  var before = new Date(date.getFullYear(), date.getMonth() + 1, 0); //前一天
  var year = date.getFullYear();
  var month = date.getMonth() + 1;
  var day = date.getDate(1);

  var beforeMonth = before.getMonth() + 1;
  var beforeDay = before.getDate(0);

  month = month >= 10 ? month : "0" + month;
  day = day >= 10 ? day : "0" + day;
  beforeMonth = beforeMonth >= 10 ? beforeMonth : "0" + beforeMonth;
  beforeDay = beforeDay >= 10 ? beforeDay : "0" + beforeDay;

  return [
    `${year}-${month}-${day} 00:00:00`,
    `${year}-${beforeMonth}-${beforeDay} 00:00:00`,
  ];
}

//获取当前周
function getWeekDate() {
  var date = new Date(
    new Date().getTime() - 3600 * 1000 * 24 * (new Date().getDay() - 1)
  );
  var before = new Date(
    new Date().getTime() + 3600 * 1000 * 24 * (7 - new Date().getDay())
  );
  var year = date.getFullYear();
  var month = date.getMonth() + 1;
  var day = date.getDate(1);

  var beforeMonth = before.getMonth() + 1;
  var beforeDay = before.getDate(0);

  month = month >= 10 ? month : "0" + month;
  day = day >= 10 ? day : "0" + day;
  beforeMonth = beforeMonth >= 10 ? beforeMonth : "0" + beforeMonth;
  beforeDay = beforeDay >= 10 ? beforeDay : "0" + beforeDay;

  return [
    `${year}-${month}-${day} 00:00:00`,
    `${year}-${beforeMonth}-${beforeDay} 00:00:00`,
  ];
}

//获取当前年
function getYearsDate() {
  var date = new Date();
  var year = date.getFullYear();

  return [`${year}-01-01 00:00:00`, `${year}-12-31 00:00:00`];
}

defineExpose({
  getList,
});
</script>
<style lang="scss" scoped>
.assect-box {
  width: 100%;
  margin-bottom: 40px;
  min-height: 400px;
  .title {
    font-size: 18px;
    font-weight: 700;
    margin: 20px 0px;
    border-left: 4px solid var(--theme);
    padding-left: 20px;
  }
}
</style>
