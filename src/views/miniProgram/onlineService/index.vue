<template>
    <div class="app-container">
        <div class="main-box">
            <el-form :model="form" inline :rules="rules" label-width="100px">
                <el-form-item label="客服热线" prop="online">
                    <el-input style="width: 320px;" onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
                        oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')" maxlength="20" v-model="form.online"
                        placeholder="请输入客服热线" />&nbsp;&nbsp;
                    <el-button :loading="loading" :disabled="loading" type="text" @click="submit">保存</el-button>
                </el-form-item>
            </el-form>
        </div>
    </div>
</template>
<script setup name="onlineService">
import { getOnlineInfo, updateOnline } from '@/api/miniProgram/userInfo';
const { proxy } = getCurrentInstance()
const loading = ref(false)
const data = reactive({
    form: {
        online: undefined,
    },
    rules: {
        online: [{ min: 11, max: 20, message: '请输入正确格式的电话号码', trigger: 'blur' }]
    }
})
const { form } = toRefs(data)

// 提交
function submit() {
    loading.value = true
    updateOnline(form.value).then(res => {
        if (res.code == 200) {
            proxy.$modal.msgSuccess('保存成功')
        }
    }).finally(() => loading.value = false)

}

// 获取客服信息
getInfo()
function getInfo() {
    getOnlineInfo().then(res => {
        form.value.online = res.data.hotline
    })
}
</script>
<style lang="scss" scoped>
.main-box {
    margin: 10vh 10vw;
}
</style>