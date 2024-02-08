<template>
  <div>
    <el-row class="h32 mb8">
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
        label="内容"
        prop="noticeContent"
        key="noticeContent"
        align="left"
        v-if="columns[2].visible"
      />
      <el-table-column
        label="推送方式"
        prop="pushModeInfo"
        key="pushModeInfo"
        align="center"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="推送时间"
        prop="remindPushTime"
        key="remindPushTime"
        align="center"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="推送人群"
        prop="pushCrowdInfo"
        key="pushCrowdInfo"
        align="center"
        v-if="columns[5].visible"
      />
      <el-table-column
        label="提醒方式"
        prop="reminderMode"
        key="reminderMode"
        align="center"
        v-if="columns[6].visible"
      />
      <el-table-column
        label="提醒频次"
        prop="pushFrequency"
        key="pushFrequency"
        align="center"
        v-if="columns[7].visible"
      />
      <el-table-column
        label="状态"
        prop="pushStatus"
        key="pushStatus"
        align="center"
        v-if="columns[8].visible"
      >
        <template #default="{ row }">
          <el-switch
            class="myswitch"
            v-model="row.status"
            active-color="#2ECC71"
            active-value="0"
            inactive-value="1"
            active-text="开"
            inactive-text="关"
            @change="stateChange(row)"
            v-if="checkPermi(['message:sysMessage:status'])"
          ></el-switch>
          <span v-else>{{row.status == 0?'开启':'关闭'}}</span>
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
import { messageList, updatedMesg } from "@/api/message/sysMessage";
const { proxy } = getCurrentInstance();
import { checkPermi } from "@/utils/permission";

const noticeType = inject("noticeType");
watch(
  () => noticeType.value,
  (newval) => {
    if (newval != "1") {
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
  { key: 2, label: `内容`, visible: true },
  { key: 3, label: `推送方式`, visible: true },
  { key: 4, label: `推送时间`, visible: true },
  { key: 5, label: `推送人群`, visible: true },
  { key: 6, label: `提醒方式`, visible: true },
  { key: 7, label: `提醒频次`, visible: true },
  { key: 8, label: `状态`, visible: true },
]);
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

//状态开关
function stateChange(row) {
  nextTick(() => {
    updatedMesg(row)
      .then((res) => {})
      .catch(() => {
        getList();
      });
  });
}
</script>

<style scoped></style>
