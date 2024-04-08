<template>
  <el-dialog title="导出" v-model="open" width="500px" append-to-body :before-close="cancel">
    <el-form :model="form" :rules="rules" ref="formRef" label-width="90px">
      <el-form-item label="导出字段" prop="headers">
        <el-checkbox v-model="checkAll.isAll" :indeterminate="checkAll.isIndeterminate"
                     @change="handleCheckAllChange">全选
        </el-checkbox>
        <br/>
        <el-checkbox-group v-model="form.headers" @change="handleCheckedDerivedFieldChange">
          <el-checkbox v-for="headers in derivedFields" :key="headers" :label="headers">
            {{ headers }}
          </el-checkbox>
        </el-checkbox-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <div>
        <el-button :loading="loading" @click="cancel">取消</el-button>
        <el-button :loading="loading" type="primary" @click="sumbit">导出</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import {getExportHeaders} from "@/api/assets/zccasemanage.js";
import {blobToOriginalData} from "@/utils/common";

const {proxy} = getCurrentInstance()
const open = ref(false)
const loading = ref(false)
const checkAll = ref({
  isAll: false,
  isIndeterminate: false,
})
const derivedFields = ref([])
const data = reactive({
  form: {
    allQuery: undefined,
    settleState: undefined,
    caseIds: undefined,
    headers: undefined,
  },
  rules: {
    headers: [{required: true, message: '请选择导出字段', trigger: 'blur'}]
  }
})
const {form, rules} = toRefs(data)

// 提交
function sumbit() {
  proxy.$refs['formRef'].validate(async (valid) => {
    if (valid) {
      const reqForm = JSON.parse(JSON.stringify(form.value))
      const result = await proxy.downloadforjson('/caseManage/case/library/exportAsset', reqForm, `资产台账数据_${+new Date()}.xlsx`)
      blobToOriginalData(result).then(array => {
        proxy.$modal.alertWarning(
            `此导出操作已成功提交，请前往导出日志查看导出结果!\n
           任务文件名称：${array.data}`
        )
      }).catch(error => {
        console.error('转换出错：', error);
      });
      cancel()
    }
  })
}

const handleCheckAllChange = (val) => {
  form.value.headers = val ? JSON.parse(JSON.stringify(derivedFields.value)) : []
  checkAll.value.isIndeterminate = false
}
const handleCheckedDerivedFieldChange = (value) => {
  const checkedCount = value.length
  checkAll.value.isAll = checkedCount === derivedFields.value.length
  checkAll.value.isIndeterminate = checkedCount > 0 && checkedCount < derivedFields.value.length
}

// 获取导出字段
getExportHeaderList()

function getExportHeaderList() {
  getExportHeaders().then(res => {
    derivedFields.value = res.data
    form.value.headers = res.data
  })
}

// 打开
function openDialog(data) {
  open.value = true
  form.value = JSON.parse(JSON.stringify(data))
  checkAll.value.isAll = true
  form.value.headers = derivedFields.value
}

// 关闭
function cancel() {
  proxy.resetForm('formRef')
  open.value = false
  loading.value = false
  checkAll.value.isAll = true
  form.value = {
    allQuery: undefined,
    settleState: undefined,
    caseIds: undefined,
    headers: derivedFields.value,
  }
  checkAll.value.isIndeterminate = false
}

defineExpose({openDialog})
</script>