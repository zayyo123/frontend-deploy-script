<template>
  <el-dialog title="绑定资产包" v-model="open" width="750px" :before-close="cancel" append-to-body>
    <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
      <el-form-item label="已选人员" prop="userId">
          <el-select v-model="form.userId" placeholder="请输入或选择资产包名称" clearable filterable :reserve-keyword="false"
                     multiple  style="width: 240px">
            <el-option v-for="item in personnel" :key="item.userId" :label="`${item.nickName}(${item.employeeId})`" :value="item.userId" />
          </el-select>
      </el-form-item>
      <el-form-item label="选择资产包" prop="packageNameList">
        <el-select
            v-model="form.packageNameList"
            placeholder="请选择"
            clearable
            filterable
            multiple
            style="width:240px">
          <el-option v-for="item in classifyList" :key="item.batchNum" :label="`${item.packageName}(${item.batchNum})`" :value="item.batchNum">
          </el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" :loading="loading"  @click="submit">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import {gitManageList,editInvestorConfig} from "@/api/investorMgmt/investorMgmtindex";

const emit = defineEmits(["parentgetList"]);
const { proxy } = getCurrentInstance();
const open = ref(false);
const loading = ref(false);
const data = reactive({
  form: {
    userId: undefined,
    entrustMoneyId: undefined,
    packageNameList:[]
  },
  rules: {
    userId: [
      { required: true, message: '请选择人员', trigger: 'change' }
    ],
    packageNameList: [
      { required: true, message: '请选择资产包', trigger: 'change' }
    ]
  }
})
const { form , rules } = toRefs(data);

const personnel = ref([])
const classifyList = ref([])

//打开弹窗
function opendialog(row) {
  reset()
  personnel.value = row
  form.value.userId = row.map(item => item.userId);
  if (row.length === 1) {
    const arr = row.map(item => item.assetBatchNums?.split(','));
    if(arr.length > 0) {
      arr[0]?.forEach((item)=>{
        form.value.packageNameList.push(item)
      })
    }
  }
  open.value = true
  getInvestorConfigList()
}
// 获取资产包
function getInvestorConfigList(List){
  gitManageList().then((res)=>{
    classifyList.value = res.rows
  })
}

//提交
function submit() {

// 过滤出在 list1 中存在的 batchNum，并构建新的数组
  const filteredList1 = classifyList.value.filter(item => form.value.packageNameList.includes(item.batchNum));
// 拼接 packageName 和 batchNum，并用逗号分隔
  const result = filteredList1.map(item => `${item.packageName}(${item.batchNum})`).join(', ');


  const req = {
    userIds: form.value.userId,
    assetBatchNumsList: form.value.packageNameList,
    assetBatchNames: result,
  }


  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      loading.value = true;
      editInvestorConfig(req)
          .then((res) => {
            emit("parentgetList");
            cancel();
            loading.value = false;
            proxy.$modal.msgSuccess("操作成功");
          })
          .catch((err) => {
            cancel();
            loading.value = false;
            proxy.$modal.msgError(err.mssage);
          });
    }
  });
}

//重置
function reset() {
  form.value = {
    userId: undefined,
    entrustMoneyId: undefined,
    packageNameList:[]
  }
  proxy.resetForm('formRef');
}

//取消
function cancel() {
  reset()
  open.value = false
}

defineExpose({
  opendialog
})
</script>

<style scoped>

</style>