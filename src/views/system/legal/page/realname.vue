<template>
  <div>
    <div class="title mb20">
      <span>开启后，所有的登录账号必须实名认证后才能登录。</span>
      <el-switch
        class="myswitch ml20"
        v-model="state"
        active-color="#2ECC71"
        :active-value="0"
        :inactive-value="1"
        active-text="开"
        inactive-text="关"
        @change="change"
        v-if="checkPermi(['system:realname:status'])"
      ></el-switch>
    </div>
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch">
      <el-input v-show="false" />
      <el-form-item prop="searchValue">
        <el-input
          v-model="queryParams.searchValue"
          placeholder="请输入搜索关键词"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain :disabled="single || loading" @click="manMadePass" v-hasPermi="['system:realname:pass']"
          >人工通过</el-button
        >
      </el-col>
      <right-toolbar
        v-model:showSearch="showSearch"
        @queryTable="getList"
        :columns="columns"
      ></right-toolbar>
    </el-row>

    <el-table
      v-loading="loading"
      :data="dataList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="50" align="center" />
      <el-table-column
        label="所属公司"
        align="center"
        key="companyName"
        prop="companyName"
        show-overflow-tooltip
        v-if="columns[0].visible"
      />
      <el-table-column
        label="所属账号"
        align="center"
        key="userName"
        prop="userName"
        v-if="columns[1].visible"
      />
      <el-table-column
        label="成员姓名"
        align="center"
        key="nickName"
        prop="nickName"
        v-if="columns[2].visible"
      />
      <el-table-column
        label="工号"
        align="center"
        key="employeeId"
        prop="employeeId"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="手机号码"
        align="center"
        key="phonenumber"
        prop="phonenumber"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="证件号码"
        align="center"
        key="identityNumber"
        prop="identityNumber"
        v-if="columns[5].visible"
      />
      <el-table-column
        label="状态"
        align="center"
        key="authenticationStatusInfo"
        prop="authenticationStatusInfo"
        v-if="columns[6].visible"
      />
    </el-table>
    <pagination
      v-show="total >= 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script setup>
import {
  getVerifiedSwitch,
  updateVerifiedSwitch,
  getRealNameAuthList,
  manualPass,
} from "@/api/system/legal/realname";
const { proxy } = getCurrentInstance();
import { checkPermi } from "@/utils/permission";

const state = ref(1);

const showSearch = ref(true);
const total = ref(0);
const single = ref(true);
const loading = ref(false);
const dataList = ref([]);
const userIds = ref([]);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    searchValue: undefined,
  },
});

const columns = ref([
  { key: 0, label: `所属公司`, visible: true },
  { key: 1, label: `所属账号`, visible: true },
  { key: 2, label: `成员姓名`, visible: true },
  { key: 3, label: `工号`, visible: true },
  { key: 4, label: `手机号码`, visible: true },
  { key: 5, label: `证件号码`, visible: true },
  { key: 6, label: `状态`, visible: true },
]);

const { queryParams } = toRefs(data);

//获取实名开关
function getRealNameSwitch() {
  getVerifiedSwitch().then((res) => {
    state.value = res.data.state;
  });
}
getRealNameSwitch();

//开关
function change(val) {
  updateVerifiedSwitch({ state: val })
    .then(() => {})
    .catch(() => {
      getRealNameSwitch();
    });
}

//获取列表
function getList() {
  loading.value = true;
  getRealNameAuthList(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置搜索
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    searchValue: undefined,
  };
  getList();
}

//选择表格
function handleSelectionChange(selection) {
  single.value = !(selection.length > 0);
  userIds.value = selection.map((item) => item.userId);
}

//人工通过
function manMadePass() {
  proxy.$modal
    .confirm("是否人工通过所选账号的实名认证！？")
    .then(function () {
      loading.value = true;
      return manualPass(userIds.value);
    })
    .then(() => {
      proxy.$modal.msgSuccess("操作成功！");
      getList();
    })
    .catch(() => {loading.value = false;})
}
</script>

<style scoped>
.title {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}
</style>
