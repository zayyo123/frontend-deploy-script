<template>
  <el-dialog v-model="isOpen" :title="title" width="500" center>
    <p style="text-align: center; padding: 20px">
      由于选择了多个账号，将初始化所选账号的安全设置，是否继续？
    </p>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="isOpen = false">取消并返回</el-button>
        <el-button type="primary" @click="confirm"> 初始化并继续 </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { initializePageLimit } from "@/api/system/user";
import { useRouter } from 'vue-router';
import { getCurrentInstance, ref } from 'vue';

const router = useRouter();
const { proxy } = getCurrentInstance();
const isOpen = ref(false);
const selectNum = ref(0);
const selectId = ref([]);
const operationType = ref('desensitize'); // 默认为脱敏

const title = ref('确认操作');

async function confirm() {
  try {
    // 如果是批量禁用复制操作，先调用初始化接口
    if (operationType.value === 'disableCopy') {
      await initializePageLimit({
        pageSource: 2,
        userIdList: selectId.value
      });
    }
    
    isOpen.value = false;
    router.push({
      path: "/system/legal",
      query: {
        isOther: true,
        selectNum: selectNum.value,
        selectId: JSON.stringify(selectId.value), // 序列化数组
        type: operationType.value, // 传递操作类型
        newData: new Date().getTime(),
        title: "已选账号列表",
        tabActive: operationType.value === 'disableCopy' ? 2 : 0, // 根据操作类型设置tab
      },
    });
  } catch (error) {
    console.error('操作失败:', error);
    proxy.$modal.msgError('操作失败，请重试');
  }
}

function opendialog(_selecteds, type = 'desensitize') {
  isOpen.value = true;
  selectNum.value = _selecteds.length;
  selectId.value = _selecteds.map((item) => item.userId);
  operationType.value = type; // 保存操作类型
  
  // 根据操作类型设置标题
  if (type === 'disableCopy') {
    title.value = '批量禁用复制确认';
  } else {
    title.value = '批量脱敏设置确认';
  }
  
  // 存储数据到sessionStorage（只在首次或数据变化时存储）
  sessionStorage.setItem("selectedData", JSON.stringify(_selecteds));
  
  // 表格列配置只存储一次
  if (!sessionStorage.getItem("tableColumn")) {
    sessionStorage.setItem("tableColumn", JSON.stringify([
      { label: "用户名", prop: "userName" },
      { label: "账号", prop: "nickName" },
      { label: "部门", prop: "dept.deptName" },
      { label: "角色", prop: "roles[0].roleName" }
    ]));
    sessionStorage.setItem("title", JSON.stringify("已选账号列表"));
  }
}

defineExpose({
  opendialog,
});
</script>
<style scoped>
.dialog-footer {
  margin-top: 20px;
}
</style>