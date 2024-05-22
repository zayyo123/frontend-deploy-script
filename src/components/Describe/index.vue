<template>
    <div>
        <slot name="title">
            <div v-if="title" class="title">{{ title }}</div>
        </slot>
        <div class="info-list">

            <div class="info-item" v-for="(item, index) in list " :key="index" :style="`width:${item.width}`">
                <slot name="label" :fieldInfo="item">
                    <span class="info-item-label">{{ item.info }}：</span>
                </slot>
                <slot name="value" :fieldInfo="item">
                    <span class="info-item-value">{{ `${form[item.code] || ''}${item.unit || ''}` }}</span>
                </slot>
            </div>
        </div>
    </div>

</template>
<script setup>
const props = defineProps({
    title: { type: String, default: '' },
    form: { type: Object, default: {} },
    list: { type: Array, default: [] },
})

</script>
<style lang="scss" scoped>
.title{
    font-size: 16px;
    font-weight: bold;
}
.info-list {
    display: flex;
    flex-wrap: wrap;

    .info-item {
        width: 25%;
        line-height: 44px;
    }
}
</style>