<template>
    <div>
        <HeaderTitle title="累计回款看板" />
        <div class="info-list">
            <div class="info-item">
                <div class="info-echart">
                    <Pie idName="money-main" />
                </div>
                <div class="info-content-list">
                    <div class="info-content-item" v-for="v in meoneyTotalInfo" :key="v">
                        <div class="info-content-img">222</div>
                        <div class="info-content-area">
                            <div class="info-label">{{ v.label }}</div>
                            <div class="info-value">{{ form[v.prop] || '--' }}</div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="info-item">
                <div class="info-echart">
                    <Pie idName="creditor-main" />
                </div>
                <div class="info-content-list">
                    <div class="info-content-item" v-for="v in creditorTotalInfo" :key="v">
                        <div class="info-content-img">222</div>
                        <div class="info-content-area">
                            <div class="info-label">{{ v.label }}</div>
                            <div class="info-value">{{ form[v.prop] || '--' }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>

import HeaderTitle from '../components/headerTitle.vue';
import Pie from '../echarts/pie.vue';
const props = defineProps({
    form: { type: Object, default: {} }
})
const meoneyTotalInfo = ref([
    { label: '总资产', prop: '' },
    { label: '已回款金额', prop: '' },
    { label: '待处置金额', prop: '' },
])
const creditorTotalInfo = ref([
    { label: '总债权笔数', prop: '' },
    { label: '已结清债权', prop: '' },
    { label: '待处置债权', prop: '' },
])

</script>

<style lang="scss" scoped>
.info-list {
    display: flex;
    gap: 20px;

    &>div {
        display: flex;
        flex: 1;
        align-items: center;
    }

    .info-item {
        .info-echart {
            flex: 1;
        }

        .info-content-list {
            flex: 2;

            .info-content-item {
                display: flex;
                gap: 10px;
                border-radius: 8px;
                padding: 10px 20px;
                margin-bottom: 10px;
                align-items: center;
                background-color: #f9fafc;

                .info-value {
                    font-size: 18px;
                    font-weight: bold;
                }
            }
        }
    }
}
</style>