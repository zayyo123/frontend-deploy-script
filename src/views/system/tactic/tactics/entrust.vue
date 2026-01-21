<template>
  <el-table v-loading="loading" :data="entrustList">
    <el-table-column label="序号" type="index" align="center" width="50px" :index="tableIndex"></el-table-column>
    <el-table-column label="策略名称" prop="strategyName" align="center"></el-table-column>
    <el-table-column label="更新时间" prop="updateTime" align="center"></el-table-column>
    <el-table-column label="状态" prop="state" align="center">
      <template #default="{ row }">
        <el-switch class="myswitch" v-model="row.state" active-color="#2ECC71" active-value="0" inactive-value="1"
          active-text="开" inactive-text="关" @change="handleState(row)"
          v-if="checkPermi(['tactics:entrust:status'])"></el-switch>
        <span v-else>{{ row.state == 0 ? '开启' : '关闭' }}</span>
      </template>
    </el-table-column>
    <el-table-column label="操作">
      <template #default="{ row }">
        <el-button type="primary" v-hasPermi="['tactics:entrust:edit']" link @click="editList(row)">修改</el-button>
        <el-button type="primary" v-hasPermi="['tactics:entrust:del']" link @click="removeList(row)">删除</el-button>
      </template>
    </el-table-column>
  </el-table>
  <el-dialog :title="title" v-model="open" width="900px" append-to-body :before-close="cancel">
    <el-form :model="form" :rules="rules" inline ref="entrustRef" label-width="120px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="策略名称" prop="strategyName">
            <el-input v-model="form.strategyName" placeholder="请输入策略名称"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态" prop="state">
            <el-switch class="myswitch" v-model="form.state" active-color="#2ECC71" active-value="0" inactive-value="1"
              active-text="开" inactive-text="关"></el-switch>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="计息方式：" prop="interestType">
            <el-radio-group v-model="form.interestType">
              <el-radio label="0" value="0">日利息公式</el-radio>
              <el-radio label="1" value="1">合规利率公式</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <div v-if="form.interestType == 0">
          <el-col :span="24">
            <el-form-item label=" ">
              <el-form-item style="margin-right:10px">
                <el-input v-model="form.formulaPercent1" style="width: 110px" disabled placeholder="剩余应还本金" />
              </el-form-item>
              * &nbsp;
              <el-form-item style="margin-right:10px">
                <el-input v-model="form.formulaPercent2" style="width: 110px" disabled placeholder="贷款利率" />
              </el-form-item>/&nbsp;&nbsp;
              <el-form-item style="margin-right:10px" prop="formulaPercent">
                <el-input v-model="form.formulaPercent" style="width: 110px" placeholder="请输入天数" />
              </el-form-item>
            </el-form-item>
          </el-col>
          <el-col :span="19">
            <el-form-item label=" ">
              注：剩余应还本金为案件每日凌晨的剩余应还本金，贷款利率为案件的年利率，
              每日凌晨计算当日的利息！
            </el-form-item>
          </el-col>
        </div>
        <el-col :span="24" v-if="form.interestType == 1">
          <el-form-item label=" ">
            债权本金 + 债权本金 * ( 当天日期 - 逾期日期（末次） ）/&nbsp;
            <el-form-item prop="formulaPercent1">
              <el-input v-model="form.formulaPercent1" style="width: 110px" placeholder="请输入数值"></el-input>&nbsp;
            </el-form-item>
            * &nbsp;
            <el-form-item prop="formulaPercent2">
              <el-input v-model="form.formulaPercent2" style="width: 110px" placeholder="请输入数值"></el-input>&nbsp;%
            </el-form-item>
            + 剩余债权费用 &nbsp;
            <el-form-item prop="formulaPercent3">
              <el-input v-model="form.formulaPercent3" style="width: 110px" placeholder="请输入数值"></el-input>&nbsp;%
            </el-form-item>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" :loading="subloading" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import {
  getentrustList,
  addEntrust,
  editEntrust,
  deleteEntrust,
} from "@/api/system/tactic";
import { checkPermi } from "@/utils/permission";
const props = defineProps({
  queryParams: {
    type: Object,
  },
});
const { proxy } = getCurrentInstance();

const total = inject("total");
const $getList = inject("getList");

const loading = ref(false);
const subloading = ref(false);
const entrustList = ref([]);

const title = ref("");
const open = ref(false);
const data = reactive({
  form: {
    state: "0",
    interestType: "0",
    formulaPercent: undefined
  },
  rules: {
    strategyName: [{ required: true, message: "策略名称不能为空", trigger: "blur" }],
    formulaPercent1: [
      { required: true, message: '请输入剩余应还本金', trigger: "blur" },
      { pattern: /^\d+(\.\d{1,2})?$/, message: '请输入数字，可保留两位小数', trigger: "blur" }
    ],
    formulaPercent2: [
      { required: true, message: '请输入贷款利率', trigger: "blur" },
      { pattern: /^\d+(\.\d{1,2})?$/, message: '请输入数字，可保留两位小数', trigger: "blur" }
    ],
    formulaPercent: [
      { required: true, message: '请输入天数', trigger: "blur" },
      { pattern: /^[1-4](\d{1,2})?$|^[5-9](\d)?$|500/, message: '请输入正整数，最大只能输入500', trigger: "blur" }
    ],
  },
});
const { form, rules } = toRefs(data);

function getList(query) {
  loading.value = true;
  getentrustList(query)
    .then((res) => {
      total.value = res.total;
      entrustList.value = res.rows;
      loading.value = false;
    })
    .then(() => {
      loading.value = false;
    });
}

//打开编辑策略弹框
function editList(row) {
  form.value = JSON.parse(JSON.stringify(row));
  form.value.interestType = String(row.interestType)
  open.value = true;
  title.value = "编辑策略";
}

//删除
function removeList(row) {
  proxy.$modal
    .confirm('是否确认删除策略名称为"' + row.strategyName + '"的数据项？')
    .then(function () {
      loading.value = true;
      return deleteEntrust(row.id);
    })
    .then(() => {
      $getList();
      proxy.$modal.msgSuccess("删除成功");
    })
    .catch(() => { loading.value = false; })
}

//列表序号递增
function tableIndex(index) {
  return (props.queryParams.pageNum - 1) * props.queryParams.pageSize + index + 1;
}

//打开新建/编辑策略弹框
function opendialog(tit) {
  title.value = tit;
  open.value = true;
  form.value = {
    state: "0",
    interestType: "0",
    formulaPercent: undefined
  }
}

//状态
function handleState(row) {
  editEntrust(row)
    .then((res) => {
    })
    .catch(() => {
      $getList();
    });
}

//重置表单
function reset() {
  proxy.resetForm("entrustRef");
  form.value = {
    state: "0",
    interestType: "0",
    formulaPercent: 360
  };
}

//取消添加/编辑
function cancel() {
  open.value = false;
  reset();
}

//提交表单
function submitForm() {
  proxy.$refs["entrustRef"].validate((valid) => {
    if (valid) {
      subloading.value = true;
      if (form.value.hasOwnProperty("id")) {
        editEntrust(form.value).then((res) => {
          subloading.value = false;
          proxy.$modal.msgSuccess("修改成功！");
          cancel();
          $getList();
        });
      } else {
        addEntrust(form.value)
          .then((res) => {
            subloading.value = false;
            proxy.$modal.msgSuccess("添加成功！");
            cancel();
            $getList();
          })
          .catch(() => {
            subloading.value = false;
          });
      }
    }
  });
}

defineExpose({
  getList,
  opendialog,
});
</script>

<style scoped></style>
