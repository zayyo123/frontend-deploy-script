<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="登录地址" prop="ipaddr">
        <el-input v-model="queryParams.ipaddr" placeholder="请输入登录地址" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="登录账号" prop="userName">
        <el-input v-model="queryParams.userName" placeholder="请输入登录账号" clearable style="width: 240px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择登录状态" clearable style="width: 240px">
          <el-option v-for="dict in sys_common_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="登录时间" style="width: 308px">
        <el-date-picker v-model="dateRange" value-format="YYYY-MM-DD" type="daterange" range-separator="-"
          start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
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
      <el-form-item label="登录省份" prop="loginProvince">
        <el-select
          v-model="queryParams.loginProvince"
          placeholder="请选择登录省份"
          clearable
          filterable
          style="width: 240px"
        >
          <el-option
            v-for="p in provinceOptions"
            :key="p"
            :label="p"
            :value="p"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索
      </el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Download" @click="handleExport"
          v-hasPermi="['monitor:logininfor:export']">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="handleTabClick">
      <el-tab-pane label="全部" name="all" />
      <el-tab-pane label="资产端" name="asset" />
      <el-tab-pane label="机构" name="org" />
      <el-tab-pane label="机构与昂贵" name="orgExpensive" />
    </el-tabs>

    <el-table ref="multipleTableRef" v-loading="loading" :data="logininforList" @select="handleSelect"
      @select-all="handleSelectAll" :default-sort="defaultSort" @sort-change="handleSortChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="访问编号" align="center" prop="infoId" />
      <el-table-column label="登录账号" align="center" prop="userName" show-overflow-tooltip sortable="custom"
        :sort-orders="['descending', 'ascending']" />
      <el-table-column label="员工姓名" align="center" prop="employeeName" show-overflow-tooltip />
      <el-table-column label="所属公司" align="center" prop="deptName" show-overflow-tooltip />
      <el-table-column label="登录状态" align="center" prop="status">
        <template #default="{ row }">
          <dict-tag :options="sys_common_status" :value="row.status" />
        </template>
      </el-table-column>
      <el-table-column label="描述" align="center" prop="msg" />
      <el-table-column label="访问时间" align="center" prop="accessTime" sortable="custom"
        :sort-orders="['descending', 'ascending']" width="180">
        <template #default="{ row }">
          <span>{{ parseTime(row.accessTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="登录IP" align="center" prop="ipaddr" />
      <el-table-column label="登录省市" align="center" min-width="160">
        <template #default="{ row }">
          <span>{{ row.loginProvinceCity || row.provinceCity || row.loginLocation || row.ipLocation || "--" }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>
</template>

<script setup name="Logininfor">
import { list, delLogininfor, cleanLogininfor, selectDeptName } from "@/api/system/logininfor";
import { getTeamTreeOptions } from "@/api/team/team";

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
const provinceOptions = ref([
  "北京市",
  "天津市",
  "河北省",
  "山西省",
  "内蒙古自治区",
  "辽宁省",
  "吉林省",
  "黑龙江省",
  "上海市",
  "江苏省",
  "浙江省",
  "安徽省",
  "福建省",
  "江西省",
  "山东省",
  "河南省",
  "湖北省",
  "湖南省",
  "广东省",
  "广西壮族自治区",
  "海南省",
  "重庆市",
  "四川省",
  "贵州省",
  "云南省",
  "西藏自治区",
  "陕西省",
  "甘肃省",
  "青海省",
  "宁夏回族自治区",
  "新疆维吾尔自治区",
]);

// 查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  ipaddr: undefined,
  userName: undefined,
  status: undefined,
  employeeName: undefined,
  loginProvince: undefined,
  loginChannel: undefined,
  orderByColumn: undefined,
  isAsc: undefined,
});

/** 查询登录日志列表 */
function getList() {
  loading.value = true;
  if (deptNames.value && deptNames.value.length > 0) {
    queryParams.value.deptNameList = String(deptNames.value);
  }
  const reqForm = JSON.parse(JSON.stringify(proxy.addDateRangeNew(queryParams.value, dateRange.value)));
  reqForm.deptNames = reqForm.deptNameList
  delete reqForm.infoIds
  delete reqForm.deptNameList
  list(reqForm).then((response) => {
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
/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  ids.value = [];
  getList();
}

function handleTabClick() {
  queryParams.value.loginChannel = activeTab.value === "all" ? undefined : activeTab.value;
  handleQuery();
}
/** 重置按钮操作 */
function resetQuery() {
  dateRange.value = [];
  proxy.resetForm("queryRef");
  deptNames.value = [];
  activeTab.value = "all";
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
  proxy.handleSelected(selection, row, ids, single, multiple, "infoId");
}

function handleSelectAll(selection) {
  proxy.handleSelectedAll(selection, logininforList, ids, single, multiple, "infoId");
}

getTeamTreeFun();
function getTeamTreeFun() {
  selectDeptName().then((res) => {
    teamOption.value = res.data;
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
  let req = proxy.addDateRangeNew(queryParams.value, dateRange.value)
  if (ids.value.length != 0) req.infoIds = ids.value;
  proxy.downloadforjson("system/logininfor/export", { ...req, }, `config_${new Date().getTime()}.xlsx`);
}

getList();
</script>
