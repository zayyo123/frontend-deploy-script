<template>
  <div style="height: calc(100vh - 203px); overflow: auto; padding-bottom: 20px">
    <el-form
      class="form-content"
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="机构名称" prop="outsourcingTeamId">
        <el-select
          v-model="queryParams.outsourcingTeamId"
          placeholder="请输入或选择机构名称"
          clearable
          filterable
          :reserve-keyword="false"
          :loading="selectLoading"
          @visible-change="OwnerList"
          style="width: 240px"
        >
          <el-option
            v-for="item in entrusts"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="时间" style="width: 336px">
        <el-date-picker
          v-model="queryParams.time"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="催收状态" prop="urgeState">
        <el-select
          v-model="queryParams.urgeState"
          placeholder="请输入或选择催收状态"
          clearable
          filterable
          :reserve-keyword="false"
          :loading="selectLoading"
          @visible-change="UrgeState"
          style="width: 240px"
        >
          <el-option
            v-for="item in backs"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
        >搜索</el-button
      >
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
    <!-- 每日联系情况 -->
    <dailyInfoVue class="mb20" :queryParams="{ ...query, teamLevelType: '催收类' }" />

    <!-- 催收状态分布--委外机构 -->
    <urgeStateTeam class="mb20" :queryParams="{ ...query, teamLevelType: '催收类' }" />

    <!-- 催收状态分布-联络结果 -->
    <urgeStateResult :queryParams="{ ...query, teamLevelType: '催收类' }" />
  </div>
</template>

<script setup>
import dailyInfoVue from "./report/dailyInfo.vue";
import urgeStateTeam from "./report/urgeStateTeam.vue";
import urgeStateResult from "./report/urgeStateResult.vue";
import { getOwners, getFollowUpState, getUrgeState } from "@/api/assets/casemanage.js";
import { getTeamTreeOptions } from "@/api/team/team";

const { proxy } = getCurrentInstance();

const selectLoading = ref(false);
const entrusts = ref([]);
const backs = ref([]);
const queryParams = ref({
  outsourcingTeamId: undefined,
  time: [],
  urgeState: undefined,
  teamLevelType: "催收类",
});
const query = ref({});
const rangFileds = ["time"];

//获取转让方
function OwnerList(val) {
  if (!val) return;
  selectLoading.value = true;
  getTeamTreeOptions()
    .then((res) => {
      entrusts.value = res.data;
    })
    .finally(() => {
      selectLoading.value = false;
    });
}

//催收状态
function UrgeState(val) {
  if (!val) return;
  selectLoading.value = true;
  getUrgeState()
    .then((res) => {
      backs.value = res.data;
    })
    .finally(() => {
      selectLoading.value = false;
    });
}

//搜索
function handleQuery() {
  query.value = proxy.addFieldsRange(queryParams.value, rangFileds);
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    outsourcingTeamId: undefined,
    time: [],
    urgeState: undefined,
    teamLevelType: "催收类",
  };
  query.value = proxy.addFieldsRange(queryParams.value, rangFileds);
}
</script>

<style scoped>
:deep(.warp .title) {
  margin: 20px 0 10px;
  color: #888888;
  background-color: #f9f9f9;
  line-height: 38px;
  padding-left: 20px;
}
</style>
