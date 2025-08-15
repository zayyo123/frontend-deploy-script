<template>
  <div class="app-container">
    <el-form v-if="activeTab" :model="queryParams" ref="queryRef" :inline="true" @submit.native.prevent>
      <el-form-item label="策略名称" prop="strategyName">
        <el-input
          v-model="queryParams.strategyName"
          placeholder="请输入策略名称"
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
    <el-row :gutter="10" v-if="activeTab" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus"  v-hasPermi="[`system:tactic:${activeTab}:add`]" @click="add">新建策略</el-button>
      </el-col>
    </el-row>
    <el-tabs v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="分案策略" name="handOutCase" v-if="checkPermi(['system:tactic:handOutCase'])">
        <handOutCase v-if="activeTab == 'handOutCase'" key="handOutCase" :queryParams="queryParams" ref="handOutCaseRef" />
      </el-tab-pane>
      <el-tab-pane label="减免规则" name="deduct" v-if="checkPermi(['system:tactic:deduct'])">
        <deduct v-if="activeTab == 'deduct'" key="deduct" :queryParams="queryParams" ref="deductRef" />
      </el-tab-pane>
      <el-tab-pane label="计息方式" name="entrust"  v-if="checkPermi(['system:tactic:entrust'])">
        <entrust :queryParams="queryParams" ref="entrustRef" />
      </el-tab-pane>
    </el-tabs>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script setup name="Tactic">
import handOutCase from "./tactics/handOutCase";
import deduct from "./tactics/deduct";
import entrust from "./tactics/entrust";
import { checkPermi } from "@/utils/permission";

const { proxy } = getCurrentInstance();
const activeTab = ref("handOutCase");
const total = ref(0);
provide("total", total);

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    strategyName: undefined,
  },
});

const { queryParams } = toRefs(data);

/* 调用子组件获取列表 */
function getList() {
  nextTick(() => {
    let ref_name = activeTab.value + "Ref";
    proxy.$refs[ref_name].getList(queryParams.value);
  })
  
}
provide("getList", getList);

//打开新建/编辑策略
function add() {
  let ref_name = activeTab.value + "Ref";
  proxy.$refs[ref_name].opendialog("新建策略");
}

//检测权限
function checkPower(){
  if(checkPermi(['system:tactic:handOutCase'])){
    activeTab.value = "handOutCase";
  }else if(checkPermi(['system:tactic:deduct'])){
    activeTab.value = "deduct";
  }else if(checkPermi(['system:tactic:entrust'])){
    activeTab.value = "entrust";
  }else{
    activeTab.value = undefined;
  }
}
checkPower()

onMounted(() => {
  getList();
});

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef");
  handleQuery();
}

/** Tab点击 */
function tabChange() {
  nextTick(() => {
    handleQuery();
  });
}
</script>

<style lang="scss" scoped></style>
