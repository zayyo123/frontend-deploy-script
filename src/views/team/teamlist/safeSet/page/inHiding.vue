<template>
  <el-form label-width="100px">
    <el-form-item label="导入来源:" class="custom-label">
      <span class="desc">开启后，导入来源将对处置端隐藏</span>
      <el-switch 
        v-model="form.hideSource" 
        class="myswitch ml20"
        active-color="#2ECC71"
        :active-value="1"
        :inactive-value="0"
        active-text="开"
        inactive-text="关"
        @change="changeSource" />
    </el-form-item>

    <el-form-item label="添加人:" class="custom-label">
      <span class="desc">开启后，添加人将对处置端隐藏</span>
      <el-switch
        v-model="form.hideUser"
        class="myswitch ml20"
        active-color="#2ECC71"
        :active-value="1"
        :inactive-value="0"
        active-text="开"
        inactive-text="关"
        @change="changeUse"/>
    </el-form-item>

    <el-form-item label="备注:" class="custom-label">
      <span class="desc">开启后，备注将对处置端隐藏</span>
      <el-switch
       v-model="form.hideRemark" 
        class="myswitch ml20"
        active-color="#2ECC71"
        :active-value="1"
        :inactive-value="0"
        active-text="开"
        inactive-text="关"
        @change="changeRemark" />
    </el-form-item>
  </el-form>
</template>

<script setup>
import { reactive } from 'vue'

const form = reactive({
  hideSource: true,
  hideUser: true,
  hideRemark: true
})
//点击改变事件
function changeSource(){}

function changeUse(){

}

function changeRemark(){

}
</script>

<style scoped>
.desc {
  color: #666;
}

.custom-label :deep(.el-form-item__label) {
  font-size: 16px;
  font-weight: bold;
  color: black;
}
</style>
