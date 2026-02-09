<template>
  <el-drawer
    v-model="isOpen"
    title="批量脱敏设置"
    direction="rtl"
    size="700px"
    append-to-body
  >
    <div class="desensitize-drawer">
      <div class="title mb20 flex-between">
        <div>

        </div>
        <div>
          <span class="blue-text" @click="openSelectedDialog"
            >已选择{{ selectedUsers.length }}个账号</span
          >
        </div>
      </div>
      <div class="flex-span mb20"></div>
      
      <el-table :data="dataList" style="width: 100%">
        <el-table-column
          label="字段"
          prop="fieldname"
          align="center"
          width="150"
        ></el-table-column>
        <el-table-column
          label="状态"
          prop="status"
          align="center"
          width="150"
        >
          <template #default="{ row }">
            <el-switch
              class="myswitch"
              v-model="row.status"
              active-color="#2ECC71"
              :active-value="0"
              :inactive-value="1"
              active-text="开"
              inactive-text="关"
              @change="itemChange(row)"
            ></el-switch>
          </template>
        </el-table-column>
        <el-table-column
          label="脱敏规则"
          prop="rules"
          align="center"
          show-overflow-tooltip
        ></el-table-column>
      </el-table>
      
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
import { ref } from 'vue';
import { getCurrentInstance } from 'vue';
import { updaetInfoSecurityState } from "@/api/system/legal/infoSafe";
import { data } from "@/views/system/legal/data/newData";

const { proxy } = getCurrentInstance();
const isOpen = ref(false);
const loading = ref(false);
const selectedUsers = ref([]);
const selectedDialogVisible = ref(false);
const dataList = ref([]);
const originalStates = ref({});
const changedItems = ref(new Set());

function opendialog(users) {
  selectedUsers.value = users || [];
  isOpen.value = true;
  // 初始化数据
  initDataList();
}

function initDataList() {
  // 复制默认数据，避免修改原始数据
  dataList.value = JSON.parse(JSON.stringify(data));
  // 初始化时获取当前设置状态
  initCurrentSettings();
}

function initCurrentSettings() {
  if (selectedUsers.value.length === 0) return;
  
  // 这里可以调用API获取当前用户的脱敏设置状态
  // 暂时设置为关闭状态，所有字段默认关闭脱敏
  dataList.value.forEach(item => {
    item.status = 0;
    // 保存原始状态
    originalStates.value[item.filed] = item.status;
  });
  
  // 清空变更项记录
  changedItems.value.clear();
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

function itemChange(row) {
  
  // 检查状态是否真的发生了变化
  const originalStatus = originalStates.value[row.filed];
  if (originalStatus !== row.status) {
    // 状态发生变化，添加到变更项集合中
    changedItems.value.add(row.filed);
  } else {
    // 状态恢复到原始值，从变更项集合中移除
    changedItems.value.delete(row.filed);
  }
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
    
    // 构建 legalMap 对象，只包含变更的项
    const legalMap = {};
    changedItems.value.forEach(filed => {
      const item = dataList.value.find(d => d.filed === filed);
      if (item) {
        legalMap[filed] = item.status;
      }
    });
    
    // 调用更新脱敏设置接口
    await updaetInfoSecurityState({
      legalMap,
      pageSource: 2,
      userIdList
    });
    
    proxy.$modal.msgSuccess('批量脱敏设置成功');
    isOpen.value = false;
    selectedDialogVisible.value = false;
    
  } catch (error) {
    console.error('设置失败:', error);
    proxy.$modal.msgError('设置失败');
  } finally {
    loading.value = false;
  }
}

defineExpose({
  opendialog
});
</script>

<style lang="scss" scoped>
.desensitize-drawer {
  padding: 0 20px;
}

.title {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.flex-between {
  display: flex;
}

.flex-span {
  display: flex;
  justify-content: end;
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

.ps-red {
  margin-top: 10px;
  color: red;
  font-size: 12px;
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
