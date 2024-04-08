<template>
    <div>
        <el-checkbox-group v-model="checkedType" @change="checkedTypeChange" :loading="loading"
            :disabled="props.dataList.length === 0">
            <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
                :indeterminate="item.indeterminate" />
        </el-checkbox-group>
        <solt name="content" />
    </div>
</template>
<script setup>
const props = defineProps({
    dataList: { type: Array, default: [] },
    loading: { type: Boolean, default: false },
})
const { proxy } = getCurrentInstance()
const checkedType = ref([]);
const checkStatus = ref([
    { label: "本页选中", is_settle: "1", indeterminate: false },
    { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);

function checkedTypeChange() {

}
</script>