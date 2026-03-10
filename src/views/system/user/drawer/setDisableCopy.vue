<template>
  <el-drawer
    v-model="isOpen"
    title="批量禁用复制设置"
    direction="rtl"
    size="600px"
    append-to-body
  >
    <div class="disable-copy-drawer">
      <div class="title mb20 flex-between">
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
          ></el-switch>
        </div>
        <div>
          <span class="blue-text" @click="openSelectedDialog"
            >已选择{{ selectedUsers.length }}个账号</span
          >
        </div>
      </div>
      <div class="flex-span mb20"></div>

    </div>
    
    <template #footer>
      <div class="drawer-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" :loading="loading" @click="confirm">
          确认
        </el-button>
      </div>
    </template>
  </el-drawer>

  <!-- 已选账号弹窗 -->
  <el-dialog
    v-model="selectedDialogVisible"
    title="已选账号详情"
    width="800px"
    append-to-body
  >
    <el-table :data="selectedUsers" style="width: 100%">
      <el-table-column prop="nickName" label="员工姓名" width="120" />
      <el-table-column prop="userName" label="登录账号" width="120" />
      <el-table-column label="部门">
        <template #default="{ row }">
          {{ row.dept?.deptName || '无部门' }}
        </template>
      </el-table-column>
      <el-table-column label="角色">
        <template #default="{ row }">
          {{ getRowRoles(row.roles) }}
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="selectedDialogVisible = false">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { getCurrentInstance } from 'vue';
import { updatePageLimit } from "@/api/system/user";

const { proxy } = getCurrentInstance();
const isOpen = ref(false);
const loading = ref(false);
const selectedUsers = ref([]);
const selectedDialogVisible = ref(false);

const mainSwitch = reactive({
  state: 1, // 默认关闭
});

function opendialog(users) {
  selectedUsers.value = users || [];
  isOpen.value = true;
  // 初始化时获取当前设置状态
  initCurrentSettings();
}

function initCurrentSettings() {
  if (selectedUsers.value.length === 0) return;
  
  // 这里可以调用API获取当前用户的禁用复制状态
  // 暂时设置为关闭状态
  mainSwitch.state = 1;
}

function removeUser(index) {
  selectedUsers.value.splice(index, 1);
}

function openSelectedDialog() {
  selectedDialogVisible.value = true;
}



function getRowRoles(roles) {
  if (!roles || roles.length === 0) {
    return "--";
  }
  return roles.map(item => item.roleName).join(' / ');
}

function cancel() {
  isOpen.value = false;
  selectedDialogVisible.value = false;
}

async function confirm() {
  if (selectedUsers.value.length === 0) {
    proxy.$modal.msgWarning('请选择用户');
    return;
  }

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
    
    proxy.$modal.msgSuccess('批量禁用复制设置成功');
    isOpen.value = false;
    selectedDialogVisible.value = false;
    
  } catch (error) {
    console.error('设置失败:', error);
    // 恢复原状态
    mainSwitch.state = mainSwitch.state === 0 ? 1 : 0;
  } finally {
    loading.value = false;
  }
}

defineExpose({
  opendialog
});
</script>

<style lang="scss" scoped>
.disable-copy-drawer {
  padding: 0 20px;
}

.title {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}

.flex-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.flex-span {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}

.blue-text {
  color: #409eff;
  cursor: pointer;
  user-select: none;
  text-decoration: underline;
}

.mb20 {
  margin-bottom: 20px;
}

.myswitch {
  margin-left: 20px;
}

.selected-users-section {
  margin-bottom: 20px;
}

.section-title {
  margin-bottom: 10px;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.selected-users {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 10px;
  background-color: #f5f7fa;
}

.user-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  margin-bottom: 8px;
  background-color: white;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.user-info {
  flex: 1;
  
  .user-name {
    font-weight: 500;
    margin-right: 8px;
    color: #303133;
  }
  
  .user-account {
    color: #909399;
    margin-right: 8px;
  }
  
  .user-dept {
    color: #606266;
    font-size: 12px;
  }
}

.settings-info {
  margin-top: 20px;
  
  ul {
    margin: 0;
    padding-left: 20px;
    
    li {
      margin-bottom: 5px;
      color: #606266;
      
      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}

.drawer-footer {
  text-align: right;
  padding: 20px;
  border-top: 1px solid #e4e7ed;
}

.dialog-footer {
  text-align: right;
}
</style>
