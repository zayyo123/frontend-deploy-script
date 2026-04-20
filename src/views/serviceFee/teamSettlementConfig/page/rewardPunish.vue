<template>
  <div>
    <div class="mb20 ml20">
      <el-button
        type="primary"
        :loading="subloading"
        v-hasPermi="['serviceFee:teamSettlementConfig:rewardPunish:add']"
        @click="edit"
      >
        奖罚设置
      </el-button>
    </div>
    <el-table v-loading="loading" :data="awardList">
      <el-table-column
        label="奖罚名称"
        prop="rewardName"
        key="rewardName"
        align="center"
      />
      <el-table-column
        label="属性"
        prop="positiveNegative"
        key="positiveNegative"
        align="center"
      >
        <template #default="{ row }">
          <div>
            {{ row.positiveNegative == 2 ? "-" : "+" }}
            {{
              row.rewardName == "超额奖励"
                ? row.floatingRate + "%"
                : row.floatingRate
            }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="状态" prop="state" key="state" align="center">
        <template #default="{ row }">
          <div>
            <el-switch
              v-model="row.state"
              :active-value="1"
              :inactive-value="2"
              :disabled="
                !checkPermi([
                  'serviceFee:teamSettlementConfig:rewardPunish:switch',
                ])
              "
              @click="
                checkPermi([
                  'serviceFee:teamSettlementConfig:rewardPunish:switch',
                ])
                  ? handleStateChange(row)
                  : null
              "
            />
          </div>
        </template>
      </el-table-column>
      <el-table-column label="备注" prop="remarks" key="remarks" align="center">
        <template #default="{ row }">
          <Tooltip :content="row.remarks" :length="50" />
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="{ row }">
          <el-button
            type="text"
            :loading="loading"
            v-hasPermi="['serviceFee:teamSettlementConfig:rewardPunish:edit']"
            @click="edit(row.rewardName, row.id)"
          >
            编辑
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
    <RewardPunishSetting ref="RewardPunishSettingRef" :getList="getList" />
  </div>
</template>

<script setup>
import { updateAwardSetting, getAwardSetting } from "@/api/finance/rateSetting";

import { checkPermi } from "@/utils/permission";
import RewardPunishSetting from "./drawer/rewardPunishSetting.vue";

const { proxy } = getCurrentInstance();

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});
const subloading = ref(false);
const total = ref(0);
const loading = ref(false);
const awardList = ref([]);

//获取产品列表
function getList() {
  loading.value = true;
  getAwardSetting(queryParams.value)
    .then((res) => {
      total.value = res.total;
      awardList.value = res.rows;
    })
    .finally(() => (loading.value = false));
}
getList();

// 改变状态
function handleStateChange(row) {
  updateAwardSetting(row).then((res) => {
    proxy.$modal.msgSuccess("设置成功！");
    getList();
  });
}

//弹窗
function edit(rewardName, id) {
  let title = id ? "编辑" : "奖罚设置";
  let isExcess = false;
  if (rewardName == "超额奖励") {
    title = "超额奖励设置";
    isExcess = true;
  }
  proxy.$refs["RewardPunishSettingRef"].openDialog({ title, isExcess, id });
}
</script>

<style lang="scss" scoped>
.home-style {
  font-size: 16px;
  color: #606266;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  cursor: pointer;
}

.custom-tree-node {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;

  :deep(.el-button + .el-button) {
    margin-left: 4px;
  }
}

.el-tree-node__label {
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.payment-period {
  input {
    width: 120px !important;
  }
}

.explain {
  display: flex;
  color: #aa1628;

  .explain-left {
    width: 160px;
    text-align: right;
  }
}
</style>
