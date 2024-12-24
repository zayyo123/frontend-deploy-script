<template>
  <div class="caseinfo-wrap ">
    <el-tabs v-model="activeName" class="pl20" @tab-click="handleClick">
      <el-tab-pane v-for="(val, key) in tabList" :label="key" :key="key" :name="key" />
    </el-tabs>
    <el-radio-group class="pl20 pb15" v-model="recordtype">
      <el-radio-button v-for="item in tabList[activeName]" :key="item.prop" :label="item.prop">
        {{ item.label }}
      </el-radio-button>
      <!-- <el-radio-button label="8" v-if="false">诉讼记录</el-radio-button> -->
    </el-radio-group>
    <!-- 调诉记录 -->
    <vMediation v-if="recordtype == 0" />

    <!-- 电调记录 -->
    <vElectric v-if="recordtype == 1" />

    <!-- 催收记录  -->
    <vUrge v-if="recordtype == 2" />

    <!-- 回款记录 -->
    <vPayment v-if="recordtype == 3" />

    <!-- 短信记录 -->
    <vNoteLog v-if="recordtype == 4" />

    <!-- 通话记录 -->
    <vCallLog v-if="recordtype == 5" />

    <!-- 协催记录 -->
    <vAssist v-if="recordtype == 6" />

    <!-- 减免记录 -->
    <vReduction v-if="recordtype == 7" />

    <!-- 诉讼记录 -->
    <vLawsuit v-if="recordtype == 8" />

    <!-- 便签记录 -->
    <vNote v-if="recordtype == 9" />

    <!-- 投诉记录 -->
    <vComplaint v-if="recordtype == 10" />

    <!-- 外访记录 -->
    <vOutside v-if="recordtype == 11" />

    <!-- 保全记录 -->
    <vAssure v-if="recordtype == 12" :webSide="tabList[activeName][recordtype]?.webSide" />

    <!-- 收费记录 -->
    <vCharge v-if="recordtype == 13" :webSide="tabList[activeName][recordtype]?.webSide" />
    <!-- 物流记录 -->
    <vLogistics v-if="recordtype == 14" />
    <!-- 工单记录 -->
    <vWorkRecord v-if="recordtype == 15" />

  </div>
</template>

<script setup>
import vUrge from "./recordTable/urge";
import vPayment from "./recordTable/payment";
import vNoteLog from "./recordTable/noteLog";
import vAssist from "./recordTable/assist";
import vReduction from "./recordTable/reduction";
import vLawsuit from "./recordTable/lawsuit";
import vNote from "./recordTable/note";
import vComplaint from "./recordTable/complaint";
import vOutside from "./recordTable/outside";
import vCallLog from "./recordTable/callLog";
import vMediation from "./recordTable/mediation";
import vElectric from "./recordTable/electric";
import vAssure from "./recordTable/assure";
import vCharge from "./recordTable/charge";
import vLogistics from "./recordTable/logistics";
import vWorkRecord from "./recordTable/workRecord";
const tabList = ref({
  "催收记录": [
    { label: '催收记录', prop: '2' },
    { label: '协催记录', prop: '6' },
    { label: '外访记录', prop: '11' },
  ],
  // "调执记录": [
  //   { label: '调执记录', prop: '0' },
  //   { label: '保全记录', prop: '12', webSide: 2 },
  //   { label: '收费记录', prop: '13', webSide: 2 },
  //   { label: '电话记录', prop: '1' },
  //   { label: '物流记录', prop: '14' },
  // ],
  "调诉执记录": [
    { label: '调诉执记录', prop: '8' },
    { label: '保全记录', prop: '12', webSide: 3 },
    { label: '收费记录', prop: '13', webSide: 3 },
    { label: '电话记录', prop: '1' },
    { label: '物流记录', prop: '14' },
  ],
  "公共记录": [
    { label: '回款记录', prop: '3' },
    { label: '减免记录', prop: '7' },
    { label: '投诉记录', prop: '10' },
    { label: '便签记录', prop: '9' },
    { label: '通话记录', prop: '5' },
    { label: '短信记录', prop: '4' },
    { label: '工单记录', prop: '15' },
  ],
})
const activeName = ref('催收记录')
const recordtype = ref('0')

watch(() => activeName.value, () => {
  recordtype.value = tabList.value[activeName.value] ? tabList.value[activeName.value][0].prop : '0'
}, { immediate: true, deep: true })
</script>

<style scoped></style>
