<template>
  <el-drawer
    v-model="isOpen"
    title="安全设置"
    direction="rtl"
    size="1000px"
    append-to-body
  >
    <div class="security-settings-drawer">
      <el-row :gutter="20">
        <el-col :span="4" :xs="24">
          <div class="head-container">
            <el-tabs
              class="mytabs"
              tab-position="left"
              v-model="tabActive"
              @tab-click="tabChange"
            >
              <el-tab-pane
                label="信息脱敏"
                name="0"
              ></el-tab-pane>
              <el-tab-pane
                label="页面限制"
                name="1"
              ></el-tab-pane>
              <el-tab-pane
                label="白名单访问"
                name="2"
              ></el-tab-pane>
            </el-tabs>
          </div>
        </el-col>

        <el-col :span="20" :xs="24">
          <!-- 信息脱敏页面 -->
          <desensitizeContent
            v-if="tabActive === '0'"
            ref="desensitizeRef"
            :echo-data="echoData['1']"
          />
          
          <!-- 页面限制页面 -->
          <disableCopyContent
            v-if="tabActive === '1'"
            ref="disableCopyRef"
            :echo-data="echoData['2']"
          />
          
          <!-- 白名单访问页面 -->
          <whitelistContent
            v-if="tabActive === '2'"
            ref="whitelistRef"
            :echo-data="echoData['3']"
          />
        </el-col>
      </el-row>
    </div>
    
    <template #footer>
      <div class="drawer-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="confirm">
          确认
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref } from 'vue';
import { getCurrentInstance } from 'vue';
import { checkPermi } from "@/utils/permission";
import { selectWithPersonDesensitization } from "@/api/system/legal/infoSafe";
import desensitizeContent from './desensitizeContent.vue';
import disableCopyContent from './disableCopyContent.vue';
import whitelistContent from './whitelistContent.vue';

const { proxy } = getCurrentInstance();
const isOpen = ref(false);
const tabActive = ref('0');
const selectedUsers = ref([]);
const echoData = ref({
  '1': null, // 脱敏数据
  '2': null, // 页面限制数据
  '3': null  // 白名单数据
});

// 获取指定 configSign 的回显数据
async function getEchoData(configSign) {
  if (selectedUsers.value.length !== 1) return;
  
  try {
    const userId = selectedUsers.value[0].userId;
    const res = await selectWithPersonDesensitization({ userId, configSign });
    if (res.code === 200 && res.data) {
      echoData.value[configSign] = res.data;
    }
  } catch (error) {
    console.error('获取回显数据失败:', error);
  }
}

async function opendialog(userIdList) {
  // 如果传入的是 userId 数组，转换为用户对象格式
  if (userIdList && userIdList.length > 0 && typeof userIdList[0] === 'number') {
    selectedUsers.value = userIdList.map(userId => ({ userId }));
  } else {
    selectedUsers.value = userIdList || [];
  }
  
  isOpen.value = true;
  
  // 确保默认显示第一个tab（信息脱敏）
  tabActive.value = '0';
  
  // 重置回显数据
  echoData.value = {
    '1': null,
    '2': null,
    '3': null
  };
  
  // 获取默认 tab 的回显数据
  if (selectedUsers.value.length === 1) {
    await getEchoData('1'); // 默认获取脱敏数据
  }
  
  // 延迟调用，确保组件已渲染
  setTimeout(() => {
    // 根据当前tab调用对应组件的init方法
    if (tabActive.value === '0' && proxy.$refs.desensitizeRef) {
      proxy.$refs.desensitizeRef.init(selectedUsers.value);
    } else if (tabActive.value === '1' && proxy.$refs.disableCopyRef) {
      proxy.$refs.disableCopyRef.init(selectedUsers.value);
    } else if (tabActive.value === '2' && proxy.$refs.whitelistRef) {
      proxy.$refs.whitelistRef.init(selectedUsers.value);
    }
  }, 100);
}

function tabChange(tab) {
  // tab切换时调用对应组件的init方法
  setTimeout(async () => {
    // 获取对应 tab 的回显数据
    if (selectedUsers.value.length === 1) {
      const tabName = String(tab.paneName);
      const configSign = tabName === '0' ? '1' : tabName === '1' ? '2' : '3';
      await getEchoData(configSign);
    }
    
    const tabName = String(tab.paneName);
    if (tabName === '0' && proxy.$refs.desensitizeRef) {
      proxy.$refs.desensitizeRef.init(selectedUsers.value);
    } else if (tabName === '1' && proxy.$refs.disableCopyRef) {
      proxy.$refs.disableCopyRef.init(selectedUsers.value);
    } else if (tabName === '2' && proxy.$refs.whitelistRef) {
      proxy.$refs.whitelistRef.init(selectedUsers.value);
    }
  }, 100);
}

function cancel() {
  isOpen.value = false;
}

async function confirm() {
  try {
    // 确保当前激活的组件已经初始化
    if (tabActive.value === '0' && proxy.$refs.desensitizeRef) {
      if (!proxy.$refs.desensitizeRef.selectedUsers || proxy.$refs.desensitizeRef.selectedUsers.length === 0) {
        proxy.$refs.desensitizeRef.init(selectedUsers.value);
      }
    } else if (tabActive.value === '1' && proxy.$refs.disableCopyRef) {
      if (!proxy.$refs.disableCopyRef.selectedUsers || proxy.$refs.disableCopyRef.selectedUsers.length === 0) {
        proxy.$refs.disableCopyRef.init(selectedUsers.value);
      }
    } else if (tabActive.value === '2' && proxy.$refs.whitelistRef) {
      if (!proxy.$refs.whitelistRef.selectedUsers || proxy.$refs.whitelistRef.selectedUsers.length === 0) {
        proxy.$refs.whitelistRef.init(selectedUsers.value);
      }
    }
    
    // 调用当前激活组件的save方法
    let result = false;
    if (tabActive.value === '0' && proxy.$refs.desensitizeRef) {
      result = await proxy.$refs.desensitizeRef.save();
    } else if (tabActive.value === '1' && proxy.$refs.disableCopyRef) {
      result = await proxy.$refs.disableCopyRef.save();
    } else if (tabActive.value === '2' && proxy.$refs.whitelistRef) {
      result = await proxy.$refs.whitelistRef.save();
    }
    
    if (result !== false) {
      isOpen.value = false;
    }
  } catch (error) {
    console.error('保存失败:', error);
  }
}

defineExpose({
  opendialog
});
</script>

<style lang="scss" scoped>
.security-settings-drawer {
  padding: 0 20px;
}

.head-container {
  padding: 10px;
  border-radius: 4px;
}

/* mytabs样式使用全局定义，无需重复设置 */

.drawer-footer {
  text-align: right;
  padding: 20px;
  border-top: 1px solid #e4e7ed;
}
</style>
