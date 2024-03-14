<template>
  <div class="lending-box" id="lending-box">
    <div class="box-title">放贷时间区间</div>
    <el-form :model="form" :rules="rules" ref="formRef">
      <el-table :data="form.lendList">
        <el-table-column>
          <template #default="{  $index  }">
            <el-form-item :prop="`lendList.${$index}.startDate`" :rules="rules.startDate" >
              <el-date-picker v-model="form.lendList[$index].startDate" value-format="YYYY-MM" type="month" @blur="checkStartAndEnd()" placeholder="请选择放贷时间" />
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column align="center">
          <template #default>
            <span>-</span>
          </template>
        </el-table-column>
        <el-table-column>
          <template #default="{  $index  }">
            <el-form-item :prop="`lendList.${$index}.endDate`" :rules="rules.endDate"  >
              <el-date-picker  v-model="form.lendList[$index].endDate" value-format="YYYY-MM" type="month" @blur="checkStartAndEnd(1)" placeholder="请选择放贷时间" />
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
                :disabled="$index == form.lendList.length - 1"
                @click="moveDown($index, row)"
                icon="Bottom"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                type="text"
                icon="CircleClose"
                :disabled="form.lendList.length == 1"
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
const emit = defineEmits(['update:lendingTimeList']);
const props = defineProps({
  lendingTimeList:{
    type:Array,
    required: true,
  }
})
//表单信息
const data = reactive({
  form: {
    lendList: [
      {
        startDate: undefined,
        endDate: undefined,
      }
    ],
  },
  rules: {
    startDate: [{ required: false, message:proxy.pleaseInput('开始年龄区间'), trigger: "blur" },
    ],
    endDate: [{ required: false, message:proxy.pleaseInput('结束年龄区间'), trigger: "blur" },
    ],
  },
});
const { form, rules } = toRefs(data);

//添加行
function addtab(index){
    let row = {
        startDate: undefined,
        endDate: undefined,
    }
    form.value.lendList.splice(index + 1,0,row);
}
//删除行
function handleDel(row,index){
    form.value.lendList.splice(index,1);
}
//上移
function moveUp(index,row){
    if(!row.startDate || !row.endDate){
      return proxy.$modal.msgWarning('请输入对应的值之后再进行移动')
    }
    let upData = form.value.lendList[index - 1];
    form.value.lendList.splice(index - 1, 1);
    form.value.lendList.splice(index, 0, upData);
    checkStartAndEnd()
}
//下移
function moveDown(index,row){
    if(!row.startDate || !row.endDate){
      return proxy.$modal.msgWarning('请输入对应的值之后再进行移动')
    }
    let downData = form.value.lendList[index + 1];
    form.value.lendList.splice(index + 1, 1);
    form.value.lendList.splice(index, 0, downData);
    checkStartAndEnd()
}
//检测开始数字与结束数字
function checkStartAndEnd(focusVal){
  proxy.$refs['formRef'].validate( valid => {
    form.value.lendList.forEach((item,index) => {
      if(form.value.lendList[index + 1] && new Date(form.value.lendList[index + 1].startDate?.replace(/-/g,"\/")).getTime() < new Date(item.endDate?.replace(/-/g,"\/")).getTime()){
        form.value.lendList[index + 1].startDate = '';
        return proxy.$modal.msgWarning('放贷时间前区间不能大于后区间')
      }
      if(item.startDate && item.endDate  && new Date(item.startDate?.replace(/-/g,"\/")) >= new Date(item.endDate?.replace(/-/g,"\/"))){
        item.endDate = '';
        return proxy.$modal.msgWarning('放贷时间前区间不能大于后区间')
      }
    });
    props.lendingTimeList.value = form.value.lendList;
    emit('update:lendingTimeList',form.value.lendList)
  })
}
watch(()=>props.lendingTimeList,(val)=>{
  form.value.lendList = props.lendingTimeList.length > 0?props.lendingTimeList:[{
    startDate: undefined,
    endDate: undefined,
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
.lending-box{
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
