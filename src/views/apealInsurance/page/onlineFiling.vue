<template>
  <div class="online-filing">
    <el-form
      class="form-content h-50 mt20"
      :class="{ 'h-auto': showSearch }"
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="82px"
    >
      <el-form-item label="资产包名称" prop="packageNameList">
        <el-select
          v-model="packageNameList"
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
          <el-option v-for="item in backList" :key="item" :label="item" :value="item" />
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
      <el-form-item label="原告" prop="plaintiff">
        <el-input
          v-model="queryParams.plaintiff"
          placeholder="请输入姓名"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="被告" prop="defendant">
        <el-input
          v-model="queryParams.defendant"
          placeholder="请输入姓名"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="是否失信被执行人" prop="autoReduction">
        <el-radio-group v-model="queryParams.autoReduction">
          <el-radio :label="0">是</el-radio>
          <el-radio :label="1">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="是否被限制高消费" prop="whetherToLimit">
        <el-radio-group v-model="queryParams.whetherToLimit">
          <el-radio :label="0">是</el-radio>
          <el-radio :label="1">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="案件量" style="width: 322px">
        <el-row>
          <el-col :span="11">
            <el-input v-model="queryParams.caseNumber1" clearable />
          </el-col>
          <el-col :span="2" class="text-center">
            <span>-</span>
          </el-col>
          <el-col :span="11">
            <el-input v-model="queryParams.caseNumber2" clearable />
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
    <div class="operation-area">
      <el-button :loading="loading" type="primary" @click="handleDownload"
        >户籍地法院检索</el-button
      >
    </div>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="未提交立案" name="2"></el-tab-pane>
      <el-tab-pane label="审核中" name="0"></el-tab-pane>
      <el-tab-pane label="立案不通过" name="1"></el-tab-pane>
      <el-tab-pane label="接受调解" name="3"></el-tab-pane>
      <el-tab-pane label="立案通过" name="4"></el-tab-pane>
    </el-tabs>

    <el-row class="mb8">
      <el-checkbox-group
        v-model="checkedType"
        @change="checkedTypeChange"
        :disabled="caseList.length === 0"
      >
        <el-checkbox
          v-for="item in checkStatus"
          :key="item.label"
          :label="item.label"
          :indeterminate="item.indeterminate"
        />
      </el-checkbox-group>
      <el-col class="ml20">
        <span>客户数量：</span
        ><span class="text-danger">{{ statistics.clientNum || 0 }}</span>
        <span>初始债权总额：</span>
        <span class="text-danger mr10">{{ statistics.totalEntrustMoney || 0 }}</span>
        <span>初始债权本金</span>
        <span class="text-danger mr10">{{ statistics.totalRemainingClaims || 0 }}</span>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const activeTab = ref("0");
const selectedArr = ref([]); //列表选中集合
const queryParams = reactive({
  caseId: undefined,
  plaintiff: undefined,
  defendant: undefined,
  autoReduction: undefined,
  whetherToLimit: undefined,
  caseNumber1: undefined,
  caseNumber2: undefined,
});

const statistics = ref({
  clientNum: 1825,
  totalEntrustMoney: "155544.00",
  totalRemainingClaims: '19100.00',
});
</script>

<style></style>
