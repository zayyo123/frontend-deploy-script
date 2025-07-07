<template>
    <div class="title">
        <div class="title-name">{{ title }}</div>
        <slot />
    </div>
</template>

<script setup>
const props = defineProps({
    title: { type: String, default: '' },
})
</script>

<style lang="scss" scoped>
.title {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .title-name {
        padding-left: 10px;
        position: relative;
        font-weight: bold;

        &::before {
            position: absolute;
            content: '';
            width: 3px;
            height: 80%;
            top: 50%;
            left: 0;
            transform: translateY(-50%);
            background-color: #3f70ec;
        }
    }
}
</style>