<template>
    <div>
        <el-table v-loading="loading" :data="dataList">
            <el-table-column align="center" prop="" label="资产包名称" />
            <el-table-column align="center" prop="" label="兑付顺序" />
            <el-table-column align="center" prop="" label="投资方名称" />
            <el-table-column align="center" prop="" label="投资金额(单位：元)">
                <template #default="{ row }">
                    <div>
                        <el-input v-model="row.aa" placeholder="请输入投资金额(单位：元)" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="" label="已回收金额(单位：元)">
                <template #default="{ row }">
                    <div>
                        <el-input v-model="row.aa" placeholder="请输入已回收金额(单位：元)" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="" label="已实现收益(单位：元)">
                <template #default="{ row }">
                    <div>
                        <el-input v-model="row.aa" placeholder="请输入已实现收益(单位：元)" />
                    </div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="" label="已收取管理费(单位：元)">
                <template #default="{ row }">
                    <div>
                        <el-input v-model="row.aa" placeholder="请输入已收取管理费(单位：元)" />
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        <div class="two-sided-layout">
            <Line />
            <Bar />
        </div>
    </div>
</template>

<script setup>
import Bar from '../echarts/Bar';
import Line from '../echarts/Line';

const props = defineProps({
    queryParams: {
        type: Object, default: {
            pageNum: 1,
            pageSize: 10
        }
    }
})
const dataList = ref([])
const total = ref(0)
function getList() {

}
</script>

<style lang="scss" scoped></style>