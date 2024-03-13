<template>
  <div class="over-day-box" id="over-day-box">
    <div class="box-title">实际逾期天数区间</div>
    <el-form :model="form" :rules="rules" ref="formRef">
      <el-table :data="form.dayList">
        <el-table-column>
          <template #default="{ row , $index}">
            <el-form-item  :prop="`dayList.${$index}.startNumeric`" :rules="rules.startNumeric" >
              <el-input v-model="row.startNumeric" placeholder="请填写"  @blur="checkStartAndEnd()" />
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column align="center">
          <template #default>
            <span>≤ 实际逾期天数 ＜</span>
          </template>
        </el-table-column>
        <el-table-column>
          <template #default="{ row, $index }">
            <el-form-item :prop="`dayList.${$index}.endNumeric`" :rules="rules.endNumeric" >
              <el-input style="width:80%" v-model="row.endNumeric" placeholder="请填写"  @blur="checkStartAndEnd(1)" /><span style="width:20%;text-align:center">天</span>
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column>
          <template #default="{ row, $index }">
            <el-tooltip content="新增" placement="top">
              <el-button type="text" icon="CirclePlus" @click="addtab($index)"></el-button>
            </el-tooltip>
            <el-tooltip content="上移" placement="top">
              <el-button
                type="text"
                icon="Top"
                :disabled="$index == 0"
                @click="moveUp($index, row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="下移" placement="top">
              <el-button
                type="text"
                :disabled="$index == form.dayList.length - 1"
                @click="moveDown($index, row)"
                icon="Bottom"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                type="text"
                icon="CircleClose"
                :disabled="form.dayList.length == 1"
                @click="handleDel(row, $index)"
              ></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
  </div>
</template>
<script setup>
//全局数据
const { proxy } = getCurrentInstance();
const emit = defineEmits(['update:overdueDaysList']);
const props = defineProps({
  overdueDaysList:{
    type:Array,
    required: true,
  }
})
//表单信息
const data = reactive({
  form: {
    dayList: [
      {
        startNumeric: undefined,
        endNumeric: undefined,
      }
    ],
  },
  rules: {
    startNumeric: [
      { required: false, message:proxy.pleaseInput('开始逾期区间'), trigger: "blur" },
      {
        pattern: /^[0-9]+.?[0-9]*$|\+/,
        message: proxy.pleaseInput('数字'),
        trigger: "blur",
      },
    ],
    endNumeric: [
      { required: false, message: proxy.pleaseInput('结束逾期区间'), trigger: "blur" },
      {
        pattern: /^[0-9]+.?[0-9]*$|\+/,
        message: proxy.pleaseInput('数字'),
        trigger: "blur",
      },
    ],
  },
});
const { form, rules } = toRefs(data);

//添加行
function addtab(index){
    let row = {
        startNumeric: undefined,
        endNumeric: undefined,
    }
    form.value.dayList.splice(index + 1,0,row);
}
//删除行
function handleDel(row,index){
    form.value.dayList.splice(index,1);
}
//上移
function moveUp(index,row){
    if(!row.startNumeric || !row.endNumeric){
      return proxy.$modal.msgWarning('请输入对应的值之后再进行移动')
    }
    let upData = form.value.dayList[index - 1];
    form.value.dayList.splice(index - 1, 1);
    form.value.dayList.splice(index, 0, upData);
    checkStartAndEnd()
}
//下移
function moveDown(index,row){
    if(!row.startNumeric || !row.endNumeric){
      return proxy.$modal.msgWarning('请输入对应的值之后再进行移动')
    }
    let downData = form.value.dayList[index + 1];
    form.value.dayList.splice(index + 1, 1);
    form.value.dayList.splice(index, 0, downData);
    checkStartAndEnd()
}
//检测开始数字与结束数字
function checkStartAndEnd(focusVal){
  proxy.$refs['formRef'].validate( valid => {
    form.value.dayList.forEach((item,index) => {
      if(!focusVal && item.startNumeric && item.startNumeric == "+"){
        item.startNumeric = '';
        return proxy.$modal.msgWarning('请不要在前区间输入"+"')
      }
      if(item.startNumeric && item.startNumeric != "+" && item.startNumeric.length >= 11  || item.startNumeric && item.startNumeric != "+" && Number(item.startNumeric) < 0){
        item.startNumeric = '';
        return proxy.$modal.msgWarning('实际逾期天数不能大于10位或小于0')
      }
      if(item.endNumeric && item.endNumeric != "+" && item.endNumeric.length >= 11 || item.endNumeric && item.endNumeric != "+" && Number(item.endNumeric) < 0){
        item.endNumeric = '';
        return proxy.$modal.msgWarning('实际逾期天数不能大于10位或小于0')
      }
      if(item.startNumeric && item.endNumeric != "+" && Number(item.startNumeric) >= Number(item.endNumeric)){
        item.endNumeric = '';
        return proxy.$modal.msgWarning('实际逾期天数前区间不能大于后区间')
      }
      if(form.value.dayList[index + 1] && item.endNumeric != "+" && Number(form.value.dayList[index + 1].startNumeric) < Number(item.endNumeric)){
        form.value.dayList[index + 1].startNumeric = '';
        return proxy.$modal.msgWarning(`实际逾期天数上一行的后区间不能小于下一行的前区间`)
      }
    });
    props.overdueDaysList.value = form.value.dayList;
    emit('update:overdueDaysList',form.value.dayList)
  })
}
watch(()=>props.overdueDaysList,(val)=>{
  form.value.dayList = props.overdueDaysList.length > 0?props.overdueDaysList:[{
    startNumeric: undefined,
    endNumeric: undefined,
  }];
})
</script>
<style lang="scss" scoped>
:deep(.el-table thead){
    display: none;
}
:deep(.el-table td.el-table__cell){
    border:none
}
:deep(.el-table__inner-wrapper::before){
    content:none
}
:deep(.el-icon){
    width: 18px;
    height: 18px;
}
:deep(.el-form-item__error){
  position: unset;
}
.over-day-box{
    padding: 20px 20px 40px 20px;
    border: 1px solid #ddd;
    background: #fff;
    border-radius: 10px;
    margin-bottom: 20px;
    .box-title{
        margin:10px 10px 20px;
    }
}
</style>
