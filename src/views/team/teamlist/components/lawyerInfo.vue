<template>
    <div class="list">
        <div class="item" v-for="v in list" :key="v" :style="`width: ${v.width};`">
            <div class="item-label">{{ v.label }}</div>
            <div class="item-value">
                <el-input v-model="form[v.prop]" :disabled="disabled" v-if="v.type == 'input'" style="width: 100%;"
                    :placeholder="`请输入${v.label}`" />
                <el-select v-if="v.type == 'select'" :disabled="disabled" style="width: 100%;"
                    :placeholder="`请选择${v.label}`">
                    <el-option />
                </el-select>
            </div>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    disabled: { type: Boolean, default: false },
    form: { type: Object, default: {} }
})
const form = ref(props.form)
const list = ref([
    { label: '律师函联系号码', prop: 'lawyerContactPhone', type: 'input' },
    { label: '企业联系人座机', prop: 'enterpriseLandline', type: 'input' },
    { label: '企业联系人手机号', prop: 'enterpriseMobile', type: 'input' },
    { label: '企业联系人邮箱', prop: 'enterpriseEmail', type: 'input' },
])
defineExpose({ lawyerInfo: form.value })
</script>

<style lang="scss" scoped>
.list {
    display: flex;
    flex-wrap: wrap;

    .item {
        width: 50%;
        display: flex;
        padding-right: 20px;
        margin-bottom: 10px;

        .item-label {
            width: 140px;
            text-align: right;
            margin-right: 5px;
        }

        .item-value {
            flex: 1;

            .el-input {
                max-width: 240px;
            }
        }
    }
}
</style>