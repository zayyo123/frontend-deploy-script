<template>
    <div>
        <div class="title">
            <span>开启后，设置资料链接访问时效（建议设置3h有效期）。</span>
            <el-switch class="myswitch ml20" v-model="state" active-color="#2ECC71" :active-value="0"
                :inactive-value="1" active-text="开" inactive-text="关" @change="handleChangeSwitch" />
        </div>
        <div class="date-range">
            <el-form :model="form" :rules="rules">
                <el-form-item prop="validity">
                    <el-radio-group v-model="form.validity" @change="handleSubmit" size="large">
                        <el-radio v-for="item in validityOption" :key="item.code" :label="item.code" :value="item.code">
                            {{ item.info }}
                        </el-radio>
                    </el-radio-group>
                </el-form-item>
                <el-form-item prop="validityValue" v-if="form.validity == 4">
                    <el-input v-model="form.validityValue" @blur="handleSubmit" placeholder="请输入有效期"
                        style="width:240px;" />&nbsp;&nbsp;h有效期
                </el-form-item>
            </el-form>
        </div>
    </div>
</template>
<script setup>
import { checkPermi } from "@/utils/permission";
const state = ref(0)
const data = reactive({
    form: { validity: 0, validityValue: undefined },
    rules: {},
})
const { form, rules } = toRefs(data)
const validityOption = ref([
    { code: 0, info: '3h有效期' },
    { code: 1, info: '6h有效期' },
    { code: 2, info: '12h有效期' },
    { code: 3, info: '24h有效期' },
    { code: 4, info: '自定义有效期' },
])

// 是否开启
function handleChangeSwitch() {

}

// 选择有效期
function handleSubmit() {
    const reqForm = JSON.parse(JSON.stringify(form.value))
    if (reqForm.validity != 4) {
        delete reqForm.validityValue
    }
}
</script>

<style scoped>
.title {
    display: flex;
    justify-content: flex-start;
    align-items: center;
}
</style>
