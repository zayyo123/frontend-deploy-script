<template>
  <div class="app-container">
    <!-- 查询表单 -->
    <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="120px">
      <el-form-item label="发送人邮箱名称">
        <el-input v-model="queryParams.emailName" placeholder="请输入发送人邮箱名称" clearable style="width: 200px" />
      </el-form-item>
      <el-form-item label="发送人邮箱">
        <el-input v-model="queryParams.senderEmail" placeholder="请输入发送人邮箱" clearable style="width: 200px" />
      </el-form-item>
      <el-form-item label="机构名称">
        <el-input v-model="queryParams.teamName" placeholder="请输入机构名称" clearable style="width: 200px" />
      </el-form-item>
      <el-form-item label="收件人邮箱">
        <el-input v-model="queryParams.recipientEmail" placeholder="请输入收件人邮箱" clearable style="width: 200px" />
      </el-form-item>
      <el-form-item label="邮件名称">
        <el-input v-model="queryParams.templateName" placeholder="请输入邮件名称" clearable style="width: 200px" />
      </el-form-item>
      <el-form-item label="创建时间">
        <el-date-picker v-model="queryParams.createTimeRange" type="daterange" range-separator="-"
          start-placeholder="开始时间" end-placeholder="结束时间" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
          style="width: 250px" />
      </el-form-item>
      <el-form-item>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        <el-button type="primary" icon="Search" @click="handleQuery">查询</el-button>
      </el-form-item>
    </el-form>

    <!-- 统计信息 -->
    <div class="statistics-bar">
      <el-radio-group v-model="queryParams.sendStatus" size="large" fill="#409eff" @change="handleStatusChange">
        <el-radio-button :label="''">全部 {{ statistics.totalCount }}</el-radio-button>
        <el-radio-button :label="1">发送中 {{ statistics.sendingCount }}</el-radio-button>
        <el-radio-button :label="2">发送成功 {{ statistics.successCount }}</el-radio-button>
        <el-radio-button :label="3">发送失败 {{ statistics.failureCount }}</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 数据表格 -->
    <el-table v-loading="loading" :data="dataList" border style="margin-top: 20px">
      <el-table-column label="发送人邮箱名称" align="center" prop="senderEmailName" min-width="150" />
      <el-table-column label="发件人邮箱号" align="center" prop="senderEmail" min-width="150" />
      <el-table-column label="机构名称" align="center" prop="recipientTeamName" min-width="150" />
      <el-table-column label="收件人邮箱号" align="center" prop="recipientEmail" min-width="150" />
      <el-table-column label="邮件名称" align="center" prop="emailTemplateName" min-width="150" />
      <el-table-column label="邮件标题" align="center" prop="subject" min-width="200" show-overflow-tooltip />
      <el-table-column label="抄送人邮箱号" align="center" prop="ccEmails" min-width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <span v-if="row.ccEmails">{{ row.ccEmails }}</span>
          <span v-else>--</span>
        </template>
      </el-table-column>
      <el-table-column label="发送状态" align="center" prop="sendStatus" width="100">
        <template #default="{ row }">
          <span :style="{ color: getStatusColor(row.sendStatus) }">
            {{ getStatusText(row.sendStatus) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="错误信息" align="center" prop="errorMsg" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span v-if="row.errorMsg" :style="{ color: '#F56C6C' }">{{ row.errorMsg }}</span>
          <span v-else>--</span>
        </template>
      </el-table-column>
      <el-table-column label="创建者" align="center" prop="createBy" width="100" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180" />
      <el-table-column label="操作" align="center" width="100" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleViewDetail(row)">邮件详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 邮件详情弹框 -->
    <MailDetailDialog ref="mailDetailDialogRef" />
  </div>
</template>

<script setup name="MailSendLogs">
import { getMailSendLogsList, getMailSendLogsCount } from '@/api/mail/mailSendLogs';

import MailDetailDialog from "./dialog/mailDetailDialog.vue";
const { proxy } = getCurrentInstance();

const loading = ref(false);
const dataList = ref([]);
const total = ref(0);
const mailDetailDialogRef = ref(null);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  emailName: undefined,
  senderEmail: undefined,
  teamName: undefined,
  recipientEmail: undefined,
  templateName: undefined,
  // 发送状态（0待发送 1发送中 2发送成功 3发送失败）；空字符串代表"全部"
  sendStatus: "",
  createTimeRange: [],
});

const statistics = ref({
  totalCount: 0,
  successCount: 0,
  failureCount: 0,
  sendingCount: 0
});

// 获取列表
function getList() {
  loading.value = true;
  const params = {
    ...queryParams.value,
    startTime: queryParams.value.createTimeRange?.[0] + " 00:00:00",
    endTime: queryParams.value.createTimeRange?.[1] + " 23:59:59",
    sendStatus: queryParams.value.sendStatus === "" ? undefined : queryParams.value.sendStatus,
  };
  // 移除不需要的参数
  delete params.createTimeRange;
  const req = JSON.parse(JSON.stringify(params));
  delete req.sendStatus;
  getMailSendLogsCount(req).then((res) => {
    statistics.value = {
      ...statistics.value,
      ...(res.data || {}),
    };
  });
  getMailSendLogsList(params)
    .then((res) => {
      dataList.value = res.rows;
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
getList();

// 查询
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

// 重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    emailName: undefined,
    senderEmail: undefined,
    teamName: undefined,
    recipientEmail: undefined,
    templateName: undefined,
    sendStatus: "",
    createTimeRange: [],
  };
  getList();
}

// 状态切换
function handleStatusChange() {
  queryParams.value.pageNum = 1;
  getList();
}

// 获取状态文本
function getStatusText(sendStatus) {
  // sendStatus: 0待发送 1发送中 2发送成功 3发送失败
  if (sendStatus === "0" || sendStatus === 0) {
    return "待发送";
  } else if (sendStatus === "1" || sendStatus === 1) {
    return "发送中";
  } else if (sendStatus === "2" || sendStatus === 2) {
    return "发送成功";
  } else if (sendStatus === "3" || sendStatus === 3) {
    return "发送失败";
  }
  return "--";
}

// 获取状态颜色
function getStatusColor(sendStatus) {
  // sendStatus: 0待发送 1发送中 2发送成功 3发送失败
  if (sendStatus === "0" || sendStatus === 0) {
    return "#E6A23C";
  } else if (sendStatus === "1" || sendStatus === 1) {
    return "#409EFF";
  } else if (sendStatus === "2" || sendStatus === 2) {
    return "#67C23A";
  } else if (sendStatus === "3" || sendStatus === 3) {
    return "#F56C6C";
  }
  return "#606266";
}

// 查看详情
function handleViewDetail(row) {
  mailDetailDialogRef.value.open(row);
}
</script>

<style scoped lang="scss">
.app-container {
  padding: 20px;
}

.statistics-bar {
  margin-bottom: 20px;
}
</style>
