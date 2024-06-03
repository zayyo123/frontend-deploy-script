<template>
    <div>
        <div class="title">
            <span>开启后，设置资料链接访问时效（建议设置3h有效期）。</span>
            <el-switch class="myswitch ml20" v-model="form.state" active-color="#2ECC71" :loading="loading"
                :active-value="0" :inactive-value="1" active-text="开" inactive-text="关" @change="handleChangeSwitch" />
        </div>
        <div class="date-range" v-if="form.state == 0">
            <el-form :model="form">
                <el-form-item prop="duration">
                    <el-radio-group :disabled="form.state == 1" v-model="form.duration" @change="handleSubmit"
                        size="large">
                        <el-radio v-for="item in validityOption" :key="item.code" :label="item.code" :value="item.code">
                            {{ item.info }}
                        </el-radio>
                    </el-radio-group>
                </el-form-item>
                <el-form-item prop="customValue" v-if="form.duration == 'custom'">
                    <el-input :disabled="form.state == 1" v-model="form.customValue" @input="handleInputTime"
                        @blur="handleSubmitBlur" placeholder="请输入有效期" style="width:240px;" />&nbsp;&nbsp;h有效期
                </el-form-item>
            </el-form>
        </div>
    </div>
</template>
<script setup>
import { checkPermi } from "@/utils/permission";
import { getDataRetrieval, updaetDataRetrieval } from "@/api/system/legal/label";
const { proxy } = getCurrentInstance()
const state = ref(0)
const data = reactive({
    form: { duration: '3', customValue: undefined, state: 0 },
})
const loading = ref(false)
const { form } = toRefs(data)
const validityOption = ref([
    { code: 3, info: '3h有效期' },
    { code: 6, info: '6h有效期' },
    { code: 12, info: '12h有效期' },
    { code: 24, info: '24h有效期' },
    { code: 'custom', info: '自定义有效期' },
])
// 获取数据
getData()
function getData() {
    getDataRetrieval().then(res => {
        const { duration } = res.data
        form.value = res.data
        if (duration) {
            if ([3, 6, 12, 24,].includes(duration)) {
                form.value.duration = duration
            } else {
                form.value.customValue = duration
                form.value.duration = 'custom'
            }
        } else {
            form.value.duration = 'custom'
        }
    })
}
// 是否开启
function handleChangeSwitch() {
    const reqForm = JSON.parse(JSON.stringify(form.value))
    reqForm.duration = 3
    delete reqForm.customValue
    updaetDataRetrieval(reqForm).then(res => {
        if (res.code == 200) {
            getData()
            proxy.$modal.msgSuccess('操作成功')
        }
    }).finally(() => loading.value = false)
}

// 输入有效期
function handleInputTime(val) {
    if (val == '' || val == undefined) {
        return false
    }
    if (/[^\d]/.test(val)) {
        form.value.customValue = form.value.customValue.replace(/[^\d]/g, '')
    }
    const index = form.value.customValue.indexOf('0')
    if (index == 0) {
        form.value.customValue = form.value.customValue.slice(1, form.value.customValue.length)
    }

}

// 失焦发送有效期
function handleSubmitBlur() {
    if (form.value.duration == 'custom' && !form.value.customValue) {
        proxy.$modal.msgWarning('请输入有效期！')
        return false
    }
    if (form.value.duration == 'custom' && form.value.customValue == 0) {
        proxy.$modal.msgWarning('请输入正整数！')
        return false
    }
    handleSubmit()
}

// 选择有效期
function handleSubmit() {
    const reqForm = JSON.parse(JSON.stringify(form.value))
    if (reqForm.duration == 'custom' && !reqForm.customValue) {
        return false
    }
    if (reqForm.duration == 'custom' && reqForm.customValue) {
        reqForm.duration = reqForm.customValue
    }
    delete reqForm.customValue
    loading.value = true
    updaetDataRetrieval(reqForm).then(res => {
        if (res.code == 200) {
            proxy.$modal.msgSuccess('操作成功')
        }
    }).finally(() => loading.value = false)
}


</script>

<style scoped>
.title {
    display: flex;
    justify-content: flex-start;
    align-items: center;
}
</style>
