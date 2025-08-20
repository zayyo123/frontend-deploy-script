<template>
    <el-input v-model="inputVal" clearable style="width:100%" @change="change" :disabled="disabled" @input="handleInput"
        :maxlength="maxlength" :placeholder="placeholder" />
</template>

<script setup>
const emits = defineEmits(['update:modelValue'])
const props = defineProps({
    placeholder: { type: String, default: '请输入' },
    decimals: { type: [String, Number], default: 2 },
    maxlength: { type: [String, Number], default: 20 },
    modelValue: { type: [String, Number], default: null },
    change: { type: Function, default: () => { } },
    disabled: { type: Boolean, default: false },
    clearable: { type: Boolean, default: false },
})
const inputVal = ref(null)
function handleInput(val) {
    nextTick(() => {
        let newVal = val.replace(/[^(0-9.)]|^(\.)/g, '')
        newVal = newVal.replace(/^(\d+\.(\d+)?).*/, '$1')
        if (props.decimals == 0) {
            newVal = newVal.replace('.', '')
        } else {
            const decimalsIndex = newVal.indexOf('.')
            if (decimalsIndex > -1) {
                const decimals = val.slice(decimalsIndex)
                if (decimals.length > props.decimals) {
                    const decimalsNum = newVal.substring(decimalsIndex, decimalsIndex + props.decimals + 1)
                    const positiveNum = newVal.split('.')[0]
                    newVal = `${positiveNum}${decimalsNum}`
                }
            }
        }
        inputVal.value = newVal
        emits('update:modelValue', newVal)
    })
}
watch(() => props.modelValue, () => {
    inputVal.value = props.modelValue
}, { immediate: true, deep: true })
</script>

<style lang="scss" scoped></style>