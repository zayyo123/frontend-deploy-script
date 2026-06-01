<template>
  <div class="app-container">
    <el-radio-group v-model="radioType">
      <el-radio-button label="0" v-hasPermi="['assets:importLog:exportCase']">导入案件</el-radio-button>
      <el-radio-button label="1" v-hasPermi="['assets:importLog:exportPerson']">导入联系人</el-radio-button>
      <el-radio-button label="2" v-hasPermi="['assets:importLog:exportReply']">导入还款计划</el-radio-button>
      <el-radio-button label="3" v-hasPermi="['assets:importLog:exportNote']">导入催记</el-radio-button>
      <el-radio-button label="4" v-hasPermi="['assets:importLog:exportBatch']">导入批量操作</el-radio-button>
      <el-radio-button label="5" v-hasPermi="['assets:importLog:exportData']">导入资料</el-radio-button>
      <el-radio-button label="6" v-hasPermi="['assets:importLog:recordRecord']">导入录音</el-radio-button>
      <el-radio-button label="7" v-hasPermi="['assets:importLog:imClearCertificate']">导入结清证明</el-radio-button>
      <el-radio-button label="8" v-hasPermi="['assets:importLog:imTargetAgency']">导入机构目标</el-radio-button>
      <el-radio-button label="9" v-hasPermi="['assets:importLog:imExclusiveAccount']">导入专属账号</el-radio-button>
      <el-radio-button label="10" v-hasPermi="['system:exportLog:publicArchive']">导入档案</el-radio-button>
    </el-radio-group>
    <!-- 导入案件列表 -->
    <imCase v-if="radioType === '0'" />

    <!-- 导入联系人 -->
    <imContact v-if="radioType === '1'" />

    <!-- 导入还款计划 -->
    <imPlan v-if="radioType === '2'" />

    <!-- 导入催记 -->
    <imUrage v-if="radioType === '3'" />

    <!-- 导入催记 -->
    <imBatch v-if="radioType === '4'" />
    <!-- 导入资料 -->
    <imData v-if="radioType === '5'" />
    <!-- 导入录音 -->
    <imReocrd v-if="radioType === '6'" />
    <!-- 导入结清证明 -->
    <imClearCertificate v-if="radioType === '7'" />
    <!-- 导入机构目标 -->
    <imTargetAgency v-if="radioType === '8'" />
    <!-- 导入专属账号 -->
    <imExclusiveAccount v-if="radioType === '9'" />
    <!-- 导入档案 -->
    <imArchive v-if="radioType === '10'" />
  </div>
</template>

<script setup name="ImportLog">
import imCase from "./table/imCase.vue";
import imContact from "./table/imContact.vue";
import imPlan from "./table/imPlan.vue";
import imUrage from "./table/imUrge.vue";
import imBatch from "./table/imBatch.vue";
import imData from "./table/imData.vue";
import imReocrd from "./table/imReocrd.vue";
import imClearCertificate from "./table/imClearCertificate.vue";
import imTargetAgency from "./table/imTargetAgency.vue";
import imExclusiveAccount from "./table/imExclusiveAccount.vue";
import imArchive from "./table/imArchive.vue";
const { proxy } = getCurrentInstance();
const route = useRoute();
const radioType = ref();
onBeforeMount(() => {
  radioType.value = route.query.type || "0";
});

</script>

<style scoped>
.hint-flex {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  font-size: 14px;
}

.hint-item {
  font-size: 18px;
  color: #5a5e66;
  cursor: pointer;
}

.info-tip {
  border: unset;
}
</style>
