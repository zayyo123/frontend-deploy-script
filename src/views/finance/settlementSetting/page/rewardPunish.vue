<template>
  <div>
    <div class="mb20 ml20">
      <el-button type="primary" :loading="subloading" v-hasPermi="['finance:settlementSetting:rewardPunish:add']" @click="handleSetting" > 奖罚设置 </el-button>
    </div>
    <el-table v-loading="loading" :data="awardList">
      <el-table-column label="奖罚名称" prop="rewardName" key="rewardName" align="center" />
      <el-table-column label="属性" prop="positiveNegative" key="positiveNegative" align="center" >
        <template #default="{ row }">
          <div> {{ row.positiveNegative == 2 ? "-" : "+" }} {{ row.rewardName == "超额奖励" ? row.floatingRate + "%" : row.floatingRate }} </div>
        </template>
      </el-table-column>
      <el-table-column label="状态" prop="state" key="state" align="center">
        <template #default="{ row }">
          <div>
            <el-switch v-model="row.state" :active-value="1" :inactive-value="2" :disabled=" !checkPermi(['finance:settlementSetting:rewardPunish:switch']) " @click="checkPermi(['finance:settlementSetting:rewardPunish:switch'])?handleStateChange(row):null" />
          </div>
        </template>
      </el-table-column>
      <el-table-column label="备注" prop="remarks" key="remarks" align="center" >
        <template #default="scope">
          <el-tooltip placement="top">
            <template #content>
              <p style="max-width: 300px">{{ scope.row.remarks }}</p>
            </template>
            <div>
              <span>{{ scope.row.remarks?.length > 50 ? `${scope.row.remarks?.substring(0, 50)}...` : scope.row.remarks }}</span>
            </div>
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column label="操作">
        <template #default="scope">
          <el-button type="text" :loading="loading" v-hasPermi="['finance:settlementSetting:rewardPunish:edit']" @click="handleSetting(scope.row.rewardName, scope.row.id)" > 编辑 </el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    <!-- 设置/批量设置/编辑 -->
    <el-dialog :title="title" width="600px" v-model="open" @close="cancel">
      <el-form :model="settingForm" :rules="rules" ref="settingRef" label-position="right" label-width="120px" >
        <el-form-item label="奖罚名称" prop="rewardName">
          <el-input :disabled="isExcess" v-model="settingForm.rewardName" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="属性" prop="positiveNegative">
          <el-radio-group :disabled="isExcess" v-model="settingForm.positiveNegative" class="ml-4" >
            <el-radio :label="1" :value="1" size="large">正(+)</el-radio>
            <el-radio :label="2" :value="2" size="large">负(-)</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="!isExcess" label="金额" prop="money">
          <el-input type="number" maxlength="20" step="0.0001" v-model="settingForm.money" placeholder="请输入" />
        </el-form-item>
        <el-form-item v-else label="浮动费率" prop="floatingRate">
          <el-input type="number" v-model="settingForm.floatingRate" placeholder="请输入" step="0.01" style="width: 95%" />&nbsp;&nbsp;%
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input type="textarea" :disabled="isExcess" maxlength="200" show-word-limit v-model="settingForm.remarks" :placeholder=" isExcess ? '超额奖励=超额奖励完成部分*基础费率*浮动费率' : '请输入' " />
        </el-form-item>
        <el-form-item label="状态" prop="state">
          <el-radio-group v-model="settingForm.state" class="ml-4">
            <el-radio :label="1" :value="1" size="large">启用</el-radio>
            <el-radio :label="2" :value="2" size="large">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="分配机构" prop="allocationTeam">
          <el-select v-model="settingForm.allocationTeam" multiple filterable clearable placeholder="请选择" style="width: 100%" @change="handleAllocationTeam" >
            <el-option key="all" label="全选" value="all" />
            <el-option v-for="item in allocationTeamOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="subloading" @click="cancel">取 消</el-button>
          <el-button type="primary" :loading="subloading" @click="submitForm"> 确 定 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
  
  <script setup>
import {
  insertAwardSetting,
  updateAwardSetting,
  getAwardSetting,
  getAwardSettingById,
} from "@/api/finance/rateSetting";

import { organizationList } from "@/api/analyse/business.js";
import { checkPermi } from "@/utils/permission";

const { proxy } = getCurrentInstance();

const allocationTeamOptions = ref([]);

const settingForm = ref({
  rewardName: undefined,
  positiveNegative: undefined,
  floatingRate: undefined,
  state: undefined,
  money: undefined,
  allocationTeam: [],
  id: undefined,
});
const data = reactive({
  rules: {
    rewardName: [
      { required: true, message: proxy.pleaseInput('奖罚名称'), trigger: "blur" },
      { max: 15, message: "不允许超过15个字符", trigger: "change" },
    ],
    positiveNegative: [
      { required: true, message: proxy.pleaseSelect('属性'), trigger: "change" },
    ],
    money: [
      { required: true, message: proxy.pleaseInput('金额'), trigger: "blur" },
      {
        pattern: /(^\d{1,18}(\.\d{1}))$|(^\d{1,17}(\.\d{2}))$|(^\d{1,16}(\.\d{3}))$|(^\d{1,15}(\.\d{4}))$|^\d{1,20}$/,
        message: "金额要大于0同时长度不能超过20位，小数点后面只能输入四位小数小数",
        trigger: "blur",
      },
    ],
    floatingRate: [
      { required: true, message: proxy.pleaseInput('浮动费率'), trigger: "blur" },
      {
        pattern: /^[0-9]+(\.[0-9]{1,2})?$|^0+[0-9]+(\.[0-9]{1,2})?$/,
        message: "浮动费率只能输入正数且小数点后面只保留两位小数",
        trigger: "blur",
      },
    ],
    state: [{ required: true, message: proxy.pleaseSelect('状态'), trigger: "change" }],
    allocationTeam: [
      { required: true, message: proxy.pleaseSelect('机构'), trigger: "change" },
    ],
  },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
  },
});
const subloading = ref(false);
const title = ref("");
const total = ref(0);
const open = ref(false);
// 是否超额
const isExcess = ref(false);

const { rules, queryParams } = toRefs(data);

const loading = ref(false);
const awardList = ref([]);

//获取产品列表
function getList() {
  loading.value = true;
  getAwardSetting(queryParams.value)
    .then((res) => {
      loading.value = false;
      total.value = res.total;
      awardList.value = res.rows;
    })
    .catch(() => {
      loading.value = false;
    });
}
getList();

// 改变状态
function handleStateChange(row) {
  updateAwardSetting(row)
    .then((res) => {
      proxy.$modal.msgSuccess("设置成功！");
      getList();
    })
    .catch((err) => {
      proxy.$modal.msgError(err.msg);
    });
}

// 分配机构
function handleAllocationTeam(value) {
  const index = value.indexOf("all");
  if (index > -1) {
    if (value.length == 1) {
      settingForm.value.allocationTeam = value;
    }
    if (value.length > 1 && index > 0) {
      settingForm.value.allocationTeam = ["all"];
    } else {
      settingForm.value.allocationTeam = value.slice(1, value.length);
    }
    if (settingForm.value.allocationTeam.length == 0) {
      settingForm.value.allocationTeam = value;
    }
  } else {
    settingForm.value.allocationTeam = value;
  }
}

// 添加/修改奖罚设置提交按钮
function submitForm() {
  proxy.$refs["settingRef"].validate((valid) => {
    if (valid) {
      subloading.value = true;
      const request = settingForm.value.id
        ? updateAwardSetting
        : insertAwardSetting;
      const req = JSON.parse(JSON.stringify(settingForm.value));
      req.floatingRate = isExcess.value ? req.floatingRate : req.money;
      req.allocationTeam = Array.isArray(req.allocationTeam)
        ? req.allocationTeam?.join(",")
        : req.allocationTeam;
      req.rewardName = req.rewardName?.replace(/\s+/g,"");
      request(req)
        .then((res) => {
          proxy.$modal.msgSuccess("设置成功！");
          cancel();
          getList();
        })
        .catch((err) => {
          // console.log(err);
          // cancel();
          // getList();
          subloading.value = false;
        });
    }
  });
}

//重置表单
function reset() {
  proxy.resetForm("settingRef");
  settingForm.value = {
    rewardName: undefined,
    positiveNegative: undefined,
    floatingRate: undefined,
    state: undefined,
    floatingRate: undefined,
    allocationTeam: [],
    id: undefined,
  };
}

//取消按钮
function cancel() {
  open.value = false;
  subloading.value = false;
  reset();
}

//获取下拉树
function getTreeselect() {
  organizationList().then((res) => {
    res.data.forEach((item) => {
      item.creates.forEach((el) => {
        el = { ...el, label: el.cname, value: el.id };
        allocationTeamOptions.value.push(el);
      });
    });
  });
}

//弹窗
function handleSetting(rewardName, id) {
  if (rewardName == "超额奖励") {
    title.value = "超额奖励设置";
    isExcess.value = true;
  } else {
    title.value = id ? "编辑" : "奖罚设置";
    isExcess.value = false;
  }
  if (id) {
    getAwardSettingById({ id }).then((res) => {
      const allocationTeam = res.data.allocationTeam?.includes(",")
        ? res.data.allocationTeam.split(",").map(Number)
        : [res.data.allocationTeam == "all" ? "all" : +res.data.allocationTeam];
      settingForm.value = { ...res.data, allocationTeam };
      if (res.data.rewardName != "超级奖励") {
        settingForm.value.money = res.data.floatingRate;
      }
    });
  }
  open.value = true;
}

//下载导入模板
function downTplFile(row) {
  proxy.download(
    "caseManage/asset/product/downloadTemplate",
    { id: row.id },
    `tpl_${row.name}.xlsx`
  );
}

getTreeselect();
</script>
  
  <style lang="scss" scoped>
.home-style {
  font-size: 16px;
  color: #606266;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  cursor: pointer;
}
.custom-tree-node {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  :deep(.el-button + .el-button) {
    margin-left: 4px;
  }
}
.el-tree-node__label {
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.payment-period {
  input {
    width: 120px !important;
  }
}
.explain {
  display: flex;
  color: #aa1628;
  .explain-left {
    width: 160px;
    text-align: right;
  }
}
</style>
  