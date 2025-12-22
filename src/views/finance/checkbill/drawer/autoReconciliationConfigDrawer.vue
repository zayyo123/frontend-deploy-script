<template>
  <el-drawer
    v-model="drawerVisible"
    title="自动对账配置"
    direction="rtl"
    size="500px"
    :before-close="handleClose"
  >
    <div class="config-content">
      <div class="switch-row">
        <span class="switch-label">自动对账开启状态</span>
        <el-switch
          v-model="switchStatus"
          @change="handleSwitchChange"
          :loading="switchLoading"
        />
      </div>
      
      <div class="info-box">
        <el-icon class="info-icon"><Warning /></el-icon>
        <ol class="info-list">
          <li>自动对账功能默认关闭，需要手动打开；</li>
          <li>对账单导入记录的"开启自动对账"列表操作栏按钮，在自动对账功能开启时才会显示，即能对当前导入的流水记录点击开始对账；</li>
          <li>对历史未归属的回款自动对账审核的功能，在自动对账功能开启时才会不自动执行；</li>
        </ol>
      </div>
    </div>
  </el-drawer>
</template>

<script setup>
import { Warning } from '@element-plus/icons-vue'
import { getAutoReconciliationSwitch, updateAutoReconciliationSwitch } from '@/api/finance/checkbill'

const drawerVisible = ref(false)
const switchStatus = ref(false)
const switchLoading = ref(false)

const emit = defineEmits(['open', 'refresh'])

const openDrawer = () => {
  drawerVisible.value = true
  loadSwitchStatus()
}

const handleClose = () => {
  drawerVisible.value = false
  emit('refresh')
}

const loadSwitchStatus = async () => {
  try {
    const res = await getAutoReconciliationSwitch()
    switchStatus.value = res.data.automaticReconciliationSwitch == '1'
  } catch (error) {
    console.error('获取自动对账开关状态失败:', error)
  }
}

const handleSwitchChange = async (value) => {
  switchLoading.value = true
  try {
    await updateAutoReconciliationSwitch({
      autoReconciliationSwitch: value ? '1' : '0'
    })
    // 更新本地状态
    switchStatus.value = value
  } catch (error) {
    // 如果更新失败，恢复原状态
    switchStatus.value = !value
    console.error('更新自动对账开关状态失败:', error)
  } finally {
    switchLoading.value = false
  }
}

defineExpose({
  openDrawer
})
</script>

<style scoped>
.config-content {
  padding: 20px;
}

.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.switch-label {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.info-box {
  background-color: #e6f7ff;
  border: 1px solid #91d5ff;
  border-radius: 6px;
  padding: 16px;
  position: relative;
}

.info-icon {
  color: #1890ff;
  font-size: 16px;
  position: absolute;
  top: 19px;
  left: 9px;
}

.info-list {
  margin: 0;
  padding-left: 30px;
  color: #1890ff;
  font-size: 14px;
  line-height: 1.6;
}

.info-list li {
  margin-bottom: 8px;
}

.info-list li:last-child {
  margin-bottom: 0;
}
</style>
