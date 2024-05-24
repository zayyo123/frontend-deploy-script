<template>
  <el-form ref="pwdRef" :model="user" :rules="rules" label-width="80px">
    <el-form-item label="旧密码" prop="oldPassword">
      <el-input
        v-model="user.oldPassword"
        placeholder="请输入密码，长度8-20位，同时包含数字、大小写字母及符号（除空格）"
        type="password"
        show-password
        oncut="return false"
        onpaste="return false"
        oncopy="return false"
        onkeyup="value=value.replace(/[^\x00-\xff]/g, '')"
        oninput="value=value.replace(/[^\x00-\xff]/g, '')"
      />
    </el-form-item>
    <el-form-item label="新密码" prop="newPassword">
      <el-input
        v-model="user.newPassword"
        placeholder="请输入密码，长度8-20位，同时包含数字、大小写字母及符号（除空格）"
        type="password"
        show-password
        oncut="return false"
        onpaste="return false"
        oncopy="return false"
        onkeyup="value=value.replace(/[^\x00-\xff]/g, '')"
        oninput="value=value.replace(/[^\x00-\xff]/g, '')"
      />
    </el-form-item>
    <el-form-item label="确认密码" prop="confirmPassword">
      <el-input
        v-model="user.confirmPassword"
        placeholder="请输入密码，长度8-20位，同时包含数字、大小写字母及符号（除空格）"
        type="password"
        show-password
        oncut="return false"
        onpaste="return false"
        oncopy="return false"
        onkeyup="value=value.replace(/[^\x00-\xff]/g, '')"
        oninput="value=value.replace(/[^\x00-\xff]/g, '')"
      />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="submit">保存</el-button>
      <el-button type="danger" @click="close">关闭</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { updateUserPwd } from "@/api/system/user";

const { proxy } = getCurrentInstance();

const user = reactive({
  oldPassword: undefined,
  newPassword: undefined,
  confirmPassword: undefined,
});

const equalToPassword = (rule, value, callback) => {
  if (user.newPassword !== value) {
    callback(new Error("两次输入的密码不一致"));
  } else {
    callback();
  }
};
const rules = ref({
  oldPassword: [
    {
      required: true,
      message: "旧密码不能为空",
      trigger: "blur",
    },
  ],
  newPassword: [
    {
      required: true,
      pattern: /^\S*$/,
      message: "长度8-20位，同时包含数字、大小写字母及符号（除空格）",
      trigger: "blur",
    },
    {
      required: true,
      pattern: /^(?![A-z0-9]+$)(?=.[^%&',;=?$\x22])(?=.*[A-z])(?=.*[0-9]).{8,20}$/,
      message: "长度8-20位，同时包含数字、大小写字母及符号（除空格）",
      trigger: "blur",
    },
  ],
  confirmPassword: [
    {
      required: true,
      pattern: /^\S*$/,
      message: "长度8-20位，同时包含数字、大小写字母及符号（除空格）",
      trigger: "blur",
    },
    {
      required: true,
      pattern: /^(?![A-z0-9]+$)(?=.[^%&',;=?$\x22])(?=.*[A-z])(?=.*[0-9]).{8,20}$/,
      message: "长度8-20位，同时包含数字、大小写字母及符号（除空格）",
      trigger: "blur",
    },
  ],
});

/** 提交按钮 */
function submit() {
  proxy.$refs.pwdRef.validate((valid) => {
    if (valid) {
      if (user.newPassword !== user.confirmPassword) {
        return proxy.$modal.msgWarning("两次密码输入不一致！");
      }
      updateUserPwd(user.oldPassword, user.newPassword).then((response) => {
        proxy.$modal.msgSuccess("修改成功");
        toBack();
        location.reload();
      });
    }
  });
}

/** 关闭按钮 */
function close() {
  proxy.$tab.closePage();
}

//返回
const toBack = () => {
  const obj = { path: "/index" };
  proxy.$tab.closeOpenPage(obj);
};
</script>
