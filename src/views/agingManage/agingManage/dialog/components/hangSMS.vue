<template>
    <div>
        <el-form-item prop="isSend" label="是否添加挂机短信">
            <el-radio-group v-model="form.isSend">
                <el-radio :label="0">是</el-radio>
                <el-radio :label="1">否</el-radio>
            </el-radio-group>
        </el-form-item>
        <el-form-item prop="smsTemplateName" v-if="form.isSend == 0" label="短信模板">
            <el-input v-model="form.smsTemplateName" :rows="5" disabled type="textarea" placeholder="请输入短信模板" />
        </el-form-item>
    </div>
</template>
<script setup>
const props = defineProps({
    form: { type: Object, default: {} },
    rules: { type: Object, default: {} },
})
</script>