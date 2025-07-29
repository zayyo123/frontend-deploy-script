<template>
  <el-form label-width="100px">
    <el-form-item label="导入来源:" class="custom-label">
      <span class="desc">开启后，导入来源将对处置端隐藏</span>
      <el-switch 
        v-model="form.importSource" 
        class="myswitch ml20"
        active-color="#2ECC71"
        :active-value="1"
        :inactive-value="0"
        active-text="开"
        inactive-text="关"
        @change="change" />
    </el-form-item>

    <el-form-item label="添加人:" class="custom-label">
      <span class="desc">开启后，添加人将对处置端隐藏</span>
      <el-switch
        v-model="form.createBy"
        class="myswitch ml20"
        active-color="#2ECC71"
        :active-value="1"
        :inactive-value="0"
        active-text="开"
        inactive-text="关"
        @change="change"/>
    </el-form-item>

    <el-form-item label="备注:" class="custom-label">
      <span class="desc">开启后，备注将对处置端隐藏</span>
      <el-switch
       v-model="form.remark" 
        class="myswitch ml20"
        active-color="#2ECC71"
        :active-value="1"
        :inactive-value="0"
        active-text="开"
        inactive-text="关"
        @change="change" />
    </el-form-item>
  </el-form>
</template>

<script setup>
import { reactive } from 'vue';
import {updateWithContactSwitch,selectWithContactSwitch} from '@/api/team/teamlist/inHidding.js'

const form = reactive({
  importSource: 1,
  createBy: 1,
  remark: 1,
});

const props = defineProps({
  teamId: {},
});
//点击改变事件
function change(){
  updateWithContactSwitch(
    {
       ...form,
      teamId: props.teamId
    }
  );
}

selectWithContactSwitch({teamId:props.teamId}).then(res=>{
  if (res.data) {
    Object.assign(form, res.data);
  }
})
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
