<template>
  <el-dialog title="工单详情" v-model="open" append-to-body width="650px" :before-close="cancel">
    <el-descriptions>
      <el-descriptions-item label="调诉员：">kooriookami</el-descriptions-item>
      <el-descriptions-item label="发起人：">18100000000</el-descriptions-item>
      <el-descriptions-item label="发起时间：">Suzhou</el-descriptions-item>
      <el-descriptions-item label="渠道来源：">渠道来源</el-descriptions-item>
      <el-descriptions-item label="工单内容：">工单内容 </el-descriptions-item>
      <el-descriptions-item label="处理状态：">处理状态</el-descriptions-item>
    </el-descriptions>
    <el-timeline style="max-width: 600px">
      <el-timeline-item v-for="(item, index) in dataList" :key="index" :icon="item.icon" :type="item.type">
        <div>
          <div class="left-right-layout">
            <span>跟进人：跟进人</span>
            <span>2024-08-13 22:23:32</span>
          </div>
          <div class="center">跟进内容：已联系客户</div>
          <div class="left-right-layout">
            <span>附件：239844959489</span>
            <el-button type="text" :loading="loading" @click="handleDownload(item)">点击下载</el-button>
          </div>
        </div>
      </el-timeline-item>
    </el-timeline>
  </el-dialog>
</template>
<script setup>
const loading = ref(false)
const form = ref({})
const open = ref(false)
const dataList = [
  {
    content: 'Custom icon',
    timestamp: '2018-04-12 20:46',
    type: 'primary',
  },
  {
    content: 'Custom color',
    timestamp: '2018-04-03 20:46',
    color: '#0bbd87',
  },
  {
    content: 'Custom size',
    timestamp: '2018-04-03 20:46',
  },
  {
    content: 'Custom hollow',
    timestamp: '2018-04-03 20:46',
  },
  {
    content: 'Default node',
    timestamp: '2018-04-03 20:46',
  },
]
function handleDownload() {

}
function openDialog(data) {
  open.value = true
}

function cancel() {
  open.value = false
  form.value = {}
}

defineExpose({ openDialog })
</script>

<style lang="scss" scoped>
.left-right-layout {
  display: flex;
  justify-content: space-between;
}
</style>