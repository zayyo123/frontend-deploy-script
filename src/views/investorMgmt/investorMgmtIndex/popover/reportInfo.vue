<template>
    <el-popover placement="right" title="勾选展示" width="300" trigger="hover">
        <template #reference>
            <el-icon>
                <Operation />
            </el-icon>
        </template>
        <el-checkbox-group v-model="selectedArr" @change.stop="handleCheck">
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
const emits = defineEmits(['update:selectedArr'])
const props = defineProps({
    dataList: { type: Array, default: [] },
    selectedArr: { type: Array, default: [] },
})
const selectedArr = ref(props.selectedArr)
function handleCheck(val) {
    emits('update:selectedArr', val)
}
</script>

<style lang="scss" scoped></style>