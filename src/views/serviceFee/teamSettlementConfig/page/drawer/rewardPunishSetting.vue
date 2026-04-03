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
          <el-cascader
            v-model="form.allocationTeam"
            :options="allocationTeamOptions"
            :props="cascaderProps"
            clearable
            filterable
            collapse-tags
            collapse-tags-tooltip
            placeholder="请选择"
            style="width: 100%"
          />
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
const isUpdating = ref(false); // 防止循环更新
const cascaderProps = {
  multiple: true,
  emitPath: false, // 只返回最后一级的值
  checkStrictly: false, // 不允许选择父级，只能选择子级
  value: "id",
  label: "cname",
  children: "creates",
};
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

      // 处理分配机构：如果选择了所有机构或包含全选，则提交 'all'
      if (Array.isArray(req.allocationTeam)) {
        // 如果包含全选项，直接提交 'all'
        if (req.allocationTeam.includes("all")) {
          req.allocationTeam = 'all';
        } else {
          req.allocationTeam = req.allocationTeam?.join(",");
        }
      }

      req.rewardName = req.rewardName?.replace(/\s+/g, "");
      console.log('提交数据：', req);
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
  getTreeselect().then(() => {
    if (data.id) {
      getAwardSettingByIdFun(data.id);
    }
  });
}
function getAwardSettingByIdFun(id) {
  getAwardSettingById({ id }).then((res) => {
    let allocationTeam = [];
    if (res.data.allocationTeam) {
      // 判断是否为全选
      if (res.data.allocationTeam === 'all') {
        // 只选中全选选项，不选中所有机构
        allocationTeam = ["all"];
      } else {
        allocationTeam = res.data.allocationTeam.includes(",")
          ? res.data.allocationTeam.split(",").map(Number)
          : [+res.data.allocationTeam];
      }
    }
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
  allocationTeamOptions.value = [];
  return organizationList().then((res) => {
    console.log(res.data, "机构列表");
    // 构建选项数据
    const groupOptions = res.data.map((group) => {
      const childOptions = group.creates?.map((el) => ({
        ...el,
        cname: el.cname,
        id: el.id,
      })) || [];

      return {
        id: group.cname,
        cname: group.cname,
        creates: childOptions,
      };
    });

    // 在第一级添加全选选项
    allocationTeamOptions.value = [
      {
        id: "all",
        cname: "全选",
        isAll: true, // 标记为全选项
      },
      ...groupOptions,
    ];
    console.log("级联选择器数据：", allocationTeamOptions.value);
  });
}

// 监听分配机构的变化
watch(() => form.value.allocationTeam, (newVal, oldVal) => {
  if (isUpdating.value) return;

  const hasAll = newVal?.includes("all");
  const previousHasAll = oldVal?.includes("all");

  if (hasAll && !previousHasAll) {
    // 新选中全选：只保留全选
    isUpdating.value = true;
    form.value.allocationTeam = ["all"];
    nextTick(() => {
      isUpdating.value = false;
    });
  } else if (hasAll && previousHasAll) {
    // 之前有全选，现在也有全选（说明在全选状态下点击了其他选项）：只保留其他选项，取消全选
    isUpdating.value = true;
    form.value.allocationTeam = newVal.filter(v => v !== "all");
    nextTick(() => {
      isUpdating.value = false;
    });
  }
}, { deep: true });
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
