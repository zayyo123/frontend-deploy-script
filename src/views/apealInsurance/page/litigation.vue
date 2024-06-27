<template>
  <div class="online-filing">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container tree-height">
          <div class="home-style" @click="clickAll">
            <el-icon>
              <home-filled />
            </el-icon>
            <span class="ml5">机构执行案件排名</span>
          </div>
          <div class="home-box">
            <div class="home-item" v-for="item in assetsOptionsComputed" :key="item.name">
              <div class="home-item-title">
                <span>{{ item.name }}</span>
                <span class="home-item-count ml10">({{ item.count }})</span>
              </div>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="20" :xs="24">
        <el-form
          class="form-content mt20"
          :model="queryParams"
          ref="queryRef"
          :inline="true"
          label-width="82px"
        >
          <el-form-item label="案件ID" prop="caseId">
            <el-input
              v-model="queryParams.caseId"
              onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
              oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
              placeholder="请输入案件ID"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item label="被告" prop="clientName">
            <el-input
              v-model="queryParams.clientName"
              placeholder="请输入姓名"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item label="结案方式" prop="closedMode">
            <el-select v-model="queryParams.closedMode" style="width: 240px">
              <el-option label="执行完毕" :value="1"></el-option>
              <el-option label="不予受理" :value="0"></el-option>
              <el-option label="驳回申请" :value="2"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="案件涉及" prop="involvedWith">
            <el-input
              style="width: 240px"
              v-model="queryParams.involvedWith"
              placeholder="请输入"
            />
          </el-form-item>
          <el-form-item label="执行法院" prop="executiveCourt">
            <el-select v-model="queryParams.executiveCourt" style="width: 240px">
              <el-option
                v-for="item in courtSelectData"
                :key="item.code"
                :label="item.info"
                :value="item.code"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="标的额">
            <el-row style="width: 240px">
              <el-col :span="11">
                <el-input v-model="queryParams.amount1" clearable />
              </el-col>
              <el-col :span="2" class="text-center">
                <span>-</span>
              </el-col>
              <el-col :span="11">
                <el-input v-model="queryParams.amount2" clearable />
              </el-col>
            </el-row>
          </el-form-item>
        </el-form>
        <div class="text-center">
          <el-button
            :loading="loading"
            type="primary"
            icon="Search"
            @click="antiShake(handleQuery)"
            >搜索</el-button
          >
          <el-button :loading="loading" icon="Refresh" @click="antiShake(resetQuery)"
            >重置</el-button
          >
        </div>

        <div class="mb20">
          <el-button :disabled="single" type="primary" @click="exportFile"
            >批量导出</el-button
          >
        </div>

        <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
          <el-tab-pane label="诉讼执行" name="诉讼执行"></el-tab-pane>
          <el-tab-pane label="判决审理" name="判决审理"></el-tab-pane>
          <el-tab-pane label="执行完成" name="执行完成"></el-tab-pane>
          <el-tab-pane label="执行撤案" name="执行撤案"></el-tab-pane>
          <el-tab-pane label="终本案件" name="终本案件"></el-tab-pane>
          <el-tab-pane label="全部" name="all"></el-tab-pane>
        </el-tabs>

        <el-row class="mb8">
          <el-checkbox-group
            v-model="checkedType"
            @change="checkedTypeChange"
            :disabled="dataList.length === 0"
          >
            <el-checkbox
              v-for="item in checkStatus"
              :key="item.label"
              :label="item.label"
              :indeterminate="item.indeterminate"
            />
          </el-checkbox-group>
          <div class="ml20 text-count">
            <span>案件数量：</span
            ><span class="text-danger mr10">{{ statistics.number || 0 }}</span>
            <span>标的额：</span>
            <span class="text-danger ml10 mr10">{{
              statistics.entrustMoneyTotal.toFixed(2) || 0
            }}</span>
            <span>执行金额：</span>
            <span class="text-danger ml10">{{
              statistics?.residualPrincipalTotal?.toFixed(2) || 0
            }}</span>
          </div>
        </el-row>

        <el-table
          v-loading="loading"
          :data="dataList"
          ref="multipleTableRef"
          @selection-change="handleSelectionChange"
        >
          <el-table-column
            type="selection"
            :selectable="checkSelectable"
            width="30px"
            align="right"
          />
          <el-table-column label="案件ID" align="left" key="caseId" prop="caseId">
            <template #default="{ row }">
              <el-button type="text" @click="toDetails(row)">{{ row.caseId }}</el-button>
            </template>
          </el-table-column>
          <el-table-column label="被告" align="center" prop="clientName" />
          <el-table-column label="标的额" align="center" prop="remainingDue" />
          <el-table-column
            label="身份证号码"
            align="center"
            key="clientIdcard"
            prop="clientIdcard"
            width="168"
          />
          <el-table-column
            label="户籍地"
            align="center"
            prop="clientCensusRegister"
            :width="180"
          />
          <el-table-column label="执行状态" align="center" prop="actionState">
            <template #default="{ $index }">
              {{ $index % 2 === 0 ? "执行中" : "已执行" }}
            </template></el-table-column
          >
          <el-table-column
            label="结案标的额"
            align="center"
            prop="concludeCaseAmount"
            :width="140"
          />
          <el-table-column label="案件涉及" align="center" prop="involvedWith" />
          <el-table-column label="被执行人下落不明" align="center" :width="160">
            <template #default="{ row }">
              {{ ["未失踪", "已失踪"][row.isMissing] }}
            </template>
          </el-table-column>
          <el-table-column
            label="执行法院"
            align="center"
            prop="executiveCourt"
            :width="180"
          />
          <el-table-column label="结案案由" align="center" prop="closedReason" />
          <el-table-column label="结案方式" align="center" prop="closedMode" />
          <el-table-column label="有无结案文书" align="center" :width="160">
            <template #default="{ row }">
              {{ ["有文书", "无文书"][row.isFile] }}
            </template>
          </el-table-column>
          <el-table-column label="跟进人员" align="center" prop="follower" />
          <el-table-column
            label="最近一次跟进时间"
            align="center"
            prop="followUpTime"
            :width="180"
          />
        </el-table>
        <pagination
          v-show="total > 0"
          :total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import {
  getExecuteCaseList,
  getExecuteCaseCount,
} from "@/api/apealInsurance/litigation.js";
import { getPackName } from "@/api/assets/asset/asset";
//全局参数
const { proxy } = getCurrentInstance();

const emit = defineEmits(["downFile"]);

const props = defineProps({
  courtSelectData: {
    type: Array,
    default: [],
  },
});

const { courtSelectData } = toRefs(props);

const router = useRouter();
const route = useRoute();
//全局参数
const dataList = ref([]);
const total = ref(0);
const activeTab = ref("all");
const selectedArr = ref([]); //列表选中集合
const single = ref(true); //操作栏是否可操作
const caseIds = ref([]);
const data = reactive({
  queryParams: {
    allQuery: false,
    caseId: undefined,
    clientName: undefined,
    involvedWith: undefined,
    executiveCourt: undefined,
    closedMode: undefined,
    amount1: undefined,
    amount2: undefined,
    caseIds: [],
    smallStageList: [],
    pageNum: 1,
    pageSize: 10,
  },
});
const { queryParams } = toRefs(data);
//数据金额
const statistics = ref({
  number: 0,
  entrustMoneyTotal: 0,
  residualPrincipalTotal: 0,
});
const backList = ref([]);
const loading = ref(false);

const multipleTableRef = ref(null);

const checkedType = ref(["本页选中"]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);

const assetsOptions = ref([
  { name: "法德东恒律师事务所", count: +new Date() % 900 },
  { name: "众成清泰律师事务所", count: +new Date() % 899 },
  { name: "求正沃德律师事务所", count: +new Date() % 899 },
  { name: "广信君达律师事务所", count: +new Date() % 897 },
  { name: "泰和泰律师事务所", count: +new Date() % 897 },
  { name: "海普睿诚律师事务所", count: +new Date() % 896 },
  { name: "珠穆朗玛律师事务所", count: +new Date() % 888 },
  { name: "元正盛业律师事务所", count: +new Date() % 877 },
]);

const activeTabArr = ref(["诉讼执行", "判决审理", "执行完成", "执行撤案", "终本案件"]);

//点击全部
function clickAll() {
  router.push({
    name: "home",
  });
}
const assetsOptionsComputed = computed(() =>
  assetsOptions.value.sort((a, b) => b.count - a.count)
);

// 获取统计金额
function getMoney() {
  getExecuteCaseCount(queryParams.value).then((res) => {
    statistics.value = res.data;
  });
}

//获取资产包
function getPackList() {
  getPackName().then((res) => {
    backList.value = res.data;
  });
}
getPackList();

//获取列表数据
function getList() {
  loading.value = true;
  queryParams.value.smallStageList = [];
  queryParams.value.caseIds = [];
  if (activeTab.value == "all") {
    queryParams.value.smallStageList = activeTabArr.value;
  } else {
    queryParams.value.smallStageList.push(activeTab.value);
  }
  let req = JSON.parse(JSON.stringify(queryParams.value));
  getExecuteCaseList(req)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

//查询
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    allQuery: false,
    caseId: undefined,
    clientName: undefined,
    involvedWith: undefined,
    executiveCourt: undefined,
    closedMode: undefined,
    amount1: undefined,
    amount2: undefined,
    caseIds: [],
    smallStageList: [],
    pageNum: 1,
    pageSize: 10,
  };
  getList();
}

//切换
function tabChange(value) {
  activeTab.value = value.props.name;
  getList();
}

//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value.length === 0) {
    //全不选
    proxy.$refs["multipleTableRef"].clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else if (checkedType.value?.[0] == "搜索结果全选") {
    nextTick(() => {
      dataList.value.length > 0 &&
        dataList.value.map((item) => {
          proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
        });
    });
  } else {
    dataList.value.length > 0 &&
      dataList.value.map((item) => {
        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
      });
  }
  if (checkedType.value[0] == "搜索结果全选") {
    checkStatus.value[0].indeterminate = false;
    queryParams.value.allQuery = true;
    delete queryParams.value.caseIds;
  } else {
    queryParams.value.allQuery = false;
    queryParams.value.caseIds = caseIds.value;
  }
}

//选择列表
function handleSelectionChange(selection) {
  caseIds.value = selection.map((item) => item.caseId);
  selectedArr.value = selection;
  single.value = !(selection.length > 0);
  queryParams.value.caseIds = caseIds.value;

  if (selectedArr.value.length) {
    //选择了案件时
    checkedType.value = queryParams.value.allQuery ? ["搜索结果全选"] : ["本页选中"];
    checkStatus.value.map((item) => {
      //全选/半选样式变化
      if (item.label === checkedType.value[0]) {
        item.indeterminate =
          selectedArr.value.length > 0 &&
          selectedArr.value.length < dataList.value.length;
      }
    });
  } else {
    checkedType.value = [];
  }
}

//表格行能否选择
function checkSelectable() {
  if (checkedType.value[0] === "本页选中" || checkedType.value.length === 0) {
    return true;
  } else {
    return false;
  }
}

const exportFile = () => {
  queryParams.value.caseIds = queryParams.value.allQuery ? undefined : caseIds.value;
  emit("downFile", queryParams.value);
};

//监听选择发生改变
watch(dataList, (newval, preval) => {
  multipleTableRef.value.toggleAllSelection();
});

watch([selectedArr, checkedType], (newval) => {
  nextTick(() => {
    let select = newval[0];
    let type = newval[1][0];
    if (type === "本页选中") {
      getMoney();
    } else if (type === "搜索结果全选") {
      getMoney();
    } else {
      statistics.value = {
        number: 0,
        entrustMoneyTotal: 0,
        residualPrincipalTotal: 0,
      };
    }
  });
});
</script>

<style scoped>
.text-count {
  line-height: 33px;
  font-size: 14px;
  color: #333;
}
</style>
