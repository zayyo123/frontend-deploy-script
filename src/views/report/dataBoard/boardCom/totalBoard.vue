<template>
    <div class="mb20">
        <HeaderTitle title="综合看板" />
        <div class="info-list">
            <div class="info-item" v-for="v in infoList" :key="v">
                <div class="info-item-img">2332</div>
                <div class="info-item-content">
                    <div class="info-item-label">{{ v.label }}</div>
                    <div class="info-item-value">{{ form[v.prop] || '--' }}</div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import HeaderTitle from '../components/headerTitle.vue';
const props = defineProps({
    form: { type: Object, default: {} }
})
const infoList = ref([
    { label: '总投放规模', prop: '' },
    { label: '总管理规模', prop: '' },
    { label: '总回款', prop: '' },
    { label: '本进度回款', prop: '' },
    { label: '分期待还金额', prop: '' },
])
</script>

<style lang="scss" scoped>
.info-list {
    display: flex;
    gap: 20px;
    margin-top: 20px;

    &>div {
        display: flex;
        flex: 1;
        padding: 15px 20px;
        border-radius: 8px;
        align-items: center;
        justify-content: space-between;
        background-image: linear-gradient(#f2f2f9, #fff)
    }

    .info-item-content {
        text-align: right;

        .info-item-value {
            font-size: 18px;
            font-weight: bold;
        }
    }
}
</style>