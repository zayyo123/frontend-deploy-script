<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container mb20" style="color: #888888">
          <el-icon class="mr5">
            <HomeFilled color="#888888" />
          </el-icon>
          站内消息
        </div>
        <div class="head-container">
          <el-tabs class="mytabs" tab-position="left" v-model="leftactiveTab" @click="leftTabChange">
            <el-tab-pane label="全部消息" name="全部"></el-tab-pane>
            <el-tab-pane label="未读消息" name="0"></el-tab-pane>
            <el-tab-pane label="已读消息" name="1"></el-tab-pane>
          </el-tabs>
        </div>
      </el-col>
      <el-col :span="20" :xs="24">
        <el-row class="mb8" :gutter="10">
          <el-col :span="1.5">
            <el-button type="primary" plain :disabled="ids?.length == 0" v-hasPermi="['message:homeMessage:finish']"
              @click="markToReaded">标记为已读</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain :disabled="ids?.length == 0" @click="deleteMsg"
              v-hasPermi="['message:homeMessage:del']">删除消息</el-button>
          </el-col>
        </el-row>

        <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
          <el-tab-pane label="全部" name="全部"> </el-tab-pane>
          <el-tab-pane label="业务进度提醒" name="101"> </el-tab-pane>
          <el-tab-pane label="审批提醒" name="102"> </el-tab-pane>
          <el-tab-pane label="工单反馈" name="103"> </el-tab-pane>
          <el-tab-pane label="系统消息" name="0"> </el-tab-pane>
        </el-tabs>

        <el-table v-loading="loading" :data="dataList" ref="multipleTableRef" @select="handleSelect"
          @select-all="handleSelectAll">
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column label="标题内容" align="center" key="messageTitle" prop="messageTitle" show-overflow-tooltip>
            <template #default="{ row }">
              <div class="flex">
                <span class="dot" :class="{ red: !row.read }"></span>
                <router-link :to="{
                  path: `/message/homeMessage-content/msgContent/${row.id}`,
                  query: { isread: row.read ? row.read : 'undefined' },
                }" class="link-type ml5">
                  <span>{{ row.messageContent }}</span>
                </router-link>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="发布时间" align="center" key="createTime" prop="createTime" />
          <el-table-column label="类型" align="center" key="messageType" prop="messageType">
            <template #default="{ row }">
              {{
                `${row.messageTypeInfo} ${row.messageTypeInfo && row.messageTypeInfo != "" && "-"
                  } ${row.messageTitle}`
              }}
            </template>
          </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize" @pagination="getList" />
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="HomeMessage">
import { messageList, delMessage, markRead } from "@/api/message/homeMessage";
const { proxy } = getCurrentInstance();
const store = useStore();

const leftactiveTab = ref("全部");
const activeTab = ref("全部");

const loading = ref(false);
const total = ref(0);
const dataList = ref([]);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

//left tabs
function leftTabChange() {
  ids.value = []
  nextTick(() => {
    getList();
  });
}

//标记为已读
function markToReaded() {
  proxy.$modal
    .confirm("是否将列表选中的消息数据标记为已读!?")
    .then((res) => {
      loading.value = true;
      return markRead(ids.value);
    })
    .then(() => {
      store.dispatch("restart");
      getList();
    })
    .catch(() => { }).finally(() =>{
      loading.value = false;
    });
}

//删除消息
function deleteMsg() {
  proxy.$modal
    .confirm("是否删除列表选中的消息数据!?")
    .then((res) => {
      loading.value = true;
      return delMessage(ids.value);
    })
    .then(() => {
      getList();
      proxy.$modal.msgSuccess("删除成功");
    })
    .catch((err)  =>{
      loading.value = false;
    });
}

//tabs
function tabChange() {
  nextTick(() => {
    getList();
  });
}

//获取列表
function getList() {
  loading.value = true;
  queryParams.value.messageType = activeTab.value == "全部" ? undefined : activeTab.value;
  queryParams.value.read =
    leftactiveTab.value == "全部" ? undefined : leftactiveTab.value;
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

//选择列表
function handleSelectionChange(selection) {
  ids.value = selection.map((item) => item.id);
  single.value = !(ids.value.length > 0);
}

/** 多选框选中数据 */
function handleSelect(selection, row) {
  proxy.handleSelected(selection, row, ids, single, multiple, "id");
}

function handleSelectAll(selection) {
  proxy.handleSelectedAll(selection, dataList, ids, single, multiple, "id");
}

// 监听表格数组的变化
watch(
  () => dataList.value,
  () => {
    nextTick(() => {
      dataList.value.forEach((item) => {
        if (ids.value.includes(item.id)) {
          proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
        }
      });
    });
  }
);
//类型转换 0-系统信息(公告)，1-业务进度提醒,，2-审批提醒,，3-工单反馈
function messageTypeChange(row) {
  return ["系统消息", "业务进度提醒", "审批提醒", "工单反馈"][row.messageType] || "--";
}
</script>

<style lang="scss" scoped>
.flex {
  display: flex;
  align-items: center;
  justify-content: flex-start;

  .dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .dot.red {
    background-color: #f56c6c;
  }

  .link-type {
    display: inline-block;
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: left;
  }
}
</style>
