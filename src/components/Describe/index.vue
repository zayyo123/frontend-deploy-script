<template>
    <div>
        <slot name="title">
            <div v-if="title" class="title">{{ title }}</div>
        </slot>
        <div class="info-list" :style="`flex-direction:${listDirection};`">

            <div class="info-item" v-for="(item, index) in list " :key="index"
                :style="`width:${item.width};font-size:${fontSize}px;color:${color};flex-direction:${itemDirection};`">
                <slot name="label" :fieldInfo="item">
                    <div class="info-item-label" :style="`text-align: ${labelAlign};width:${labelWidth}px`">
                        {{ item.info }}{{ itemDirection == 'column' ? '' : '：' }}
                    </div>
                </slot>
                <slot :name="item.code" :fieldInfo="form[item.code]">
                    <div class="info-item-value" v-if="valueFor(form[item.code])" :style="`text-align: ${itemDirection == 'column' ? 'center' : ''};`">
                        {{ `${valueFor(form[item.code])}${item.unit || ''}` }}
                    </div>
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
    fontSize: { type: [String, Number], default: '' },
    color: { type: String, default: '' },
    listDirection: { type: String, default: 'row' },
    itemDirection: { type: String, default: 'row' },
    labelAlign: { type: String, default: 'right' },
    labelWidth: { type: Number, default: 'right' },
})

function valueFor(val) {
    if (val == 0) {
        return String(val)
    }
    return val ? val : ''
}
</script>
<style lang="scss" scoped>
.title {
    font-size: 16px;
    font-weight: bold;
}

.info-list {
    display: flex;
    flex-wrap: wrap;

    .info-item {
        width: 25%;
        line-height: 44px;
        display: flex;

        .info-item-label {
            min-width: 90px;
            text-align: right;
        }

        .info-item-value {
            color: #333;
        }
    }
}
</style>