<template>
     <div class="asset-over view-right">
        <div class="title">资产综述</div>
        <el-form label-position="top" :model="viewForm" :rules="viewRules">
            <el-form-item label="总结内容" prop="assetOverview" >
                <textarea class="asset-overview-input" v-if="props.viewReport != 1" :disabled="props.viewReport == 1" type="textarea" v-model="viewForm.assetOverview" placeholder="请输入总结内容"></textarea>
                <div v-else-if="props.viewReport == 1 && viewForm.assetOverview" class="assetOverview">
                  <div v-for="(item,index) in viewForm.assetOverview.split('\n')" :key="index">{{ item }}</div>
                </div>
                <div v-else class="assetOverview"></div>
            </el-form-item>
            <div class="mt10">
              <el-button v-if="props.viewReport == 0" :loading="subloading" type="primary" @click="submitData">保存</el-button>
            </div>
        </el-form>
    </div>
</template>
<script setup>
import { selectCreditEvidence ,updateAssetOverview} from "@/api/assessment/assessment";
// //全局数据
const { proxy } = getCurrentInstance();
const route = useRoute();
const viewForm = ref({
    assetOverview: ''
})
const props = defineProps({
  exType:{
    required: true,
    type:Number,
    default:1
  },
   viewReport: {
    //是否事生成报告
    required: false,
    type:Number,
    default:0
  },
});
const viewRules = ref({
    assetOverview: [
        { required: false, message: '请输入总结内容', trigger: 'blur' }
    ],
});
const loading = ref(false);

//查询债权证据链评估
function getData(){
  let req = {
    recordId:route.params.id
  }
  selectCreditEvidence(req)
    .then((res) => {
      loading.value = false;
      viewForm.value.assetOverview = res.data.assetOverview;
    })
    .catch((err) => {
      loading.value = false;
    });
}
getData();

//提交数据
function submitData(){
    let req = {
        recordId:parseInt(route.params.id),
        assetOverview:viewForm.value.assetOverview,
        templateType:props.exType
    }
    updateAssetOverview(req)
        .then((res) => {
            proxy.$modal.msgSuccess("操作成功！");
        })
        .catch((err) => {});
}
</script>
<style lang="scss" scoped>
.view-right{
  background-color: #fff;
    padding: 20px 40px;
    border:1px solid #999;
    border-radius: 10px;
}
.view-right .title{
    margin: 1rem 0;
    font-size: 1.2rem;
    line-height: 2.5rem;
}
.asset-overview-input{
  background-color: #fff !important;
  width: 50rem;
  box-shadow:none;
  border:1px solid #999;
  border-radius: 2px;
  padding: 10px;
  height: 150px;
}
.asset-overview-input:focus{
  border:1px solid rgb(199, 199, 199);
}
.assetOverview{
  color: #555;
  font-size: 14px;
  padding: 10px;
  min-width: 50vw;
  min-height: 150px;
  border: 1px solid #999;
  &>div{
    line-height: 23px;
  }
}
</style>
