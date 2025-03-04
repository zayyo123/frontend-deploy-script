<template>
  <el-dialog title="质检设置" v-model="open" append-to-body width="650px" :before-close="cancel">
    <el-form ref="formRef" label-width="120px" :model="form" :rules="rules">
      <el-form-item prop="seatModel" label="坐席模型">
        <el-select style="width:80%;" v-model="form.seatModel" multiple collapse-tags collapse-tags-tooltip clearable
          filterable placeholder="请选择坐席模型">
          <el-option v-for="item in agentOption" :key="item.id" :value="item.id" :label="item.modleName" />
        </el-select>
      </el-form-item>
      <el-form-item prop="clientModel" label="客户模型">
        <el-select style="width:80%;" v-model="form.clientModel" multiple collapse-tags collapse-tags-tooltip clearable
          filterable placeholder="请选择客户模型">
          <el-option v-for="item in customerOption" :key="item.id" :value="item.id" :label="item.modleName" />
        </el-select>
      </el-form-item>
      <el-form-item prop="qualityType" label="质检时段及数量">
        <div style="width:100%">
          <el-radio-group v-model="form.qualityType">
            <el-radio :label="0">平均质检</el-radio>
            <el-radio :label="1">自定义</el-radio>
          </el-radio-group>
          <div style="color:#b02537;">注：输入数字 0 为全量质检；</div>
        </div>
      </el-form-item>
      <el-form-item prop="qualityList">
        <div style="width:100%">
          <div class="time-list" v-if="form.qualityType == 0">
            <div class="time-item" v-for="(item, index) in form.qualityList" :key="item.key">
              <div style="width:180px;">
                <el-time-picker style="width:180px;" v-model="item.time" is-range range-separator=" "
                  @blur="handleChangeTime(index)" start-placeholder="开始时间" end-placeholder="结束时间" format="HH:mm"
                  value-format="HH:mm" />
              </div>
              <span class="ml20">
                每小时均质检
                <el-input v-model="item.num" style="width:120px;" placeholder="请输入数字" />&nbsp;个
                <el-button :loading="loading" class="ml20" type="text" @click="add(row, index)" icon="Plus" />
                <el-button :loading="loading" type="text" v-if="index != 0" @click="remove(row, index)" icon="Delete" />
              </span>
            </div>
          </div>
          <el-table style="width:100%" :loading="loading" :data="form.qualityList" v-if="form.qualityType == 1">
            <el-table-column align="center" prop="time" label="质检时段">
              <template #default="{ row, $index }">
                <el-time-picker style="width:180px;" v-model="row.time" is-range range-separator=" "
                  @blur="handleChangeTime($index)" start-placeholder="开始时间" end-placeholder="结束时间" format="HH:mm"
                  value-format="HH:mm" />
              </template>
            </el-table-column>
            <el-table-column align="center" prop="num" label="质检数量" width="140">
              <template #default="{ row }">
                <el-input v-model="row.num" placeholder="请输入数量" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="60">
              <template #default="{ row, $index }">
                <div>
                  <el-button :loading="loading" type="text" v-if="$index == 0" @click="add(row, $index)" icon="Plus" />
                  <el-button :loading="loading" type="text" v-if="$index != 0" @click="remove(row, $index)"
                    icon="Delete" />
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <div>
        <el-button :loading="loading" @click="cancel">取消</el-button>
        <el-button :loading="loading" type="primary" @click="submit">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { getAgentOptionApi, getCustomerOptionApi } from "@/api/options";
import { editTeamQcApi, getConfigApi } from "@/api/qcService/institutionQc";
const { proxy } = getCurrentInstance()
const data = reactive({
  form: {
    qualityType: 0,
    qualityList: [{
      key: +new Date(),
      time: undefined,
      num: undefined
    }]
  },
  rules: {
    qualityInspector: [{ required: true, messgae: '请选择质检员', trigger: 'blur' }],
    seatModel: [{ required: true, messgae: '请选择坐席模型', trigger: 'blur' }],
    clientModel: [{ required: true, messgae: '请选择客户模型', trigger: 'blur' }],
    qualityType: [{ required: true, messgae: '质检时段及数量', trigger: 'blur' }],
  }
})
const agentOption = ref([])
const customerOption = ref([])
const open = ref(false)
const loading = ref(false)
const { form, rules } = toRefs(data)


function submit() {
  proxy.$refs['formRef'].validate(valid => {
    if (valid) {
      const reqForm = JSON.parse(JSON.stringify(form.value))
      editTeamQcApi(reqForm).then(() => {
        cancel()
        props.getList && props.getList()
        proxy.$modal.msgSuccess('操作成功！')
      })
    }
  })
}


function add(row, index) {
  if (form.value.qualityList.length > 12) {
    return false
  }
  const obj = { key: +new Date(), time: undefined, num: undefined }
  form.value.qualityList.splice(index + 1, 0, obj)
}
function remove(row, index) {
  if (form.value.qualityList.length == 1) {
    return false
  }
  form.value.qualityList.splice(index, 1)
}
function openDialog(data) {
  open.value = true
  getConfigFun(data)
}
function cancel() {
  open.value = false
}

// 选择时间
function handleChangeTime(index) {
  nextTick(() => {
    const arr = form.value.qualityList
    const date = new Date()
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const day = date.getDate() + 1

    for (let i = 0; i < arr.length; index++) {
      if (!arr[i] || !arr[index] || !arr[i].time || !arr[index].time) {
        return false
      }
      if (i < index) {
        const upEndTime = `${year}-${month}-${day} ${arr[i].time[1]}`
        const CurEndTime = `${year}-${month}-${day} ${arr[index].time[0]}`
        if (upEndTime > CurEndTime) {
          arr[index].time = undefined
          proxy.$modal.msgWarning('开始时间不能小于上一个时间段的结束时间，请重新选择时间范围！')
          return false
        }
      }
    }
  })
}

function getConfigFun(data) {
  getConfigApi(data).then(res => {
    console.log(111111, res);

  })
}

getAgentOptionFun()
function getAgentOptionFun() {
  getAgentOptionApi().then(res => {
    agentOption.value = res.data
  })

}
getCustomerOptionFun()
function getCustomerOptionFun() {
  getCustomerOptionApi().then(res => {
    customerOption.value = res.data
  })
}
defineExpose({ openDialog })
</script>
<style lang="scss" scoped>
.time-list {
  .time-item {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
  }
}
</style>