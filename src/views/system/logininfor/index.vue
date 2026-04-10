<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="88px">
      <!-- <el-form-item label="登录地址" prop="ipaddr">
        <el-input v-model="queryParams.ipaddr" placeholder="请输入登录地址" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item> -->
      <el-form-item label="登录账号" prop="userName">
        <el-input v-model="queryParams.userName" placeholder="请输入登录账号" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择登录状态" clearable style="width: 240px">
          <el-option v-for="dict in sys_common_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item> -->
      <el-form-item label="登录日期" style="width: 308px">
        <el-date-picker v-model="dateRange" value-format="YYYY-MM-DD" type="daterange" range-separator="-"
          start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="登录ip地区" prop="registerList">
        <el-input v-model="queryParams.registerList" placeholder="请输入登录ip地区" clearable style="width: 240px"
        @keyup.enter="handleQuery" />
        <!-- <el-cascader
          @focus="getProvince"
          v-model="registerList"
          :options="areaOptions"
          :props="cascaderProps"
          collapse-tags
          collapse-tags-tooltip
          filterable
          :reserve-keyword="false"
          clearable
          placeholder="请选择省 / 市 / 区（可输入搜索）"
          style="width: 320px"
          :max-collapse-tags="2"
          @change="changeProvince"
        >
        <template #header>
          <el-checkbox
            v-model="checkAll"
            :indeterminate="indeterminate"
            @change="handleCheckAll"
          >
            全选
          </el-checkbox>
        </template>
      </el-cascader> -->
      </el-form-item>
      <el-form-item label="所属公司" prop="deptNames">
        <el-select v-model="deptNames" multiple filterable collapse-tags collapse-tags-tooltip placeholder="请选择所属公司"
          clearable style="width: 240px">
          <el-option v-for="(item, index) in teamOption" :key="index" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="员工姓名" prop="employeeName">
        <el-input v-model="queryParams.employeeName" placeholder="请输入员工姓名" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>

    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="handleQuery">搜索
      </el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </div>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Download" @click="handleExport"
          v-hasPermi="['monitor:logininfor:export']">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="全部" name="all" />
      <el-tab-pane label="资产端" name="0" />
      <el-tab-pane label="机构" name="1,2" />
      <el-tab-pane label="机构员工" name="3,4" />
    </el-tabs>
    <el-table ref="multipleTableRef" v-loading="loading" :data="logininforList" @select="handleSelect"
      @select-all="handleSelectAll" :default-sort="defaultSort" @sort-change="handleSortChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="登录账号" align="center" prop="userName" show-overflow-tooltip sortable="custom"
        :sort-orders="['descending', 'ascending']" />
      <el-table-column label="员工姓名" align="center" prop="employeeName" show-overflow-tooltip />
      <el-table-column label="所属公司" align="center" prop="deptName" show-overflow-tooltip />
      <el-table-column label="所属系统" align="center" prop="systemName" show-overflow-tooltip />
      <el-table-column label="登录日期" align="center" prop="loginDate" show-overflow-tooltip />
      <el-table-column label="登录次数" align="center" prop="loginCount" show-overflow-tooltip />
      <el-table-column label="登录IP" align="center" prop="loginIp"/>
      <el-table-column label="登录IP地区" align="center" prop="ipRegion" show-overflow-tooltip >
        <template #default ={row}>
          {{ row.ipRegion?row.ipRegion:'--' }}
        </template>
      </el-table-column>
      <el-table-column label="累计在线时长" align="center" prop="cumulativeOnlineTime" show-overflow-tooltip />
      <el-table-column label="上下线时间" align="center" prop="upDownOfflineTimes" show-overflow-tooltip />
      <el-table-column label="操作" align="center" width="100" fixed="right">
        <!-- 固定列 -->
        <template #default="{ row }">
          <el-button type="primary" link  @click="handleView(row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <Dialog ref="dialogVisibleRef" />
  </div>
</template>

<script setup name="Logininfor">
import { list, delLogininfor,getListData, cleanLogininfor, selectDeptName } from "@/api/system/logininfor";
import { getTeamTreeOptions } from "@/api/team/team";
import Dialog from "./dialog.vue";
import {  getCityOptions} from "@/api/assets/casemanage.js";

const { proxy } = getCurrentInstance();
const { sys_common_status } = proxy.useDict("sys_common_status");
const teamOption = ref([]);
const logininforList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const multiple = ref(true);
const total = ref(0);
const single = ref(true);
const dateRange = ref([]);
const defaultSort = ref({ prop: "loginTime", order: "descending" });
const deptNames = ref([]);
const activeTab = ref("all");
const currentActiveTab = ref("all");
const areaOptions = ref([]);
const registerList = ref([]);
const checkAll = ref(false);
const indeterminate = ref(false);
const cascaderProps = {
  multiple: true,
  emitPath: true,
  checkStrictly: true,
  value: "label",
  label: "label",
  children: "children",
};
const areaNameList = computed(() => {
  return registerList.value.map((item) => item.join("")).join(",");
});
// 查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  ipaddr: undefined,
  userName: undefined,
  status: undefined,
  orderByColumn: undefined,
  isAsc: undefined,
});

function tabChange(tab) {//切换tab
  currentActiveTab.value = tab?.paneName ?? tab?.props?.name ?? tab?.name ?? activeTab.value;
  queryParams.value.deptName = currentActiveTab.value;
  getList();
}

/** 查询登录日志列表 */
function getList() {
  loading.value = true;
  if (deptNames.value && deptNames.value.length > 0) {
    queryParams.value.deptNameList = String(deptNames.value);
  }else {
    delete queryParams.value.deptNameList 
  }
  const reqForm = JSON.parse(JSON.stringify(proxy.addDateRangeNew(queryParams.value, dateRange.value)));
  if (reqForm.beginTime) {
    reqForm.beginTime = `${reqForm.beginTime} 00:00:00`;
  }
  if (reqForm.endTime) {
    reqForm.endTime = `${reqForm.endTime} 23:59:59`;
  }
  // reqForm.registerList = areaNameList.value || undefined;
  if(currentActiveTab.value !== 'all'){
    reqForm.userTypes = currentActiveTab.value;
  }
  reqForm.deptNames = reqForm.deptNameList
  delete reqForm.infoIds
  delete reqForm.deptNameList
  getListData(reqForm).then((response) => {
    logininforList.value = response.rows;
    total.value = response.total;
  }).finally(() => loading.value = false);
}

/** 删除按钮操作 */
function remove(row) {
  const infoIds = row.infoId || ids.value;
  proxy.$modal
    .confirm('是否确认删除访问编号为"' + infoIds + '"的数据项?')
    .then(function () {
      loading.value = true;
      return delLogininfor(infoIds);
    })
    .then(() => {
      getList();
      proxy.$modal.msgSuccess("删除成功");
    })
    .catch(() => {
      loading.value = false;
    });
}

//获取省份筛选
function getProvince() {
  if (areaOptions.value.length > 0) return;
  getCityOptions().then((res) => {
    areaOptions.value = res.data || [];
  });
}

//省份全选
function handleCheckAll(val) {
  if (val) {
    registerList.value = areaOptions.value.map((item) => [item.label]);
    indeterminate.value = false;
  } else {
    registerList.value = [];
    indeterminate.value = false;
  }
}

//省份筛选选择
function changeProvince(value = []) {
  const provinceCount = areaOptions.value.length;
  const selectedProvinceCount = value.filter((item) => item.length === 1).length;
  checkAll.value = provinceCount > 0 && selectedProvinceCount === provinceCount;
  indeterminate.value = selectedProvinceCount > 0 && selectedProvinceCount < provinceCount;
}
/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  ids.value = [];
  getList();
}
/** 重置按钮操作 */
function resetQuery() {
  dateRange.value = [];
  registerList.value = [];
  checkAll.value = false;
  indeterminate.value = false;
  proxy.resetForm("queryRef");
  deptNames.value = [];
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
  }
  proxy.$refs["multipleTableRef"].sort(defaultSort.value.prop, defaultSort.value.order);
  nextTick(()=>{
    handleQuery();
  })
}

/** 多选框选中数据 */
function handleSelect(selection, row) {
  proxy.handleSelected(selection, row, ids, single, multiple, "deptId");
}

function handleSelectAll(selection) {
  proxy.handleSelectedAll(selection, logininforList, ids, single, multiple, "deptId");
}

getTeamTreeFun();
function getTeamTreeFun() {
  selectDeptName().then((res) => {
    teamOption.value = [...new Set(res.data || [])];
  });
}

// 监听表格数组的变化
watch(
  () => logininforList.value,
  () => {
    nextTick(() => {
      logininforList.value.forEach((item) => {
        if (ids.value.includes(item.infoId)) {
          proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
        }
      });
    });
  }
);
/** 排序触发事件 */
function handleSortChange(column, prop, order) {
  queryParams.value.orderByColumn = column.prop;
  queryParams.value.isAsc = column.order;
  getList();
}

function handleView(row) {
  proxy.$refs["dialogVisibleRef"].openDialog(row);
}
/** 清空按钮操作 */
function handleClean() {
  proxy.$modal
    .confirm("是否确认清空所有登录日志数据项?")
    .then(function () {
      loading.value = true;
      return cleanLogininfor();
    })
    .then(() => {
      getList();
      proxy.$modal.msgSuccess("清空成功");
    })
    .catch(() => {
      loading.value = false;
    });
}
/** 导出按钮操作 */
function handleExport() {
  let req = JSON.parse(JSON.stringify(proxy.addDateRangeNew(queryParams.value, dateRange.value)));
  if (req.beginTime) {
    req.beginTime = `${req.beginTime} 00:00:00`;
  }
  if (req.endTime) {
    req.endTime = `${req.endTime} 23:59:59`;
  }
  if (ids.value.length != 0) req.infoIds = ids.value;
  // req.registerList = areaNameList.value || undefined;
  if (currentActiveTab.value !== 'all') {
    req.userTypes = currentActiveTab.value.split(',').map(Number);
  } else {
    delete req.userTypes
  }
  req.deptNames = deptNames.value && deptNames.value.length > 0 ? String(deptNames.value) : undefined;
  proxy.downloadforjson("system/statistics/export", { ...req }, `config_${new Date().getTime()}.xlsx`);
}

getList();
</script>
