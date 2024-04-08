<template>
  <div class="caseinfo-wrap">
    <div class="pd20">
      <el-radio-group v-model="recordtype" @change="tabChange()">
        <el-radio-button label="0">调诉记录</el-radio-button>
        <el-radio-button label="1">电调记录</el-radio-button>
        <el-radio-button label="2">催收记录</el-radio-button>
        <el-radio-button label="3">回款记录</el-radio-button>
        <el-radio-button label="4">短信记录</el-radio-button>
        <el-radio-button label="5">通话记录</el-radio-button>
        <el-radio-button label="6">协催记录</el-radio-button>
        <el-radio-button label="7">减免记录</el-radio-button>
        <el-radio-button label="8">诉讼记录</el-radio-button>
        <el-radio-button label="9">便签记录</el-radio-button>
        <el-radio-button label="10">投诉记录</el-radio-button>
        <el-radio-button label="11">外访记录</el-radio-button>
      </el-radio-group>

    </div>
    <div style="padding-left: 20px">
      <!-- 催收记录  -->
      <vElectric v-if="recordtype == 0" :dataList="result[0]" :loading="loading" />
      <!-- 催收记录  -->
      <vMediation v-if="recordtype == 1" :dataList="result[0]" :loading="loading" />
      <!-- 催收记录  -->
      <vUrge v-if="recordtype == 2" :dataList="result[0]" :loading="loading" />

      <!-- 回款记录 -->
      <vRepay v-else-if="recordtype == 3" :dataList="result[1]" :loading="loading" />

      <!-- 短信记录 -->
      <vNoteLog v-else-if="recordtype == 4" :dataList="result[2]" :loading="loading"/>

      <!-- 通话记录 -->
      <vCallLog v-else-if="recordtype == 5" :dataList="result[3]" :loading="loading" />

      <!-- 协催记录 -->
      <vAssist v-else-if="recordtype == 6" :dataList="result[4]" :loading="loading"/>

      <!-- 减免记录 -->
      <vReduction v-else-if="recordtype == 7" :dataList="result[5]" :loading="loading" />

      <!-- 诉讼记录 -->
      <vLawsuit v-else-if="recordtype == 8" :dataList="result[6]" :loading="loading" />

      <!-- 便签记录 -->
      <vNote v-else-if="recordtype == 9" :dataList="result[7]" :loading="loading"/>

      <!-- 投诉记录 -->
      <vComplaint v-else-if="recordtype == 10" :dataList="result[8]" :loading="loading" />

      <!-- 外访记录 -->
      <vOutside v-else-if="recordtype == 11" :dataList="result[9]" :loading="loading" />

    </div>
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script setup>
import vUrge from "./recordtable/urge";
import vRepay from "./recordtable/repay";
import vNoteLog from "./recordtable/noteLog";
import vAssist from "./recordtable/assist";
import vReduction from "./recordtable/reduction";
import vLawsuit from "./recordtable/lawsuit";
import vNote from "./recordtable/note";
import vComplaint from "./recordtable/complaint";
import vOutside from "./recordtable/outside";
import vCallLog from "./recordtable/callLog";
import vElectric from "./recordtable/electric";
import vMediation from "./recordtable/mediation";

import {
  getUrge,
  getRepay,
  getNoteLog,
  getCallLog,
  getAssist,
  getReduction,
  getLawsuit,
  getNote,
  getComplaint,
  getOutside,
} from "@/api/details/details.js";
import {watch} from "vue";

const props = defineProps({
  caseId: {
    type: [String, Number],
  },
});

const total = ref(0);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    caseId: props.caseId,
  },
});

const loading = ref(false);

const { queryParams } = toRefs(data);
const recordtype = ref("0");
const apis = [
  getUrge,
  getUrge,
  getUrge,
  getRepay,
  getNoteLog,
  getCallLog,
  getAssist,
  getReduction,
  getLawsuit,
  getNote,
  getComplaint,
  getOutside,
];
const result = ref({
  0: [],
  1: [],
  2: [],
  3: [],
  4: [],
  5: [],
  6: [],
  7: [],
  8: [],
  9: [],
  10: [],
  11: [],
});

function tabChange() {
  queryParams.value.pageNum = 1;
  getList();
}
watch (()=>recordtype.value, ()=>{
  console.log(recordtype.value)
},{

})
//获取列表数据
function getList() {
  loading.value = true;
  apis[recordtype.value](queryParams.value).then((res) => {
    loading.value = false;
    result.value[recordtype.value] = res.rows;
    total.value = res.total;
  });
}

onMounted(() => {
  getList();
});

</script>

<style scoped></style>
