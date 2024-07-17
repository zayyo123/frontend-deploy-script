<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container tree-height" v-loading="loading">
          <div class="home-style">
            <el-icon>
              <home-filled />
            </el-icon>
            <span class="ml5" style="font-weight: 400">机构送达材料排名</span>
          </div>
          <div class="dept-list">
            <div class="dept-item" v-for="dept in allDept" :key="dept.id">
              <div
                :class="`${activeDept == dept.id ? 'active' : ''}`"
                @click="handleChangeRanke(dept, 0)"
              >
                {{ `${dept.name}(${dept.caseNum || 0})` }}
              </div>
              <div
                :class="`employ-item ${activeDept == employ.id ? 'active' : ''}`"
                v-for="employ in dept.children"
                :key="employ.id"
              >
                <div @click="handleChangeRanke(employ.id, 1)">
                  {{ `${employ.name}(${employ.caseNum || 0})` }}
                </div>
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
          <el-form-item label="被告" prop="clientName">
            <el-input
              v-model="queryParams.clientName"
              placeholder="请输入姓名"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item label="案件ID" prop="caseId">
            <el-input
              v-model="queryParams.caseId"
              style="width: 240px"
              placeholder="请输入案件ID"
            />
          </el-form-item>
          <el-form-item label="寄送单号" prop="expressNumber">
            <el-input
              v-model="queryParams.expressNumber"
              placeholder="请输入姓名"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
            />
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
        <div class="operation-area">
          <el-button
            :disabled="dataList.length == 0"
            :loading="loading"
            type="primary"
            @click="handleDownload"
            >导出数据</el-button
          >
        </div>

        <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
          <el-tab-pane label="待寄送" name="0"></el-tab-pane>
          <el-tab-pane label="运输中" name="1"></el-tab-pane>
          <el-tab-pane label="已送达" name="2"></el-tab-pane>
          <el-tab-pane label="已拒收" name="3"></el-tab-pane>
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
            ><span class="text-danger mr10">{{ statistics.size || 0 }}</span>
            <span>标的额：</span>
            <span class="text-danger ml10 mr10">{{
              Number(statistics.money).toFixed(2) || 0
            }}</span>
          </div>
        </el-row>

        <el-table
          v-loading="loading"
          :data="dataList"
          class="multiple-table"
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
            key="clientIdCard"
            prop="clientIdCard"
            width="168"
          />
          <el-table-column
            label="户籍地"
            align="center"
            prop="clientCensusRegister"
            :width="180"
          />
          <el-table-column label="寄送状态" align="center" prop="sentStatus">
            <template #default="{ row }">
              {{ ["待寄送", "运输中", "已送达", "已拒收"][row.sentStatus] }}
            </template></el-table-column
          >
          <el-table-column
            label="材料寄送数量"
            align="center"
            prop="sentCount"
            :width="140"
          />
          <el-table-column label="寄送法院" align="center" prop="sentCourt" />
          <el-table-column label="寄送单号" align="center" :width="140">
            <template #default="{ row }">
              <el-button type="text" @click="watchExpress(row)">{{
                row.expressNumber
              }}</el-button>
            </template>
          </el-table-column>
          <el-table-column label="跟进人员" align="center" prop="creatBy" />
          <el-table-column
            label="最近一次跟进时间"
            align="center"
            prop="creatTime"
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

    <!-- 查看物流 -->
    <logisticsVue ref="logisticsRef" />
  </div>
</template>

<script setup name="MaterialStatistics">
import logisticsVue from "../dialog/logisicsInfo.vue";
import { getMaterialList, getMaterialMoney } from "@/api/apealInsurance/materialsSend.js";
import { exportMaterialData } from "@/api/apealInsurance/downFile.js";
import { getMaterialCount } from "@/api/apealInsurance/common.js";
import { getPackName } from "@/api/assets/asset/asset";
import { ElLoading } from "element-plus";
//全局参数
const { proxy } = getCurrentInstance();

const router = useRouter();
const route = useRoute();
//全局参数
const dataList = ref([]);
const total = ref(0);
const activeTab = ref("all");
const selectedArr = ref([]); //列表选中集合
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
    caseIds: [],
    stringDeptId: undefined,
    clientName: undefined,
    expressNumber: undefined,
    allQuery: false,
  },
});
const { queryParams } = toRefs(data);
//数据金额
const statistics = ref({
  size: 0,
  money: 0,
});
const backList = ref([]);
const loading = ref(false);

const single = ref(false);

const caseIds = ref([]);

//树结构
const activeDept = ref(undefined);
const allDept = ref([]);

const activeTabArr = ref(["待寄送", "运输中", "已送达", "已拒收"]);

const multipleTableRef = ref(null);

const checkedType = ref(["本页选中"]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);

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
  queryParams.value.caseIds = [];
  console.log(queryParams.value, "queryParams.value");
  getMaterialList(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

// 获取统计金额
function getMoney() {
  if (!checkedType.value[0] || checkedType.value[0] == "本页选中") {
    queryParams.value.caseIds = caseIds.value;
    delete queryParams.value.stringDeptId;
  } else {
    delete queryParams.value.caseIds;
  }
  getMaterialMoney(queryParams.value).then((res) => {
    statistics.value = res.data;
  });
}

const getCount = () => {
  getMaterialCount().then((res) => {
    allDept.value = res.data;
  });
};
getCount();

function handleChangeRanke(val, type) {
  if (type == 0) {
    const filterArr = JSON.parse(JSON.stringify(val));
    activeDept.value = val.id;
    queryParams.value.stringDeptId = filterArr.children.map((item) => item.id).join(",");
  } else {
    activeDept.value = val;
    queryParams.value.stringDeptId = val;
  }
  queryParams.value.pageNum = 1;
  nextTick(() => {
    getList();
    getCount();
  });
}

//查询
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
  getCount();
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
    caseIds: [],
    stringDeptId: undefined,
    clientName: undefined,
    expressNumber: undefined,
    allQuery: false,
  };
  activeDept.value = undefined;
  getList();
  getCount();
}

// 导出
function handleDownload() {
  const loading = ElLoading.service({
    lock: true,
    text: "正在下载",
    background: "rgba(0, 0, 0, 0.7)",
  });
  exportMaterialData(queryParams.value)
    .then((res) => {
      const link = document.createElement("a");
      const blob = new Blob([res]);
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.setAttribute("download", `材料寄送统计_表${+new Date()}.xlsx`);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
    })
    .finally(() => {
      loading.close();
    });
}

//切换
function tabChange(value) {
  activeTab.value = value.props.name;
  queryParams.value.pageNum = 1;
  getList();
}

// 跳转详情
function toDetails(row) {
  const path = `/assets/caseManage-details/caseDetails/${row.caseId}`;
  router.push({ path });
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
  } else {
    queryParams.value.allQuery = false;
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

// 查看物流信息
const watchExpress = (row) => {
  proxy.$refs["logisticsRef"].openDialog(row);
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
        size: 0,
        money: 0,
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

<style lang="scss" scoped>
.side-edge {
  height: calc(100vh - 125px);
  padding: 0 !important;
  border-right: 2px solid #eee;
}

.head-container {
  color: #333;
}

.dept-list {
  color: #5a5a5a;
  cursor: pointer;
  height: 80vh;
  overflow: auto;

  .active {
    border-right: 2px solid #60b2ff;
    background-color: #e6f7ff;
  }

  .dept-item {
    width: 100%;
    line-height: 44px;
    padding-left: 20px;
  }

  .employ-item {
    width: 100%;
    line-height: 44px;
    height: 44px;
    padding-left: 20px;
  }
}
</style>
<style>
.el-table__header-wrapper .el-checkbox {
  display: none;
}
</style>
