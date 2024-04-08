<template>
  <el-dialog title="冲减设置" v-model="open" width="650px" :before-close="cancel" append-to-body>
    <el-table :data="datas" stripe v-loading="flagLoading">
      <el-table-column label="步骤" width="55px" align="center">
        <template #default="{ $index }">
          {{ $index + 1 }}
        </template>
      </el-table-column>
      <el-table-column label="冲减项" align="center" >
        <template #default="{row }">
          {{ row }}
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="{ row, $index }">
          <el-button
              type="primary"
              link
              :disabled="$index === 0 "
              @click="moveUp($index)"
          >上移</el-button
          >
          <el-button
              type="primary"
              link
              :disabled="$index == datas.length - 1"
              @click="moveDown($index)"
          >下移</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <div class="text-danger" style="padding-top: 16px">注：该功能为设置还款冲减顺序，如需修改冲减顺序（修改冲减顺序的同时将修正历史系统登记的还款冲减顺序），修改完成后点击执行</div>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" :loading="loading"  @click="submit">执 行</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import {getOffsetOrderList, updateOffsetOrder} from '@/api/assets/asset/asset'
const { proxy } = getCurrentInstance();
const open = ref(false);
const loading = ref(false);
const id = ref(null)
const flagLoading = ref(false); // 用于监听时获取数据
const data = reactive({
  datas:[],
})
const { datas  } = toRefs(data);

const formulas = ref([]);

//打开弹窗
function opendialog(row) {
  open.value = true;
  id.value = row.id;
  flagLoading.value = true
  getOffsetOrderList(row.id).then((res)=>{
    datas.value = res.data
    flagLoading.value = false
  }).catch(()=>{
    flagLoading.value = false
  })
}

//提交
function submit() {
  loading.value = true;
  const value = {
    id:id.value,
    offsetOrders:datas.value
  }
  updateOffsetOrder(value).then((res)=>{
    loading.value = false;
    cancel();
    proxy.$modal.msgSuccess("成功");
  }).catch(()=>{
    loading.value = false;
    proxy.$modal.msgWarning("失败");
  })
}
//取消
function cancel() {
  open.value = false
}

//上移
function moveUp(index) {
  let upData = datas.value[index - 1];
  console.log(upData, 'upData')
  datas.value.splice(index - 1, 1);
  datas.value.splice(index, 0, upData);
}

//下移
function moveDown(index) {
  let downData = datas.value[index + 1];
  datas.value.splice(index + 1, 1);
  datas.value.splice(index, 0, downData);
}



defineExpose({
  opendialog
})
</script>

<style scoped>

</style>