<template>
  <div class="caseinfo-wrap">
    <div class="pd20">
      <el-radio-group v-model="recordtype" @change="tabChange()">
        <el-radio-button label="0">催收记录</el-radio-button>
        <el-radio-button label="1">回款记录</el-radio-button>
        <el-radio-button label="2">短信记录</el-radio-button>
        <el-radio-button label="3">通话记录</el-radio-button>
        <el-radio-button label="4">协催记录</el-radio-button>
        <el-radio-button label="5">减免记录</el-radio-button>
        <el-radio-button label="6">诉讼记录</el-radio-button>
        <el-radio-button label="7">便签记录</el-radio-button>
        <el-radio-button label="8">投诉记录</el-radio-button>
        <el-radio-button label="9">外访记录</el-radio-button>
      </el-radio-group>

    </div>

    <!-- 催收记录  -->
    <vUrge v-show="recordtype == 0" :dataList="result[0]" :loading="loading" />

    <!-- 回款记录 -->
    <vRepay v-show="recordtype == 1" :dataList="result[1]" :loading="loading" />

    <!-- 短信记录 -->
    <vNoteLog v-show="recordtype == 2" :dataList="result[2]" />

    <!-- 通话记录 -->
    <vCallLog v-show="recordtype == 3" :dataList="result[3]" :loading="loading" />

    <!-- 协催记录 -->
    <vAssist v-show="recordtype == 4" :dataList="result[4]" />

    <!-- 减免记录 -->
    <vReduction v-show="recordtype == 5" :dataList="result[5]" />

    <!-- 诉讼记录 -->
    <vLawsuit v-show="recordtype == 6" :dataList="result[6]" />

    <!-- 便签记录 -->
    <vNote v-show="recordtype == 7" :dataList="result[7]" />

    <!-- 投诉记录 -->
    <vComplaint v-show="recordtype == 8" :dataList="result[8]" />

    <!-- 外访记录 -->
    <vOutside v-show="recordtype == 9" :dataList="result[9]" />

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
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

function tabChange() {
  queryParams.value.pageNum = 1;
  getList();
}

const recordtype = ref("0");
const apis = [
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
});

//获取列表数据
function getList() {
  loading.value = true;
  apis[recordtype.value](queryParams.value).then((res) => {
    console.log(res.rows);
    loading.value = false;
    result.value[recordtype.value] = res.rows;
    total.value = res.total;
  }).finally(() => loading.value = false);
}

onMounted(() => {
  getList();
});
</script>

<style scoped></style>
