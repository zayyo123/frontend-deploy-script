<template>
  <el-dialog v-model="isOpen" isitle="" width="500" center>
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
const router = useRouter();
const isOpen = ref(false);
let selectNum = 0;
let selectId = [];

function confirm() {
  isOpen.value = false;
  router.push({
    path: "/system/legal",
    query: {
      isOther: true,
      selectNum: String(selectNum),
      selectId: JSON.stringify(selectId),
      newData: new Date().getTime(),
      title: "已选机构列表",
    },
  });
}

function opendialog(_selecteds) {
  isOpen.value = true;
  selectNum = _selecteds.length;
  sessionStorage.setItem("selectedData", JSON.stringify(_selecteds));
  selectId = _selecteds.map((item) => item.id);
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