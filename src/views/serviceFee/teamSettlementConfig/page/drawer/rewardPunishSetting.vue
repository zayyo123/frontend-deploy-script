<template>
  <el-drawer
    v-model="open"
    :size="600"
    :before-close="cancel"
    :close-on-click-modal="false"
  >
    <template #header>
      <span>{{ title }}</span>
    </template>
    <div class="drawer-content">
      <el-form
        :model="form"
        :key="open"
        :rules="rules"
        ref="settingRef"
        label-position="right"
        label-width="120px"
      >
        <el-form-item label="奖罚名称" prop="rewardName">
          <el-input
            :disabled="isExcess"
            v-model="form.rewardName"
            placeholder="请输入"
          />
        </el-form-item>
        <el-form-item label="属性" prop="positiveNegative">
          <el-radio-group
            :disabled="isExcess"
            v-model="form.positiveNegative"
            class="ml-4"
          >
            <el-radio :label="1" :value="1" size="large">正(+)</el-radio>
            <el-radio :label="2" :value="2" size="large">负(-)</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="!isExcess" label="金额" prop="money">
          <el-input
            type="number"
            maxlength="20"
            step="0.0001"
            v-model="form.money"
            placeholder="请输入"
          />
        </el-form-item>
        <el-form-item v-else label="浮动费率" prop="floatingRate">
          <el-input
            type="number"
            v-model="form.floatingRate"
            placeholder="请输入"
            step="0.01"
            style="width: 95%"
          />&nbsp;&nbsp;%
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input
            type="textarea"
            :disabled="isExcess"
            maxlength="200"
            show-word-limit
            v-model="form.remarks"
            :placeholder="
              isExcess
                ? '超额奖励=超额奖励完成部分*基础费率*浮动费率'
                : '请输入'
            "
          />
        </el-form-item>
        <el-form-item label="状态" prop="state">
          <el-radio-group v-model="form.state" class="ml-4">
            <el-radio :label="1" :value="1" size="large">启用</el-radio>
            <el-radio :label="2" :value="2" size="large">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="分配机构" prop="allocationTeam">
          <el-select
            v-model="form.allocationTeam"
            multiple
            filterable
            clearable
            placeholder="请选择"
            style="width: 100%"
            @change="handleAllocationTeam"
          >
            <el-option key="all" label="全选" value="all" />
            <el-option
              v-for="item in allocationTeamOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <div class="drawer-footer">
        <el-button :loading="loading" @click="cancel">取 消</el-button>
        <el-button type="primary" :loading="loading" @click="submitForm">
          确 定
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import {
  insertAwardSetting,
  updateAwardSetting,
  getAwardSettingById,
} from "@/api/finance/rateSetting";
import { organizationList } from "@/api/analyse/business.js";
const props = defineProps({ getList: { type: Function } });
const { proxy } = getCurrentInstance();
const isExcess = ref(false);
const loading = ref(false);
const open = ref(false);
const title = ref("奖罚设置");
const allocationTeamOptions = ref([]);
const data = reactive({
  form: {},
  rules: {
    rewardName: [
      { required: true, message: "请输入奖罚名称", trigger: "blur" },
      { max: 15, message: "不允许超过15个字符", trigger: "change" },
    ],
    positiveNegative: [
      { required: true, message: "请选择属性", trigger: "change" },
    ],
    money: [
      { required: true, message: "请输入金额", trigger: "blur" },
      {
        pattern:
          /(^\d{1,18}(\.\d{1}))$|(^\d{1,17}(\.\d{2}))$|(^\d{1,16}(\.\d{3}))$|(^\d{1,15}(\.\d{4}))$|^\d{1,20}$/,
        message:
          "金额要大于0同时长度不能超过20位，小数点后面只能输入四位小数小数",
        trigger: "blur",
      },
    ],
    floatingRate: [
      { required: true, message: "请输入浮动费率", trigger: "blur" },
      {
        pattern: /^[0-9]+(\.[0-9]{1,2})?$|^0+[0-9]+(\.[0-9]{1,2})?$/,
        message: "浮动费率只能输入正数且小数点后面只保留两位小数",
        trigger: "blur",
      },
    ],
    state: [{ required: true, message: "请选择状态", trigger: "change" }],
    allocationTeam: [
      { required: true, message: "请选择机构", trigger: "change" },
    ],
  },
});
const { rules, form } = toRefs(data);
// 添加/修改奖罚设置提交按钮
function submitForm() {
  proxy.$refs["settingRef"].validate((valid) => {
    if (valid) {
      loading.value = true;
      const request = form.value.id ? updateAwardSetting : insertAwardSetting;
      const req = JSON.parse(JSON.stringify(form.value));
      req.floatingRate = isExcess.value ? req.floatingRate : req.money;
      req.allocationTeam = Array.isArray(req.allocationTeam)
        ? req.allocationTeam?.join(",")
        : req.allocationTeam;
      req.rewardName = req.rewardName?.replace(/\s+/g, "");
      request(req)
        .then((res) => {
          proxy.$modal.msgSuccess("设置成功！");
          cancel();
          props.getList();
        })
        .finally(() => (loading.value = false));
    }
  });
}

function openDialog(data) {
  isExcess.value = data.isExcess;
  title.value = data.title;
  open.value = true;
  getTreeselect();
  if (data.id) {
    getAwardSettingByIdFun(data.id);
  }
}
function getAwardSettingByIdFun(id) {
  getAwardSettingById({ id }).then((res) => {
    const allocationTeam = res.data.allocationTeam?.includes(",")
      ? res.data.allocationTeam.split(",").map(Number)
      : [res.data.allocationTeam == "all" ? "all" : +res.data.allocationTeam];
    form.value = { ...res.data, allocationTeam };
    if (res.data.rewardName != "超级奖励") {
      form.value.money = res.data.floatingRate;
    }
  });
}

//重置表单
function reset() {
  proxy.resetForm("settingRef");
  form.value = {};
}

//取消按钮
function cancel() {
  open.value = false;
  loading.value = false;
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

// 分配机构
function handleAllocationTeam(value) {
  const index = value.indexOf("all");
  if (index > -1) {
    if (value.length == 1) {
      form.value.allocationTeam = value;
    }
    if (value.length > 1 && index > 0) {
      form.value.allocationTeam = ["all"];
    } else {
      form.value.allocationTeam = value.slice(1, value.length);
    }
    if (form.value.allocationTeam.length == 0) {
      form.value.allocationTeam = value;
    }
  } else {
    form.value.allocationTeam = value;
  }
}
defineExpose({ openDialog });
</script>

<style lang="scss" scoped>
.drawer-content {
  padding: 0 20px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 10px 20px;
  border-top: 1px solid #e4e7ed;
}
</style>
