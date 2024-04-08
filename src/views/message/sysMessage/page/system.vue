<template>
  <div>
    <el-row class="h32 mb8">
      <el-col :span="1.5">
        <el-button type="primary" v-hasPermi="['system:message:create']" plain @click="toAddmesg">发布消息</el-button>
      </el-col>
      <right-toolbar @queryTable="getList" :columns="columns" :types="[2, 3]" />
    </el-row>
    <el-table :data="dataList" v-loading="loading">
      <el-table-column
        label="消息类型"
        prop="noticeTypeInfo"
        key="noticeTypeInfo"
        align="center"
        v-if="columns[0].visible"
      />
      <el-table-column
        label="标题"
        prop="noticeTitle"
        key="noticeTitle"
        align="left"
        v-if="columns[1].visible"
      />
      <el-table-column
        label="推送方式"
        prop="pushModeInfo"
        key="pushModeInfo"
        align="center"
        v-if="columns[2].visible"
      />
      <el-table-column
        label="推送时间"
        prop="pushTime"
        key="pushTime"
        align="center"
        v-if="columns[3].visible"
      />

      <el-table-column
        label="推送人群"
        prop="pushCrowdInfo"
        key="pushCrowdInfo"
        align="center"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="状态"
        prop="pushStatus"
        key="pushStatus"
        align="center"
        v-if="columns[5].visible"
      />
      <el-table-column
        label="发布时间"
        prop="createBy"
        key="createBy"
        align="center"
        v-if="columns[6].visible"
        width="160"
      >
        <template #default="{ row }">
          <div>{{ row.createBy }}</div>
          <div>{{ row.createTime }}</div>
        </template>
      </el-table-column>
      <el-table-column
        label="最后修改人/修改时间"
        prop="updateBy"
        key="updateBy"
        align="center"
        v-if="columns[7].visible"
        width="160"
      >
        <template #default="{ row }">
          <div>{{ row.updateBy }}</div>
          <div>{{ row.updateTime }}</div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180">
        <template #default="{ row }">
          <el-button type="primary" link @click="toDetails(row)" v-hasPermi="['message:sysMessage:details']">详情</el-button>
          <el-button
            v-if="row.pushMode == '1' && row.pushStatus != '已发送'"
            type="primary"
            link
            @click="toEdit(row)"
            v-hasPermi="['message:sysMessage:edit']"
            >修改</el-button
          >
          <el-button type="primary" v-hasPermi="['message:sysMessage:del']" link @click="toDelete(row)">删除</el-button>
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
  </div>
</template>

<script setup>
import { messageList, deleteMesg } from "@/api/message/sysMessage";

const router = useRouter();
const { proxy } = getCurrentInstance();

const noticeType = inject("noticeType");
watch(
  () => noticeType.value,
  (newval) => {
    if (newval == "1") {
      queryParams.value.noticeType = newval;
      getList();
    }
  }
);

const loading = ref(false);
const dataList = ref([]);
const total = ref(0);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  noticeType: noticeType.value,
});

const columns = ref([
  { key: 0, label: `消息类型`, visible: true },
  { key: 1, label: `标题`, visible: true },
  { key: 2, label: `推送方式`, visible: true },
  { key: 3, label: `推送时间`, visible: true },
  { key: 4, label: `推送人群`, visible: true },
  { key: 5, label: `状态`, visible: true },
  { key: 6, label: `发布时间`, visible: true },
  { key: 7, label: `最后修改人/修改时间`, visible: true },
]);

//跳转
function toAddmesg() {
  router.push(`/message/sysMessage-auth/addmesg/*`);
}

//获取列表
function getList() {
  loading.value = true;
  messageList(queryParams.value)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

//详情
function toDetails(row) {
  router.push(`/message/sysMessage-auth/details/${row.noticeId}`);
}

//编辑
function toEdit(row) {
  router.push(`/message/sysMessage-auth/addmesg/${row.noticeId}`);
}

//删除
function toDelete(row) {
  proxy.$modal
    .confirm(`是否确认删除标题为${row.noticeTitle}的数据项`)
    .then(() => {
      loading.value = true;
      return deleteMesg(row.noticeId);
    })
    .then(() => {
      proxy.$modal.msgSuccess("删除成功！");
      getList();
    }).catch((err)  =>{
      loading.value = false;
    });
}

//消息类型转换 （1-系统通知;2-公告/公示;3-知识库）101-业务进度提醒，102-审批提醒，103-工单反馈
function noticeTypeChange(row) {
  let obj = {
    1: "系统通知",
    2: "公告/公示",
    3: "知识库",
    101: "业务进度提醒",
    102: "审批提醒",
    103: "工单反馈",
  };
  return obj[row.noticeType] || "--";
}
</script>

<style scoped></style>
