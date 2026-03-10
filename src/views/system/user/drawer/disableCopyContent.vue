<template>
  <div class="disable-copy-content">
    <div class="title mb20">
      <div>
        <span>开启后，禁用复制系统所有页面</span>
        <el-switch
          class="myswitch ml20"
          v-model="mainSwitch.state"
          active-color="#2ECC71"
          :active-value="0"
          :inactive-value="1"
          active-text="开"
          inactive-text="关"
          @change="mainSwitchchange"
        ></el-switch>
      </div>
    </div>
    <div class="flex-span mb20"></div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue';
import { getCurrentInstance } from 'vue';
import { updatePageLimit } from "@/api/system/user";

const props = defineProps({
  echoData: {
    type: Object,
    default: null
  }
});

const { proxy } = getCurrentInstance();
const loading = ref(false);
const selectedUsers = ref([]);

const mainSwitch = reactive({
  state: 1, // 默认关闭
});

function init(users) {
  selectedUsers.value = users || [];
  // 初始化时获取当前设置状态
  initCurrentSettings();
}

function initCurrentSettings() {
  if (selectedUsers.value.length === 0) return;
  
  // 如果有回显数据，使用回显数据设置页面限制状态
  if (props.echoData && props.echoData.pageLimit !== undefined) {
    // 接口返回 pageLimit: 0开启,1关闭
    // 组件使用 mainSwitch.state: 0开启,1关闭
    mainSwitch.state = props.echoData.pageLimit;
  } else {
    // 批量用户或无回显数据时，默认关闭
    mainSwitch.state = 1;
  }
}

// 监听回显数据变化
watch(() => props.echoData, (newVal) => {
  if (newVal && selectedUsers.value.length > 0) {
    initCurrentSettings();
  }
}, { immediate: false });



async function save() {


  try {
    loading.value = true;
    
    // 构建提交数据
    const userIdList = selectedUsers.value.map(user => user.userId);
    
    // 调用更新页面限制接口
    await updatePageLimit({
      pageSource: 2,
      state: mainSwitch.state,
      userIdList: userIdList
    });
    
    proxy.$modal.msgSuccess('禁用复制设置成功');
    return true;
    
  } catch (error) {
    console.error('设置失败:', error);
    // 恢复原状态
    mainSwitch.state = mainSwitch.state === 0 ? 1 : 0;
    proxy.$modal.msgError('设置失败');
    return false;
  } finally {
    loading.value = false;
  }
}

defineExpose({
  init,
  save,
  selectedUsers
});
</script>

<style lang="scss" scoped>
.disable-copy-content {
  padding: 0 20px;
}

.title {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}

.flex-span {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}

.mb20 {
  margin-bottom: 20px;
}

.myswitch {
  margin-left: 20px;
}
</style>
