<template>
  <div>
    <div class="title mb20">
      <span>开启后，在全局页面显示水印。</span>
      <el-switch
        class="myswitch ml20"
        v-model="watermarkSwitch"
        active-color="#2ECC71"
        :active-value="0"
        :inactive-value="1"
        active-text="开"
        inactive-text="关"
        @change="waterMarkcChange"
        v-if="checkPermi(['system:watermark:allStatus'])"
      ></el-switch>
    </div>
    <div>
      <div class="mb20" style="color: #888888">水印样式</div>
      <div style="width: 600px">
        <el-form :inline="true" :model="form" :rules="rules" ref="formRef">
          <el-form-item prop="watermarkClass1">
            <el-select
              v-model="form.watermarkClass1"
              :disabled="watermarkSwitch === 1"
              placeholder="请选择"
            >
              <el-option
                v-for="item in dropOptinos"
                :key="item"
                :label="item"
                :value="item"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item prop="watermarkClass2">
            <el-select
              v-model="form.watermarkClass2"
              :disabled="watermarkSwitch === 1"
              placeholder="请选择"
            >
              <el-option
                v-for="item in dropOptinos2"
                :key="item"
                :label="item"
                :value="item"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item prop="watermarkClass3">
            <el-select
              v-model="form.watermarkClass3"
              :disabled="watermarkSwitch === 1"
              placeholder="请选择"
            >
              <el-option
                v-for="item in dropOptinos3"
                :key="item"
                :label="item"
                :value="item"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-form>
        <div class="mb20" style="color: #888888; font-size: 14px">
          默认样式：{{ examples }}
        </div>
        <div>
          <el-button
            type="primary"
            :loading="loading"
            :disabled="watermarkSwitch === 1"
            @click="save"
            v-hasPermi="['system:watermark:save']"
            >保存</el-button
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getWatermark, updateWatermark } from "@/api/system/legal/watermark";
import { checkPermi } from "@/utils/permission";
const { proxy } = getCurrentInstance();

const loading = ref(false);
const watermarkSwitch = ref(1);
const dropOptinos = ref([]);
const exList = {
  账号名称: "CY095@cy",
  当前日期: "2021/5/11",
  账号姓名: "曾黎",
};
const examples = computed(() => {
  var str = "";
  for (const key in form.value) {
    const val = form.value[key];
    if (str == "") {
      str += exList[val] || "";
    } else {
      str += exList[val] ? "-" + exList[val] : "";
    }
  }
  return str;
});

const validatorFuc = (rule, value, callback) => {
  if (!value || value == "") {
    value = 0;
    callback();
  } else {
    let obj = JSON.parse(JSON.stringify(form.value));
    let iserr = false;
    for (const key in obj) {
      if (key != rule.field && obj[key] != "无" && obj[key] === value) {
        iserr = true;
        break;
      } else {
        iserr = false;
      }
    }
    if (iserr) {
      callback(new Error("请勿重复选择！"));
    } else {
      callback();
    }
  }
};
const form = ref({
  watermarkClass1: undefined,
  watermarkClass2: undefined,
  watermarkClass3: undefined,
});
const rules = ref({
  watermarkClass1: [{ validator: validatorFuc, trigger: "change" }],
  watermarkClass2: [{ validator: validatorFuc, trigger: "change" }],
  watermarkClass3: [{ validator: validatorFuc, trigger: "change" }],
});

const dropOptinos2 = computed(() => {
  var res = dropOptinos.value.filter((item) => {
    return item != form.value.watermarkClass1 || item == "无";
  });
  return res;
});

const dropOptinos3 = computed(() => {
  var res = dropOptinos.value.filter((item) => {
    return (
      (item != form.value.watermarkClass1 && item != form.value.watermarkClass2) ||
      item == "无"
    );
  });
  return res;
});

//获取水印数据
function getWatermarkInfo() {
  getWatermark().then((res) => {
    watermarkSwitch.value = res.data.watermarkSwitch;
    dropOptinos.value = res.data.watermarkClassOptions;
    Object.keys(form.value).forEach((key) => {
      form.value[key] = res.data[key] || "无";
    });
  });
}
getWatermarkInfo();

//水印设置开关
function waterMarkcChange() {
  updateWatermark({ watermarkSwitch: watermarkSwitch.value })
    .then(() => {})
    .catch(() => {
      getWatermarkInfo();
    });
}

//保存
function save() {
  loading.value = true;
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      let req = JSON.parse(JSON.stringify(form.value));
      req.watermarkSwitch = watermarkSwitch.value;
      updateWatermark(req)
        .then(() => {
          proxy.$modal.msgSuccess("保存成功！");
        })
        .finally(() => {
          loading.value = false;
        });
    } else {
      loading.value = false;
    }
  });
}
</script>

<style scoped>
.title {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}
</style>
