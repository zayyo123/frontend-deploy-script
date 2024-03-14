<template>
  <div class="periods-box" id="periods-box">
    <div class="box-title">贷款期数设置</div>
    <el-form :model="form" :rules="rules"  ref="formRef">
      <el-table :data="form.periodsList">
        <el-table-column>
          <template #default="{ row, $index  }">
            <el-form-item :prop="`periodsList.${$index}.startNumeric`" :rules="rules.startNumeric" >
              <el-input style="width:80%" v-model="row.startNumeric" placeholder="请填写" @blur="checkStartAndEnd()"  /><span style="width:20%;text-align:center">期</span>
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
                :disabled="$index == form.periodsList.length - 1"
                @click="moveDown($index, row)"
                icon="Bottom"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                type="text"
                icon="CircleClose"
                :disabled="form.periodsList.length == 1"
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
const emit = defineEmits(['update:periodsNumberList']);
const props = defineProps({
  periodsNumberList:{
    type:Array,
    required: true,
  }
})
//表单信息
const data = reactive({
  form: {
    periodsList: [
      {
        startNumeric: undefined,
      }
    ],
  },
  rules: {
    startNumeric: [
      { required: false, message:proxy.pleaseInput('结束年龄区间'), trigger: "blur" },
      {
        pattern: /[?!^0-9]/g,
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
    }
    form.value.periodsList.splice(index + 1,0,row);
}
//删除行
function handleDel(row,index){
    form.value.periodsList.splice(index,1);
}
//上移
function moveUp(index,row){
   if(!row.startNumeric){
      return proxy.$modal.msgWarning('请输入对应的值之后再进行移动')
    }
    let upData = form.value.periodsList[index - 1];
    form.value.periodsList.splice(index - 1, 1);
    form.value.periodsList.splice(index, 0, upData);
}
//下移
function moveDown(index,row){
   if(!row.startNumeric){
      return proxy.$modal.msgWarning('请输入对应的值之后再进行移动')
    }
    let downData = form.value.periodsList[index + 1];
    form.value.periodsList.splice(index + 1, 1);
    form.value.periodsList.splice(index, 0, downData);
}
//检测开始数字与结束数字
function checkStartAndEnd(){
  proxy.$refs['formRef'].validate( valid => {
    form.value.periodsList.forEach((item,index) => {
      if(form.value.periodsList[index + 1] && form.value.periodsList[index + 1].startNumeric.length > 0 && Number(form.value.periodsList[index + 1].startNumeric) < Number(item.startNumeric)){
        form.value.periodsList[index + 1].startNumeric = '';
        return proxy.$modal.msgWarning('贷款期数上区间不能大于下区间')
      }
        if(item.startNumeric && item.startNumeric != "+" && item.startNumeric.length >= 11  || item.startNumeric && item.startNumeric != "+" && Number(item.startNumeric) < 0){
        item.startNumeric = '';
        return proxy.$modal.msgWarning('贷款期数不能大于11位或小于0')
      }
    });
    props.periodsNumberList.value = form.value.periodsList;
    emit('update:periodsNumberList',form.value.periodsList)
  })
}
watch(()=>props.periodsNumberList,(val)=>{
  form.value.periodsList = props.periodsNumberList.length > 0?props.periodsNumberList:[{
    startNumeric: undefined,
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
.periods-box{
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
