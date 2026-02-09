<template>
  <div class="desensitize-content">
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
</template>

<script setup>
import { ref, watch } from 'vue';
import { getCurrentInstance } from 'vue';
import { updaetInfoSecurityState } from "@/api/system/legal/infoSafe";
import { data } from "@/views/system/legal/data/newData";

const props = defineProps({
  echoData: {
    type: Object,
    default: null
  }
});

const { proxy } = getCurrentInstance();
const loading = ref(false);
const selectedUsers = ref([]);
const dataList = ref([]);
const originalStates = ref({});
const changedItems = ref(new Set());

function init(users) {
  selectedUsers.value = users || [];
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
  
  // 如果有回显数据，使用回显数据设置字段状态
  if (props.echoData && props.echoData.desensitization) {
    dataList.value.forEach(item => {
      // 从回显数据的desensitization对象中查找对应字段的状态
      // 接口返回的字段值: 0开启,1关闭
      const fieldValue = props.echoData.desensitization[item.filed];
      if (fieldValue !== undefined) {
        // 接口返回值直接对应开关状态: 0=开, 1=关
        item.status = fieldValue;
      } else {
        // 默认关闭
        item.status = 1;
      }
      // 保存原始状态
      originalStates.value[item.filed] = item.status;
    });
  } else {
    // 批量用户或无回显数据时，默认关闭状态
    dataList.value.forEach(item => {
      item.status = 0;
      originalStates.value[item.filed] = item.status;
    });
  }
  
  // 清空变更项记录
  changedItems.value.clear();
}

// 监听回显数据变化
watch(() => props.echoData, (newVal) => {
  if (newVal && dataList.value.length > 0) {
    initCurrentSettings();
  }
}, { immediate: false });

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

async function save() {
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
    
    proxy.$modal.msgSuccess('脱敏设置成功');
    return true;
  } catch (error) {
    console.error('保存失败:', error);
    proxy.$modal.msgError('保存失败');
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
.desensitize-content {
  padding: 0 20px;
}

.myswitch {
  margin-left: 20px;
}
</style>
