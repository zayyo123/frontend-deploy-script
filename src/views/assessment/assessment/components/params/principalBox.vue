<template>
  <div class="principal-box" id="principal-box">
    <div class="box-title">本金区间</div>
    <el-form :model="form" :rules="rules"  ref="formRef">
      <el-table :data="form.principalList">
        <el-table-column>
          <template #default="{ row, $index }">
            <el-form-item :prop="`principalList.${$index}.startAmount`" :rules="rules.startAmount" >
              <el-input v-model="row.startAmount" placeholder="请填写"  @blur="checkStartAndEnd()" />
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column align="center">
          <template #default>
            <span>≤ 本金区间 ＜</span>
          </template>
        </el-table-column>
        <el-table-column>
          <template #default="{ row, $index }">
            <el-form-item :prop="`principalList.${$index}.endAmount`" :rules="rules.endAmount"  >
              <el-input style="width:80%" v-model="row.endAmount" placeholder="请填写"  @blur="checkStartAndEnd(1)" /><span style="width:20%;text-align:center">元</span>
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
                :disabled="$index == form.principalList.length - 1"
                @click="moveDown($index, row)"
                icon="Bottom"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                type="text"
                icon="CircleClose"
                :disabled="form.principalList.length == 1"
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
const emit = defineEmits(['update:principalLists']);
const props = defineProps({
  principalLists:{
    type:Array,
    required: true,
  }
})
//表单信息
const data = reactive({
  form: {
    principalList: [
      {
        startAmount: undefined,
        endAmount: undefined,
      }
    ],
  },
  rules: {
    startAmount: [
      { required: false, message: proxy.pleaseInput('本金区间'), trigger: "blur" },
      {
        pattern: /^[0-9]+.?[0-9]*$|\+/,
        message: proxy.pleaseInput('正确的金额'),
        trigger: "blur",
      },
    ],
    endAmount: [
      { required: false, message: proxy.pleaseInput('本金区间'), trigger: "blur" },
      {
        pattern: /^[0-9]+.?[0-9]*$|\+/,
        message: proxy.pleaseInput('正确的金额'),
        trigger: "blur",
      },
    ],
  },
});
const { form, rules } = toRefs(data);

//添加行
function addtab(index){
    let row = {
        startAmount: undefined,
        endAmount: undefined,
    }
    form.value.principalList.splice(index + 1,0,row);
}
//删除行
function handleDel(row,index){
    form.value.principalList.splice(index,1);
}
//上移
function moveUp(index,row){
    if(!row.startAmount || !row.endAmount){
      return proxy.$modal.msgWarning('请输入对应的值之后再进行移动')
    }
    let upData = form.value.principalList[index - 1];
    form.value.principalList.splice(index - 1, 1);
    form.value.principalList.splice(index, 0, upData);
    checkStartAndEnd()
}
//下移
function moveDown(index,row){
    if(!row.startAmount || !row.endAmount){
      return proxy.$modal.msgWarning('请输入对应的值之后再进行移动')
    }
    let downData = form.value.principalList[index + 1];
    form.value.principalList.splice(index + 1, 1);
    form.value.principalList.splice(index, 0, downData);
    checkStartAndEnd()
}
//检测开始数字与结束数字
function checkStartAndEnd(focusVal){
  proxy.$refs['formRef'].validate( valid => {
    form.value.principalList.forEach((item,index) => {
      if(!focusVal && item.startAmount  && item.startAmount == "+"){
        item.startAmount = '';
        return proxy.$modal.msgWarning('请不要在前区间输入"+"')
      }
      if(item.startAmount && item.startAmount != "+" && item.startAmount.length >= 20  || item.startAmount && item.startAmount != "+" && Number(item.startAmount) < 0){
        item.startAmount = '';
        return proxy.$modal.msgWarning('本金不能大于20位或小于0')
      }
      if(item.endAmount && item.endAmount != "+" && item.endAmount.length >= 20 || item.endAmount && item.endAmount != "+" && Number(item.endAmount) < 0){
        item.endAmount = '';
        return proxy.$modal.msgWarning('本金不能大于20位或小于0')
      }
      if(item.startAmount  && item.endAmount != "+" && Number(item.startAmount) >= Number(item.endAmount)){
        item.endAmount = '';
        return proxy.$modal.msgWarning('本金前区间不能大于后区间')
      }
      if(form.value.principalList[index + 1]  && item.endAmount != "+" && Number(form.value.principalList[index + 1].startAmount) < Number(item.endAmount)){
        form.value.principalList[index + 1].startAmount = '';
        return proxy.$modal.msgWarning(`本金上一行的后区间不能小于下一行的前区间`)
      }
    });
    props.principalLists.value = form.value.principalList;
    emit('update:principalLists',form.value.principalList)
  })
}
watch(()=>props.principalLists,(val)=>{
  form.value.principalList = props.principalLists.length > 0?props.principalLists:[{
    startAmount: undefined,
    endAmount: undefined,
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
.principal-box{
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
