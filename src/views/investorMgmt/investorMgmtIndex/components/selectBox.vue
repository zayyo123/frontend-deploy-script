<template>
    <div>
        <el-select class="select-box" :teleported="false" v-model="selectedList" multiple clearable filterable
            @change="handleSelect" placeholder="请选择">
            <template #label="{ label }">
                <span>
                    {{ `${label.packageName}(${label.batchNum})` }}
                    <el-tag type="info">{{ label.radio }}</el-tag>
                </span>
            </template>
            <template #header>
                <el-checkbox v-if="isAll" v-model="checkAllInfo.checkAll" :indeterminate="checkAllInfo.indeterminate"
                    @change="handleCheckAll">
                    全选<span class="all-tip">（注：默认优先级）</span>
                </el-checkbox>
            </template>
            <template #footer>
                <div class="text-right" style="font-weight: bold;">优先级、劣后级为当前投资人对应资产包的兑付顺序</div>
            </template>
            <el-option v-for="v in selectOptions" :key="v.batchNum" :label="v" :value="v.batchNum">
                <div class="select-info">
                    <Tooltip :content="`${v.packageName}(${v.batchNum})`" :length="20" />
                    <el-radio-group v-model="v.radio" @change="handleRadio(v)">
                        <el-radio v-for="item in v.radioOption" :label="item.info" :key="item.info" :value="item.info">
                            {{ item.info }}
                        </el-radio>
                    </el-radio-group>
                </div>
            </el-option>
        </el-select>
    </div>

</template>

<script setup>
const props = defineProps({
    isAll: { type: Boolean, default: false },
    selectOptions: { type: Array, default: [] },
    selectedArr: { type: Array, default: [] },
})
const emits = defineEmits(['update:selectOptions', 'update:selectedArr'])
const selectedList = ref([])
const checkAllInfo = ref({
    checkAll: false,
    indeterminate: false
})
function handleSelect() {
    setTimeout(() => {
        const newArr = []
        const arr = JSON.parse(JSON.stringify(selectedList.value))
        props.selectOptions.forEach(v => {
            if (!arr.includes(v.batchNum)) {
                v.radio = null
                v.disabled = null
            }
            if (v.disabled || v.radio) {
                newArr.push(v.batchNum)
            }
        })
        selectedList.value = newArr
        checkAllInfo.value.indeterminate = newArr.length > 0 && newArr.length < props.selectOptions.length
        checkAllInfo.value.checkAll = newArr.length > 0 && newArr.length == props.selectOptions.length
    }, 200)
}
// 选择全部
function handleCheckAll() {
    nextTick(() => {
        const newArr = []
        props.selectOptions.forEach(v => {
            v.radio = checkAllInfo.value.checkAll ? '优先级' : null
            v.disabled = checkAllInfo.value.checkAll
            newArr.push(v.batchNum)
        })
        selectedList.value = checkAllInfo.value.checkAll ? newArr : []
        checkAllInfo.value.indeterminate = false
    })
}

function handleRadio(row) {
    row.disabled = true
    const arr = [...new Set([...selectedList.value, row.batchNum])]
    selectedList.value = arr
}
function setSelectedList(val) {
    selectedList.value = val
}
watch(() => selectedList.value, (newVal) => {
    emits('update:selectedArr', newVal)
}, { deep: true, immediate: true })
defineExpose({ setSelectedList })
</script>

<style lang="scss" scoped>
.select-box {
    width: 100%;
}

.all-tip {
    font-size: 12px;
    color: #a8abb2;
}

.select-info {
    display: flex;
    justify-content: space-between;

    .el-radio-group {
        width: 280px;
    }
}
</style>
<style lang="scss">
.select-box .el-select-dropdown__item {
    height: auto;
}

.select-box {
    .el-select__selection {
        max-height: 140px;
        overflow: auto;
    }

    .el-popper {
        width: 100%;

        .el-select-dropdown {
            width: 100%;
        }
    }
}
</style>
