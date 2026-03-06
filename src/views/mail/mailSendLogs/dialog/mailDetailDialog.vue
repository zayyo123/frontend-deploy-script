<template>
  <el-drawer v-model="drawerVisible" title="邮件详情" size="50%" direction="rtl" :close-on-click-modal="false">
    <div class="detail-content">
      <!-- 标题 -->
      <h2 class="detail-title">{{ mailData.subject || "--" }}</h2>

      <!-- 基本信息 -->
      <div class="detail-section">
        <div class="detail-item">
          <span class="label">发件人</span>
          <span class="value">
            &lt;{{ mailData.senderEmail || "--" }}&gt;
          </span>
        </div>

        <div class="detail-item">
          <span class="label">收件人</span>
          <span class="value">
            &lt;{{ mailData.recipientEmail || "--" }}&gt;
          </span>
        </div>

        <div class="detail-item">
          <span class="label">抄送</span>
          <span class="value">
            <template v-if="mailData.ccEmails">
              {{ mailData.ccEmails }}
            </template>
            <span v-else>--</span>
          </span>
        </div>
      </div>

      <!-- 发送状态 -->
      <div class="status-section">
        <div class="status-item">
          <el-icon :size="20" :color="getStatusColor(mailData.sendStatus)">
            <CircleCheck />
          </el-icon>
          <span class="status-text">发送状态：</span>
          <span class="status-value" :style="{ color: getStatusColor(mailData.sendStatus) }">
            {{ getStatusText(mailData.sendStatus) }}
          </span>
        </div>
        <div v-if="mailData.errorMsg" class="status-item" style="margin-top: 10px; background: #fef0f0;">
          <span class="status-text">错误信息：</span>
          <span class="status-value" style="color: #F56C6C;">{{ mailData.errorMsg }}</span>
        </div>
      </div>

      <!-- 邮件内容 -->
      <div class="content-section">
        <div class="content-text" v-html="mailData.content || defaultContent"></div>
      </div>

      <!-- 底部信息 -->
      <div class="footer-info">
        <div class="footer-item">
          <span class="label">创建者</span>
          <span class="value">{{ mailData.createBy || "--" }}</span>
        </div>
        <div class="footer-item">
          <span class="label">创建时间</span>
          <span class="value">{{ mailData.createTime || "--" }}</span>
        </div>
      </div>
    </div>

    <template #footer>
      <el-button @click="drawerVisible = false">关闭</el-button>
    </template>
  </el-drawer>
</template>

<script setup>
import { CircleCheck } from "@element-plus/icons-vue";

const drawerVisible = ref(false);
const mailData = ref({});

// 打开抽屉
function open(row) {
  drawerVisible.value = true;
  // 直接使用传入的行数据
  mailData.value = {
    ...row,
  };
}

// 获取状态文本
function getStatusText(sendStatus) {
  // sendStatus: "0"表示代发送，"1"表示发送中，"2"表示发送成功，"3"表示发送失败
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
  // sendStatus: "0"表示待发送，"1"表示发送中，"2"表示发送成功，"3"表示发送失败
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

// 暴露方法
defineExpose({
  open,
});
</script>

<style scoped lang="scss">
.detail-content {
  padding: 20px;

  .detail-title {
    font-size: 32px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 30px 0;
    line-height: 1.5;
  }

  .detail-section {
    margin-bottom: 30px;

    .detail-item {
      display: flex;
      margin-bottom: 15px;
      line-height: 1.8;

      .label {
        flex-shrink: 0;
        width: 100px;
        color: #606266;
        font-size: 14px;
      }

      .value {
        flex: 1;
        color: #303133;
        font-size: 14px;
        word-break: break-all;
      }
    }
  }

  .status-section {
    margin-bottom: 30px;

    .status-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 15px;
      background: #f0f9ff;
      border-radius: 4px;

      .status-text {
        font-size: 14px;
        color: #606266;
      }

      .status-value {
        font-size: 14px;
        font-weight: 500;
      }
    }
  }

  .content-section {
    margin-bottom: 30px;
    padding: 20px;
    background: #f5f7fa;
    border-radius: 4px;
    min-height: 200px;

    .content-text {
      font-size: 14px;
      color: #303133;
      line-height: 1.8;
      word-break: break-word;
    }
  }

  .footer-info {
    padding-top: 20px;
    border-top: 1px solid #e4e7ed;

    .footer-item {
      display: flex;
      margin-bottom: 10px;

      .label {
        flex-shrink: 0;
        width: 100px;
        color: #909399;
        font-size: 14px;
      }

      .value {
        flex: 1;
        color: #606266;
        font-size: 14px;
      }
    }
  }
}
</style>
