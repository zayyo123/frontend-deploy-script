<template>
  <div class="app-container">
    <!-- 无权限提示 -->
    <el-empty
      v-if="hasNoPermission"
      description="暂无权限访问此页面内容"
    ></el-empty>

    <!-- 有权限时显示标签页 -->
    <template v-else>
      <el-tabs v-model="activeName" class="demo-tabs" @tab-click="handleClick">
        <el-tab-pane v-if="hasGeneralPermi" name="0">
          <template #label>
            <span class="custom-tabs-label">
              <span style="margin-right: 5px">通用结算配置</span>
              <el-tooltip
                effect="dark"
                content="按月配置执行优先级＞机构结算配置，若无按月配置时将执行通用配置"
                placement="top-start"
              >
                <el-icon
                  style="
                    cursor: pointer;
                    font-size: 16px;
                    color: #97a8be !important;
                  "
                >
                  <InfoFilled />
                </el-icon>
              </el-tooltip>
            </span>
          </template>
        </el-tab-pane>
        <el-tab-pane
          v-if="hasMonthPermi"
          label="按月结算配置"
          name="1"
        ></el-tab-pane>
        <el-tab-pane
          v-if="hasPresetPermi"
          label="结算方案预设"
          name="2"
        ></el-tab-pane>
        <el-tab-pane
          v-if="hasRewardPunishPermi"
          label="奖惩项配置"
          name="3"
        ></el-tab-pane>
      </el-tabs>

      <generalSet v-if="activeName === '0' && hasGeneralPermi" />
      <monthSet v-if="activeName === '1' && hasMonthPermi" />
      <preset v-if="activeName === '2' && hasPresetPermi" />
      <rewardPunish v-if="activeName === '3' && hasRewardPunishPermi" />
    </template>
  </div>
</template>

<script setup name="TeamSettlementConfig">
import { checkPermi } from "@/utils/permission";
import generalSet from "./page/generalSet.vue";
import monthSet from "./page/monthSet.vue";
import preset from "./page/preset.vue";
import rewardPunish from "./page/rewardPunish.vue";


const activeName = ref(null);

// 权限判断
const hasGeneralPermi = computed(() =>
  checkPermi(["serviceFee:teamSettlementConfig:general"]),
);
const hasMonthPermi = computed(() =>
  checkPermi(["serviceFee:teamSettlementConfig:month"]),
);
const hasPresetPermi = computed(() =>
  checkPermi(["serviceFee:teamSettlementConfig:preset"]),
);
const hasRewardPunishPermi = computed(() =>
  checkPermi(["serviceFee:teamSettlementConfig:rewardPunish"]),
);

// 判断是否没有任何权限
const hasNoPermission = computed(
  () =>
    !hasGeneralPermi.value &&
    !hasMonthPermi.value &&
    !hasPresetPermi.value &&
    !hasRewardPunishPermi.value,
);

// 初始化时设置第一个有权限的 tab 为默认值
onMounted(() => {
  if (hasGeneralPermi.value) {
    activeName.value = "0";
  } else if (hasMonthPermi.value) {
    activeName.value = "1";
  } else if (hasPresetPermi.value) {
    activeName.value = "2";
  } else if (hasRewardPunishPermi.value) {
    activeName.value = "3";
  }
});
</script>

<style lang="scss" scoped>
.custom-tabs-label {
  display: flex;
  align-items: center;
}
</style>
