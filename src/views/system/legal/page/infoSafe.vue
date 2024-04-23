<template>
  <div>
    <div class="title mb20">
      <span>开启后,系统中相关字段信息将强制脱敏</span>
      <el-switch
        class="myswitch ml20"
        v-model="mainSwitch.state"
        active-color="#2ECC71"
        :active-value="0"
        :inactive-value="1"
        active-text="开"
        inactive-text="关"
        @change="mainSwitchchange"
        v-if="checkPermi(['system:infoSafe:allStatus'])"
      ></el-switch>
    </div>
    <el-table :data="dataList">
      <el-table-column
        label="字段"
        prop="legalName"
        align="center"
        width="150"
      ></el-table-column>
      <el-table-column label="状态" prop="state" align="center" width="150">
        <template #default="{ row }">
          <el-switch
            class="myswitch"
            v-model="row.state"
            active-color="#2ECC71"
            :active-value="0"
            :inactive-value="1"
            active-text="开"
            inactive-text="关"
            :disabled="mainSwitch.state === 1"
            v-if="checkPermi(['system:infoSafe:status'])"
            @change="itemChange(row)"
          ></el-switch>
        </template>
      </el-table-column>
      <el-table-column
        label="脱敏规则"
        prop="remark"
        align="center"
        show-overflow-tooltip
      ></el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { getInfoSecurity, updaetInfoSecurityState } from "@/api/system/legal/infoSafe";
import { checkPermi } from "@/utils/permission";
const { proxy } = getCurrentInstance();
const mainSwitch = ref({
  state: 1,
});
const dataList = ref([]);

//获取列表
function getList() {
  getInfoSecurity().then((res) => {
    mainSwitch.value = res.data.mainSwitch || {};
    dataList.value = res.data.item || [];
  });
}
getList();

//主开关
function mainSwitchchange() {
  updaetInfoSecurityState(mainSwitch.value)
    .then(() => {})
    .catch(() => {
      getList();
    });
}

//列表开关
function itemChange(row) {
  updaetInfoSecurityState(row)
    .then(() => {})
    .catch(() => {
      getList();
    });
}
</script>

<style scoped>
.title {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}
</style>
