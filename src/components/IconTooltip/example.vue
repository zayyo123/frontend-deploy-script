<template>
  <div class="icon-tooltip-examples">
    <h2>IconTooltip 使用示例</h2>
    
    <!-- 基础用法 -->
    <div class="example-section">
      <h3>基础用法</h3>
      <div class="demo-row">
        <span>简单提示：</span>
        <IconTooltip 
          icon-class="question" 
          content="这是一个简单的提示信息"
          effect="dark"
        />
      </div>
      
      <div class="demo-row">
        <span>多行内容：</span>
        <IconTooltip 
          icon-class="question" 
          :content="['本页选中：数据范围是当前结果页选中的数据', '搜索结果全选：数据范围是当前列表的所有数据']"
          effect="dark"
        />
      </div>
    </div>

    <!-- 高级用法 -->
    <div class="example-section">
      <h3>高级用法</h3>
      
      <!-- 带标题 -->
      <div class="demo-row">
        <span>带标题：</span>
        <IconTooltip 
          icon-class="question" 
          title="操作说明"
          content="这是详细的操作说明内容"
          effect="dark"
        />
      </div>

      <!-- 自定义触发元素 -->
      <div class="demo-row">
        <span>自定义触发：</span>
        <IconTooltip content="自定义触发元素" effect="dark">
          <template #trigger>
            <el-button type="primary" size="small">点击我</el-button>
          </template>
        </IconTooltip>
      </div>

      <!-- 对象内容 -->
      <div class="demo-row">
        <span>对象内容：</span>
        <IconTooltip 
          icon-class="info"
          :content="{
            '功能': '图标提示组件',
            '版本': '1.0.0',
            '状态': '正常'
          }"
          effect="dark"
        />
      </div>
    </div>

    <!-- 位置控制 -->
    <div class="example-section">
      <h3>位置控制</h3>
      <div class="demo-row">
        <span>不同位置：</span>
        <IconTooltip content="顶部" placement="top" effect="dark" />
        <IconTooltip content="右侧" placement="right" effect="dark" />
        <IconTooltip content="底部" placement="bottom" effect="dark" />
        <IconTooltip content="左侧" placement="left" effect="dark" />
      </div>
    </div>

    <!-- 交互控制 -->
    <div class="example-section">
      <h3>交互控制</h3>
      <div class="demo-row">
        <span>点击触发：</span>
        <IconTooltip 
          content="点击显示提示" 
          trigger="click"
          effect="dark"
        />
      </div>
      
      <div class="demo-row">
        <span>延迟显示：</span>
        <IconTooltip 
          content="延迟1秒显示" 
          :show-after="1000"
          effect="dark"
        />
      </div>
    </div>

    <!-- 样式定制 -->
    <div class="example-section">
      <h3>样式定制</h3>
      <div class="demo-row">
        <span>自定义样式：</span>
        <IconTooltip 
          icon-class="question"
          content="自定义样式的提示"
          trigger-class="custom-trigger"
          content-class="custom-content"
          :trigger-style="{ fontSize: '20px', color: '#409eff' }"
          effect="dark"
        />
      </div>
    </div>

    <!-- 复杂内容 -->
    <div class="example-section">
      <h3>复杂内容</h3>
      <div class="demo-row">
        <span>复杂结构：</span>
        <IconTooltip icon-class="question" effect="dark">
          <template #title>
            <span style="color: #409eff;">重要提示</span>
          </template>
          <template #content>
            <div>
              <p><strong>操作步骤：</strong></p>
              <ol>
                <li>第一步：选择数据</li>
                <li>第二步：确认操作</li>
                <li>第三步：完成处理</li>
              </ol>
              <p style="color: #f56c6c; margin-top: 8px;">
                <strong>注意：</strong>请谨慎操作，避免误操作
              </p>
            </div>
          </template>
          <template #footer>
            <el-button size="small" type="primary">了解更多</el-button>
          </template>
        </IconTooltip>
      </div>
    </div>

    <!-- 实际应用场景 -->
    <div class="example-section">
      <h3>实际应用场景</h3>
      
      <!-- 表格中的帮助 -->
      <div class="demo-row">
        <span>表格帮助：</span>
        <IconTooltip 
          icon-class="question"
          :content="['本页选中：数据范围是当前结果页选中的数据', '搜索结果全选：数据范围是当前列表的所有数据或者是当前搜索结果的全部数据合集']"
          placement="bottom-start"
          effect="dark"
        />
      </div>

      <!-- 表单验证提示 -->
      <div class="demo-row">
        <span>表单提示：</span>
        <IconTooltip 
          icon-class="question"
          content="请输入正确的邮箱格式，如：user@example.com"
          placement="right"
          effect="dark"
        />
      </div>

      <!-- 状态说明 -->
      <div class="demo-row">
        <span>状态说明：</span>
        <IconTooltip 
          icon-class="info"
          :content="{
            '待处理': '任务已创建，等待处理',
            '处理中': '任务正在处理中',
            '已完成': '任务已成功完成'
          }"
          effect="dark"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
// 这个文件仅用于展示组件用法，不需要实际逻辑
</script>

<style lang="scss" scoped>
.icon-tooltip-examples {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  
  h2 {
    color: #303133;
    margin-bottom: 30px;
    text-align: center;
  }
  
  .example-section {
    margin-bottom: 40px;
    padding: 20px;
    border: 1px solid #e4e7ed;
    border-radius: 8px;
    background: #fafafa;
    
    h3 {
      color: #409eff;
      margin-bottom: 20px;
      font-size: 16px;
    }
  }
  
  .demo-row {
    display: flex;
    align-items: center;
    margin-bottom: 15px;
    gap: 10px;
    
    span {
      min-width: 120px;
      font-weight: 500;
      color: #606266;
    }
  }
}

// 自定义样式示例
:deep(.custom-trigger) {
  background: #f0f9ff;
  border-radius: 50%;
  padding: 8px;
  transition: all 0.3s ease;
  
  &:hover {
    background: #e1f5fe;
    transform: scale(1.1);
  }
}

:deep(.custom-content) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}
</style>
