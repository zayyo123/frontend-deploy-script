<template>
    <div>
        <el-form-item prop="hangSMS" label="是否添加挂机短信">
            <el-radio-group v-model="form.hangSMS">
                <el-radio :label="0">是</el-radio>
                <el-radio :label="1">否</el-radio>
            </el-radio-group>
        </el-form-item>
        <el-form-item prop="smsTemplate" label="短信模板">
            <el-input v-model="form.smsTemplate" :rows="5" type="textarea" placeholder="请输入短信模板" />
        </el-form-item>
    </div>
</template>
<script setup>
const props = defineProps({
    form: { type: Object, default: {} },
    rules: { type: Object, default: {} },
})
</script>