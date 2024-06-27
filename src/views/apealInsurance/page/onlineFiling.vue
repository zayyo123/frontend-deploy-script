<template>
  <div class="online-filing">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container tree-height">
          <div class="home-style" @click="clickAll">
            <el-icon>
              <home-filled />
            </el-icon>
            <span class="ml5">机构立案排名</span>
          </div>
          <div class="home-box">
            <div
              class="home-item"
              v-for="item in assetsOptionsComputed"
              :key="item.id"
              :class="{ actived: item.id == queryParams.teamId }"
              @click="clickAll(item)"
            >
              <div class="home-item-title">
                <span>{{ item.cname }}</span>
                <span class="home-item-count ml10">({{ item.teamCaseCount }})</span>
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
          label-width="130px"
        >
          <el-form-item label="资产包名称" prop="packageName">
            <el-select
              v-model="packageName"
              placeholder="请输入或选择资产包名称"
              clearable
              filterable
              :reserve-keyword="false"
              multiple
              collapse-tags
              collapse-tags-tooltip
              @change="changePackageName"
              style="width: 240px"
            >
              <el-option
                v-for="item in backList"
                :key="item"
                :label="item"
                :value="item"
              />
            </el-select>
          </el-form-item>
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
          <el-form-item label="立案号" prop="filingNumber">
            <el-input
              v-model="queryParams.filingNumber"
              placeholder="请输入"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item label="被告" prop="clientName">
            <el-input
              v-model="queryParams.clientName"
              placeholder="请输入"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
            />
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
          <el-form-item label="是否诉保">
            <el-select style="width: 240px" v-model="queryParams.isFreeze">
              <el-option label="未保全" :value="0" />
              <el-option label="已保全" :value="1" />
            </el-select>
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
          <el-tab-pane label="未提交立案" name="未提交立案"></el-tab-pane>
          <el-tab-pane label="审核中" name="审核中"></el-tab-pane>
          <el-tab-pane label="立案不通过" name="立案不通过"></el-tab-pane>
          <el-tab-pane label="接受调解" name="接受调解"></el-tab-pane>
          <el-tab-pane label="立案通过" name="立案通过"></el-tab-pane>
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
            <span>初始债权总额：</span>
            <span class="text-danger ml10 mr10">{{
              statistics.entrustMoneyTotal.toFixed(2) || 0
            }}</span>
            <span>初始债权本金</span>
            <span class="text-danger ml10">{{
              statistics.residualPrincipalTotal.toFixed(2) || 0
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
          <el-table-column
            label="资产包名称"
            align="center"
            prop="packageName"
            :width="120"
          />
          <el-table-column
            label="转让方"
            align="center"
            key="entrustingPartyName"
            prop="entrustingPartyName"
            show-overflow-tooltip
            :width="180"
          />
          <el-table-column
            label="立案状态"
            prop="disposeStage"
            key="disposeStage"
            align="center"
          />
          <el-table-column label="被告" align="center" prop="clientName" />
          <el-table-column
            label="身份证号码"
            align="center"
            prop="clientIdcard"
            :width="180"
          />
          <el-table-column
            label="户籍地"
            align="center"
            prop="clientCensusRegister"
            :width="180"
          />
          <el-table-column label="立案号" align="center" prop="filingNumber" />
          <el-table-column
            label="立案时间"
            align="center"
            prop="filingTime"
            :width="180"
          />
          <el-table-column
            label="标的额"
            align="center"
            prop="remainingDue"
            :width="160"
          />
          <el-table-column label="是否诉保" align="center">
            <template #default="{ row }">
              <span>{{ ["为保全", "已保全"][row.isFreeze] }}</span>
            </template>
          </el-table-column>
          <el-table-column label="跟进人员" align="center" prop="updateBy" />
          <el-table-column
            label="最近一次跟进时间"
            align="center"
            prop="updateTime"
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

    <!-- 户籍地法院检索 -->
    <searchCensusRegister ref="searchCensusRegisterRef" />
  </div>
</template>

<script setup>
import {
  getFilingCaseList,
  getFilingCaseCount,
} from "@/api/apealInsurance/onlineFiling.js";
import { getPackName } from "@/api/assets/asset/asset";
import { getCaseSmallStageCount } from "@/api/apealInsurance/common";
import searchCensusRegister from "../dialog/searchCensusRegister";
//全局参数
const { proxy } = getCurrentInstance();
const emit = defineEmits(["downFile"]);
const router = useRouter();
const route = useRoute();

const multipleTableRef = ref(null);

const checkedType = ref(["本页选中"]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);

//全局参数
const dataList = ref([]);
const total = ref(0);
const activeTab = ref("all");
const selectedArr = ref([]); //列表选中集合
const single = ref(true); //操作栏是否可操作
const caseIds = ref([]);
const data = reactive({
  queryParams: {
    caseId: undefined,
    caseIds: [],
    smallStageList: [],
    clientName: undefined,
    filingNumber: undefined,
    isFreeze: undefined,
    amount1: undefined,
    amount2: undefined,
    packageName: undefined,
    pageNum: 1,
    pageSize: 10,
    allQuery: false,
  },
});
const { queryParams } = toRefs(data);
//数据金额
const statistics = ref({
  number: 0,
  entrustMoneyTotal: 0,
  residualPrincipalTotal: 0,
});
const packageName = ref([]);
const backList = ref([]);
const loading = ref(false);

const activeTabArr = ref(["未提交立案", "审核中", "立案不通过", "接受调解", "立案通过"]);

const assetsOptions = ref([]);

// 获取统计金额
function getMoney() {
  getFilingCaseCount(queryParams.value).then((res) => {
    statistics.value = res.data;
  });
}

//切换资产包
function changePackageName() {
  queryParams.value.packageName = packageName.value?.toString();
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
  getFilingCaseList(req)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

const getStageCount = () => {
  getCaseSmallStageCount(queryParams.value).then((res) => {
    assetsOptions.value = res.data;
  });
};
getStageCount();

//查询
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    caseId: undefined,
    caseIds: [],
    smallStageList: [],
    clientName: undefined,
    filingNumber: undefined,
    isFreeze: undefined,
    amount1: undefined,
    amount2: undefined,
    packageName: undefined,
    allQuery: false,
    pageNum: 1,
    pageSize: 10,
  };
  getList();
}

//切换
function tabChange(value) {
  activeTab.value = value.props.name;
  getList();
  getStageCount();
}

//打开弹窗
function handleDownload() {
  proxy.$refs["searchCensusRegisterRef"].openDialog();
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

function clickAll(value) {
  queryParams.value.teamId = value.id;
  getList();
}

const assetsOptionsComputed = computed(() =>
  assetsOptions.value.sort((a, b) => b.count - a.count)
);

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

.actived {
  background-color: #e6f7ff;
  border-right: 2px solid #1890ff;
}
</style>
