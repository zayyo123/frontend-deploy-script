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

      <!-- <right-toolbar :columns="columnsArray[recordtype]" :types="[3]"></right-toolbar> -->
    </div>
    <div style="padding-left: 20px">
      <!-- 催收记录 :columns="columnsArray[0]" -->
      <vUrge v-if="recordtype == 0" :dataList="result[0]" :loading="loading" />

      <!-- 回款记录 -->
      <vRepay v-else-if="recordtype == 1" :dataList="result[1]" :loading="loading" />

      <!-- 短信记录 -->
      <vNoteLog v-else-if="recordtype == 2" :dataList="result[2]" :loading="loading"/>

      <!-- 通话记录 -->
      <vCallLog v-else-if="recordtype == 3" :dataList="result[3]" :loading="loading" />

      <!-- 协催记录 -->
      <vAssist v-else-if="recordtype == 4" :dataList="result[4]" :loading="loading"/>

      <!-- 减免记录 -->
      <vReduction v-else-if="recordtype == 5" :dataList="result[5]" :loading="loading" />

      <!-- 诉讼记录 -->
      <vLawsuit v-else-if="recordtype == 6" :dataList="result[6]" :loading="loading" />

      <!-- 便签记录 -->
      <vNote v-else-if="recordtype == 7" :dataList="result[7]" :loading="loading"/>

      <!-- 投诉记录 -->
      <vComplaint v-else-if="recordtype == 8" :dataList="result[8]" />

      <!-- 外访记录 -->
      <vOutside v-else-if="recordtype == 9" :dataList="result[9]" />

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
import vUrge from "./recordtable/urge.vue";
import vRepay from "./recordtable/repay.vue";
import vNoteLog from "./recordtable/noteLog.vue";
import vAssist from "./recordtable/assist.vue";
import vReduction from "./recordtable/reduction.vue";
import vLawsuit from "./recordtable/lawsuit.vue";
import vNote from "./recordtable/note.vue";
import vComplaint from "./recordtable/complaint.vue";
import vOutside from "./recordtable/outside.vue";
import vCallLog from "./recordtable/callLog.vue";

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

//控制列显示/隐藏
const columnsArray = ref([
  [
    { key: 0, label: `催记时间`, visible: true },
    { key: 1, label: `联系人`, visible: true },
    { key: 2, label: `联系方式`, visible: true },
    { key: 3, label: `跟进状态`, visible: true },
    { key: 4, label: `催收状态`, visible: true },
    { key: 5, label: `沟通内容`, visible: true },
    { key: 6, label: `承诺还款信息/备注`, visible: true },
    { key: 7, label: `催收员`, visible: true },
    { key: 8, label: `联系渠道`, visible: true },
  ],
  [
    { key: 0, label: `登记时间`, visible: true },
    { key: 1, label: `登记人`, visible: true },
    { key: 2, label: `还款时间`, visible: true },
    { key: 3, label: `还款金额`, visible: true },
    { key: 4, label: `还款渠道`, visible: true },
    { key: 5, label: `订单号`, visible: true },
    { key: 6, label: `还款类型`, visible: true },
    { key: 7, label: `审核状态`, visible: true },
    { key: 8, label: `还款凭证`, visible: true },
  ],
  [
    { key: 0, label: `登记时间`, visible: true },
    { key: 1, label: `登记人`, visible: true },
    { key: 2, label: `还款时间`, visible: true },
    { key: 3, label: `还款金额`, visible: true },
    { key: 4, label: `还款渠道`, visible: true },
    { key: 5, label: `订单号`, visible: true },
    { key: 6, label: `还款类型`, visible: true },
    { key: 7, label: `审核状态`, visible: true },
    { key: 8, label: `还款凭证`, visible: true },
  ],
]);
</script>

<style scoped></style>
