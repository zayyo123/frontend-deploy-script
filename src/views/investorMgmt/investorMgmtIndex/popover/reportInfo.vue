<template>
    <el-popover placement="right" ref="popoverRef" :popper-class="`reportInfo-popover-${index}`" title="勾选展示"
        width="300" trigger="hover" :hide-after="3000">
        <template #reference>
            <el-icon>
                <Operation />
            </el-icon>
        </template>
        <el-checkbox-group v-model="selectedArr" @change="handleCheck">
            <el-row :gutter="24">
                <el-col :span="24" v-for="v in dataList" :key="v">
                    <el-checkbox :label="v.prop" :value="v.prop">
                        {{ v.label }}
                    </el-checkbox>
                </el-col>
            </el-row>
        </el-checkbox-group>
    </el-popover>
</template>

<script setup>
const { proxy } = getCurrentInstance()
const emits = defineEmits(['update:selectedArr'])
const props = defineProps({
    index: { type: [String, Number], default: 0 },
    dataList: { type: Array, default: [] },
    selectedArr: { type: Array, default: [] },
})
const selectedArr = ref(props.selectedArr)
function handleCheck() {
    nextTick(() => {
        emits('update:selectedArr', selectedArr.value)
        document.querySelector(`.reportInfo-popover-${props.index}`).style.display = 'inline'
        setTimeout(() => {
            document.querySelector(`.reportInfo-popover-${props.index}`).style.display = 'inline'
        });
    })
}
</script>

<style lang="scss" scoped></style>