<template>
  <el-dialog title="提示" v-model="open" append-to-body :before-close="cancel">
    <el-form v-if="handletype == 2" :model="stayCaseform" :rules="stayCaserules" ref="stayCaseformRef"
      label-width="106px">
      <el-form-item label="选择留案时间" prop="stayCaseDate">
        <el-date-picker v-model="stayCaseform.stayCaseDate" value-format="YYYY-MM-DD" type="date" placeholder="请选择时间"
          style="width: 200px" />
      </el-form-item>
    </el-form>
    <table class="my-table" v-loading="loading">
      <thead>
        <tr class="text-left">
          <td colspan="4">案件信息</td>
        </tr>
      </thead>
      <tbody class="text-center">
        <tr>
          <td>案件总量</td>
          <td>总金额</td>
          <td v-show="handletype != 4">已分配</td>
          <td v-show="handletype != 4">未分配</td>
        </tr>
        <tr>
          <td>{{ proxy.formatCountWithComma(data.caseNum || 0) }}</td>
          <td>{{ numFilter(data.totalMoney || 0) }}</td>
          <td v-show="handletype != 4">{{ proxy.formatCountWithComma(data.assignedNum || 0) }}</td>
          <td v-show="handletype != 4">{{ proxy.formatCountWithComma(data.unAssignedNum || 0) }}</td>
        </tr>
      </tbody>
    </table>
    <div class="hint text-danger mt10">{{ hint }}</div>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" :loading="subloading" @click="submit">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { queryAllid, reclaimCase, sendBackCase, stayCase, stopUrging, recoverCase, queryAllIdRestore } from "@/api/assets/casemanage.js";

import { numFilter } from "@/utils/common";
const props = defineProps({
  checkedType: {
    //本页选中，搜索结果选中
    type: String,
  },
  query: {
    //查询条件
    type: Object,
  },
  selected: {
    //表格选中
    type: Array,
  },
  caseIds: {
    type: Array,
  },
});
const { proxy } = getCurrentInstance();
const emits = defineEmits(["querylist"]);

const reqarr = ref([reclaimCase, sendBackCase, stayCase, stopUrging, recoverCase]);
const handletype = ref(undefined);
const open = ref(false);
const hint = ref("testsetestset");
const loading = ref(false);
const subloading = ref(false);
const data = ref({
  caseNum: 0,
  totalMoney: 0,
  assignedNum: 0,
  unAssignedNum: 0,
  caseIds: [],
});

const formData = reactive({
  stayCaseform: {},
  stayCaserules: {
    stayCaseDate: [{ required: true, message: "请选择留案时间！", trigger: "change" }],
  },
});
const { stayCaseform, stayCaserules } = toRefs(formData);

//打开弹窗
async function openDialog(type, row) {
  console.log(type);
  console.log(row);
  handletype.value = type;
  const hint_arr = [
    "此操作将会对案件进行回收, 是否继续?",
    "此操作将会对案件进行退案, 是否继续?",
    "此操作将会对案件进行留案, 是否继续?",
    "此操作会将案件状态设置为停催且无法做催记, 是否继续?",
    "此操作将会把停催的案件恢复成资产未分配状态, 是否继续?",
  ];
  hint.value = hint_arr[type];
  open.value = true;

  if (type === 4 && row) {
    //单个恢复案件操作
    data.value.caseNum = 1;
    data.value.totalMoney = row.clientMoney;
    data.value.caseIds = [row.caseId];
  } else {
    loading.value = true;
    await handledata().then((res) => {
      loading.value = false;
    });
  }
}

//数据处理
function handledata() {
  return new Promise((reslove, reject) => {
    if (props.checkedType === "本页选中" || !props.checkedType) {
      let unAssignedNum = []; //未分配
      let assignedNum = []; //已分配
      data.value.caseNum = props.selected.length; //案件总量
      props.selected.map((item) => {
        data.value.totalMoney += item.clientMoney * 10000;
        if (item.caseStateStr === "未分配") {
          unAssignedNum.push(item);
        } else if (item.caseStateStr === "已分配") {
          assignedNum.push(item);
        }
      });
      data.value.totalMoney = data.value.totalMoney / 10000;
      data.value.unAssignedNum = unAssignedNum.length; //未分配量
      data.value.assignedNum = assignedNum.length; //已分配量
      data.value.caseIds = props.caseIds; //案件id集合
      reslove(true);
    } else {
      let query = JSON.parse(JSON.stringify(props.query));
      delete query.pageNum;
      delete query.pageSize;
      const reqApi = handletype.value == 4 ? queryAllIdRestore : queryAllid
      reqApi(query)
        .then((res) => {
          data.value = res.data;
          reslove(true);
        })
        .catch(() => {
          reslove(false);
        });
    }
  });
}

//取消
function cancel() {
  data.value = {
    caseNum: 0,
    totalMoney: 0,
    assignedNum: 0,
    unAssignedNum: 0,
    caseIds: [],
  };
  if (stayCaseform.value.stayCaseDate) {
    stayCaseform.value = {
      stayCaseDate: undefined,
    };
    proxy.$refs["stayCaseformRef"].resetFields();
  }
  open.value = false;
}

//提交操作数据
function submit() {
  let query = JSON.parse(JSON.stringify(props.query));
  delete query.pageNum;
  delete query.pageSize;
  let req = {
    caseIds: data.value.caseIds,
    queryParams: query,
    allQuery: query.allQuery
  };
  // query.queryParams = {
  //   allQuery: query.allQuery
  // } 
  // Object.assign(req, query);
  let i = handletype.value;
  subloading.value = true;
  if (handletype.value == 2) {
    //留案
    proxy.$refs["stayCaseformRef"].validate((valid) => {
      if (valid) {
        req.stayCaseDate = stayCaseform.value.stayCaseDate;
        callApi(req, i);
      } else {
        subloading.value = false;
      }
    });
  } else {
    callApi(req, i);
  }
}

//调用api
function callApi(req, i) {
  reqarr.value[i](req)
    .then((res) => {
      proxy.$modal.msgSuccess(res.msg);
      subloading.value = false;
      emits("querylist");
      cancel();
    })
    .catch(() => {
      subloading.value = false;
    });
}

defineExpose({
  openDialog,
});
</script>

<style scoped>
.hint {
  font-size: 14px;
}
</style>
