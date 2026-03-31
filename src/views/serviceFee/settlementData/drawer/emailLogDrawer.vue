<template>
  <el-drawer
    v-model="visible"
    title="邮件发送记录"
    direction="rtl"
    size="70%"
    :close-on-click-modal="false"
    append-to-body
  >
    <div class="email-log-drawer-content">
      <!-- 筛选表单 -->
      <el-form :model="queryParams" :inline="true" class="mb10">
        <el-form-item label="机构名称：">
          <el-input
            v-model="queryParams.teamName"
            placeholder="请输入机构名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="发送时间：">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 280px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 邮件记录表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        stripe
        style="width: 100%"
      >
        <el-table-column
          prop="recipientTeamName"
          label="机构名称"
          min-width="150"
          align="center"
        />
        <el-table-column
          prop="senderEmail"
          label="发件人"
          min-width="180"
          align="center"
        />
        <el-table-column
          prop="recipientEmail"
          label="收件人"
          min-width="180"
          align="center"
        />
        <el-table-column prop="content" label="邮件内容" min-width="200">
          <template #default="{ row }">
            <div
              class="email-content"
              v-html="row.content"
              @click="handleViewContent(row.content)"
            ></div>
          </template>
        </el-table-column>
        <el-table-column
          prop="createTime"
          label="发送时间"
          width="180"
          align="center"
        />
      </el-table>

      <!-- 分页 -->
      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      />
    </div>

    <!-- 邮件内容详情弹窗 -->
    <el-dialog
      v-model="contentDialogVisible"
      title="邮件内容详情"
      width="800px"
      append-to-body
    >
      <div class="email-content-detail" v-html="emailContent"></div>
    </el-dialog>
  </el-drawer>
</template>

<script setup>
import { ref, reactive, getCurrentInstance } from "vue";
import { emailLog } from "@/api/serviceFee/settlementData";
import Pagination from "@/components/Pagination";

const { proxy } = getCurrentInstance();

const visible = ref(false);
const loading = ref(false);
const tableData = ref([]);
const total = ref(0);
const dateRange = ref([]);
const contentDialogVisible = ref(false);
const emailContent = ref("");

const queryParams = reactive({
  teamName: undefined,
  startTime: undefined,
  endTime: undefined,
  pageNum: 1,
  pageSize: 20,
});

// 显示抽屉
function show() {
  visible.value = true;
  queryParams.pageNum = 1;
  getList();
}

// 获取列表数据
function getList() {
  loading.value = true;

  // 处理时间区间
  const params = { ...queryParams };
  if (dateRange.value && dateRange.value.length === 2) {
    params.startTime = dateRange.value[0];
    params.endTime = dateRange.value[1];
  } else {
    params.startTime = undefined;
    params.endTime = undefined;
  }

  emailLog(params)
    .then((res) => {
      if (res.code === 200) {
        tableData.value = res.rows || [];
        total.value = res.total || 0;
      }
    })
    .finally(() => {
      loading.value = false;
    });
}

// 查询
function handleQuery() {
  queryParams.pageNum = 1;
  getList();
}

// 重置
function handleReset() {
  queryParams.teamName = undefined;
  queryParams.startTime = undefined;
  queryParams.endTime = undefined;
  dateRange.value = [];
  queryParams.pageNum = 1;
  getList();
}

// 查看邮件内容详情
function handleViewContent(content) {
  emailContent.value = content;
  contentDialogVisible.value = true;
}

defineExpose({
  show,
});
</script>

<style lang="scss" scoped>
.email-log-drawer-content {
  padding: 0 20px;
}

.email-content {
  max-height: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }

  // 移除HTML标签显示纯文本预览
  :deep(p) {
    margin: 0;
    font-size: 12px;
    line-height: 1.5;
  }
}

.email-content-detail {
  max-height: 500px;
  overflow-y: auto;
  padding: 10px;
  background: #f5f5f5;
  border-radius: 4px;

  :deep(p) {
    margin: 8px 0;
    line-height: 1.6;
  }

  :deep(img) {
    max-width: 100%;
  }
}
</style>
