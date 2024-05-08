<template>
    <div>
        <div class="title">
            <span>开启后，设置资料链接访问时效（建议设置3h有效期）。</span>
            <el-switch class="myswitch ml20" v-model="form.state" active-color="#2ECC71" :loading="loading"
                :active-value="0" :inactive-value="1" active-text="开" inactive-text="关" @change="handleChangeSwitch" />
        </div>
        <div class="date-range">
            <el-form :model="form">
                <el-form-item prop="legalVal">
                    <el-radio-group :disabled="form.state == 1" v-model="form.legalVal" @change="handleSubmit"
                        size="large">
                        <el-radio v-for="item in validityOption" :key="item.code" :label="item.code" :value="item.code">
                            {{ item.info }}
                        </el-radio>
                    </el-radio-group>
                </el-form-item>
                <el-form-item prop="customValue" v-if="form.legalVal == 'custom'">
                    <el-input :disabled="form.state == 1" v-model="form.customValue" @blur="handleSubmit" placeholder="请输入有效期"
                        style="width:240px;" />&nbsp;&nbsp;h有效期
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
    form: { legalVal: '3', customValue: undefined, state: 0 },
})
const loading = ref(false)
const { form } = toRefs(data)
const validityOption = ref([
    { code: '3', info: '3h有效期' },
    { code: '6', info: '6h有效期' },
    { code: '12', info: '12h有效期' },
    { code: '24', info: '24h有效期' },
    { code: 'custom', info: '自定义有效期' },
])
// 获取数据
getData()
function getData() {
    getDataRetrieval().then(res => {
        const { legalVal } = res.data
        form.value = res.data
        if (legalVal) {
            form.value.legalVal = ['3', '4', '12', '24'].includes(legalVal) ? legalVal : 'custom'
        }
    })
}
// 是否开启
function handleChangeSwitch() {
    const reqForm = JSON.parse(JSON.stringify(form.value))
    if (reqForm.legalVal == 'custom') {
        reqForm.legalVal = reqForm.customValue
    }
    delete reqForm.customValue
    updaetDataRetrieval(reqForm).then(res => {
        if (res.code == 200) {
            proxy.$modal.msgSuccess('操作成功')
        }
    }).finally(() => loading.value = false)
}

// 选择有效期
function handleSubmit() {
    const reqForm = JSON.parse(JSON.stringify(form.value))
    if (reqForm.legalVal == 'custom' && !reqForm.customValue) {
        return false
    }
    if (reqForm.customValue) {
        reqForm.legalVal = reqForm.customValue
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
