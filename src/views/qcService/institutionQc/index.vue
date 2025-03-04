<template>
    <div class="app-container">
        <el-form inline label-width="100px" :class="{ 'form-h50': !showSearch }" ref="queryRef">
            <el-form-item prop="cname" label="机构名称">
                <el-select v-model="queryParams.cname" placeholder="请选择机构名称" clearable multiple collapse-tags
                    collapse-tags-tooltip filterable :reserve-keyword="false" style="width: 240px">
                    <el-option-group v-for="group in teamOption" :key="group.label" :label="group.label">
                        <el-option v-for="item in group.children" :key="item.id" :label="item.label"
                            :value="item.label" />
                    </el-option-group>
                </el-select>
            </el-form-item>
            <el-form-item prop="id" label="机构ID">
                <el-input v-model="queryParams.id" style="width:240px" placeholder="请输入机构ID" />
            </el-form-item>
            <el-form-item prop="status" label="状态">
                <el-select v-model="queryParams.status" style="width:240px;" placeholder="请选择状态">
                    <el-option v-for="(v, i) in switchStatusEnum" :key="v" :value="i" :label="v" />
                </el-select>
            </el-form-item>
        </el-form>
        <div class="text-center">
            <el-button :loading="loading" @click="antiShake(resetQuery)">重置</el-button>
            <el-button :loading="loading" type="primary" @click="antiShake(handleQuery)">搜索</el-button>
        </div>
        <div class="operation-revealing-area mb20">
            <el-button :loading="loading" type="danger" @click="handleSet()">质检设置</el-button>
            <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" />
        </div>
        <div class="table-box">
            <el-table :data="dataList" :loading="loading" @selection-change="handleSelectionChange">
                <el-table-column type="selection" width="44px" :selectable="selectable" align="right" />
                <el-table-column v-if="columns[0].visible" align="center" prop="companyNum" sortable label="机构ID" />
                <el-table-column v-if="columns[1].visible" align="center" prop="companyName" sortable label="机构名称" />
                <el-table-column v-if="columns[2].visible" align="center" prop="remarks" sortable label="备注" />
                <el-table-column v-if="columns[3].visible" align="center" prop="createBy" sortable label="质检员" />
                <el-table-column v-if="columns[4].visible" align="center" prop="status"
                    :formatter="row => switchStatusEnum[row.status]" sortable label="状态" />
                <el-table-column v-if="columns[5].visible" align="center" prop="dataName" sortable label="更新人" />
                <el-table-column v-if="columns[6].visible" align="center" prop="dataTime" sortable label="更新时间" />
                <el-table-column fixed="right" width="140px" label="操作">
                    <template #default="{ row }">
                        <div>
                            <el-button type="text" @click="edit(row)">编辑</el-button>
                            <el-button type="text" @click="handleSet(row)">质检设置</el-button>
                        </div>
                    </template>
                </el-table-column>
            </el-table>
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize" @pagination="getList" />
        </div>
        <setInfo ref="setInfoRef" />
        <updateInfo ref="updateInfoRef" />
    </div>
</template>

<script setup>
import setInfo from './dialog/setInfo';
import updateInfo from './dialog/updateInfo';
import { getTeamTree } from "@/api/team/team";
import { switchStatusEnum } from '@/utils/enum';
const { proxy } = getCurrentInstance()
const data = reactive({
    queryParams: { pageNum: 1, pageSize: 10 }
})
const teamOption = ref([]);
const total = ref(10)
const dataList = ref([
    { "id": 480, "companyNum": "1072", "companyNums": null, "companyName": "预测试外呼621", "status": 0, "dataName": "admin", "dataTime": "2024-06-21 10:59:59", "isDelete": 0, "recordHoldTime": 0, "qualityId": 1, "callCenter": 10, "deptId": 1 },
    { "id": 479, "companyNum": "1071", "companyNums": null, "companyName": "test01", "status": 0, "dataName": "admin", "dataTime": "2024-06-20 14:02:07", "isDelete": 0, "recordHoldTime": 0, "qualityId": 1, "callCenter": 10, "deptId": 1 },
    { "id": 478, "companyNum": "1070", "companyNums": null, "companyName": "预警项目01", "status": 0, "dataName": "admin", "dataTime": "2024-06-20 11:43:43", "isDelete": 0, "recordHoldTime": 0, "qualityId": 1, "callCenter": 10, "deptId": 1 },
    { "id": 430, "companyNum": "1041", "companyNums": null, "companyName": "野野野", "status": 0, "dataName": "admin", "dataTime": "2024-06-06 09:40:50", "isDelete": 0, "recordHoldTime": 1, "qualityId": 1, "callCenter": 10, "deptId": 1 },
    { "id": 474, "companyNum": "1069", "companyNums": null, "companyName": "彭于晏测试", "status": 0, "dataName": "admin", "dataTime": "2024-06-04 15:15:15", "isDelete": 0, "recordHoldTime": 0, "qualityId": 1, "callCenter": 10, "deptId": 1 },
    { "id": 473, "companyNum": "1068", "companyNums": null, "companyName": "周杰伦02", "status": 0, "dataName": "admin", "dataTime": "2024-06-04 11:36:28", "isDelete": 0, "recordHoldTime": 0, "qualityId": 1, "callCenter": 10, "deptId": 1 },
    { "id": 472, "companyNum": "1067", "companyNums": null, "companyName": "周杰伦01", "status": 0, "dataName": "admin", "dataTime": "2024-06-04 11:36:19", "isDelete": 0, "recordHoldTime": 0, "qualityId": 1, "callCenter": 10, "deptId": 1 },
    { "id": 471, "companyNum": "1066", "companyNums": null, "companyName": "周杰伦", "status": 0, "dataName": "admin", "dataTime": "2024-06-04 11:36:10", "isDelete": 0, "recordHoldTime": 0, "qualityId": 1, "callCenter": 10, "deptId": 1 },
    { "id": 470, "companyNum": "1065", "companyNums": null, "companyName": "01", "status": 0, "dataName": "admin", "dataTime": "2024-06-04 09:50:21", "isDelete": 0, "recordHoldTime": 0, "qualityId": 1, "callCenter": 10, "deptId": 1 },
    { "id": 465, "companyNum": "1064", "companyNums": null, "companyName": "测试项目下拉查询呀呀呀", "status": 0, "dataName": "admin", "dataTime": "2024-05-30 11:17:15", "isDelete": 0, "recordHoldTime": 3, "qualityId": 1, "callCenter": 10, "deptId": 1 }
])
const selectedArr = ref([])
const loading = ref(false)
const showSearch = ref(false)
const { queryParams } = toRefs(data)
const columns = ref([
    { "key": 0, "label": "机构ID", "visible": true },
    { "key": 1, "label": "机构名称", "visible": true },
    { "key": 2, "label": "备注", "visible": true },
    { "key": 3, "label": "质检员", "visible": true },
    { "key": 4, "label": "状态", "visible": true },
    { "key": 5, "label": "更新人", "visible": true },
    { "key": 6, "label": "更新时间", "visible": true },
])
function getList() {

}
function edit(row) {
    proxy.$refs['updateInfoRef'].openDialog(row)
}
function handleSet(row) {
    proxy.$refs['setInfoRef'].openDialog(row)
}
function resetQuery() {
    queryParams.value = { pageNum: 1, pageSize: 10 }
    getList()
}
function handleQuery() {
    queryParams.value.pageNum = 1
    getList()
}

function handleSelectionChange(selection) {
    selectedArr.value = selection
}
// 获取机构
getTeamTreeFun()
function getTeamTreeFun() {
    getTeamTree().then((res) => {
        teamOption.value = res.data;
    })
}

</script>

<style lang="scss" scoped></style>