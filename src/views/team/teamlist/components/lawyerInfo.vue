<template>
    <div class="list">
        <div class="item" v-for="v in list" :key="v">
            <div class="item-label">{{ v.label }}</div>
            <div class="item-value">
                <el-input v-model="form[v.prop]" :placeholder="`请输入${v.label}`" />
            </div>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    form: { type: Object, default: {} },
})
const list = ref([
    { label: '律师函联系号码', prop: '' },
    { label: '企业联系人座机', prop: '' },
    { label: '企业联系人手机号', prop: '' },
    { label: '企业联系人邮箱', prop: '' },
    { label: '代理律师', prop: '' },
])
</script>

<style></style>