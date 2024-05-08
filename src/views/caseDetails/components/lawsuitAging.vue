<template>
    <el-drawer v-model="open" append-to-body @before-close="cancel" lock-scroll title="诉讼时效" size="55vw">
        <div class="form-content">
            <el-form :model="queryParams" inline label-width="90px">
                <el-form-item label="日期" prop="">
                    <el-date-picker v-model="queryParams.date" placeholder="请选择日期" value-format="YYYY-MM-DD"
                        type="date" />
                </el-form-item>
                <el-form-item label="跟进类型" prop="contactInformation">
                    <el-select v-model="queryParams.contactInformation" collapse-tags-tooltip collapse-tags multiple
                        clearable filterable style="width:260px;" placeholder="请选择跟进类型">
                        <el-option v-for="item in followOption" :key="item" :label="item" :value="item" />
                    </el-select>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="antiShake(handleQuery)">搜索</el-button>
                    <el-button @click="antiShake(resetQuery)">重置</el-button>
                </el-form-item>
            </el-form>
        </div>
        <div class="timeline">
            <el-timeline style="max-width: 600px">
                <el-timeline-item v-for="(item, index) in dataList" :type="`${index == 0 ? 'primary' : ''}`"
                    size="large" :key="index">
                    <div class="timeline-content">
                        <div class="title">
                            <span>{{ item.date }}</span>
                            <el-button type="info" link icon="ArrowUpBold"></el-button>
                        </div>
                        <div class="content-list">
                            <div class="content-item">
                                <div class="top">
                                    <el-tag effect="dark">催记</el-tag>
                                    <span class="mr20 ml10">2023-09-23 12:10:34</span>|
                                    <span class="mr20 ml20">联系人：<i>曾某某</i></span>
                                    <span>催收员：<i>曾某某</i></span>
                                </div>
                                <div class="bottom mt20">
                                    内容：<i>234567543245</i>
                                </div>
                            </div>

                        </div>
                    </div>
                </el-timeline-item>
            </el-timeline>
        </div>
        <template #footer>
            <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
                v-model:limit="queryParams.pageSize" @pagination="getList" />
        </template>
    </el-drawer>
</template>
<script setup>
import { followOptionApi } from '@/api/option';
const open = ref(false)
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        date: undefined,
        contactInformation: undefined,
    }
})
const followOption = ref([])
const total = ref(1)
const dataList = [
    {
        timestamp: '2018-04-12 20:46',
        date: '2018年04月',
        type: 'primary',
        children: [
            {
                title: '2323',
                content: 'Custom icon',
                time: '2018-04-12 20:46'
            }
        ]
    },
    {
        content: 'Custom color',
        timestamp: '2018-04-03 20:46',
        date: '2019年04月',
        children: [
            {
                title: '2323',
                content: 'Custom icon',
                time: '2018-04-12 20:46'
            }
        ]
    },
    {
        content: 'Custom size',
        timestamp: '2018-04-03 20:46',
        date: '2013年04月',
        children: [
            {
                title: '2323',
                content: 'Custom icon',
                time: '2018-04-12 20:46'
            }
        ]
    },
    {
        content: 'Custom hollow',
        timestamp: '2018-04-03 20:46',
        date: '2017年04月',
        children: [
            {
                title: '2323',
                content: 'Custom icon',
                time: '2018-04-12 20:46'
            }
        ]
    },
    {
        content: 'Default node',
        timestamp: '2018-04-03 20:46',
        date: '2019年04月',
        children: [
            {
                title: '2323',
                content: 'Custom icon',
                time: '2018-04-12 20:46'
            }
        ]
    },
    {
        content: 'Default node',
        timestamp: '2018-04-03 20:46',
        date: '2019年04月',
        children: [
            {
                title: '2323',
                content: 'Custom icon',
                time: '2018-04-12 20:46'
            }
        ]
    },
]
const { queryParams } = toRefs(data)

function getList() {
    const reqForm = JSON.parse(JSON.stringify(queryParams.value))
}

// 搜索
function handleQuery() {

}
// 重置
function resetQuery() {

}
function openDialog() {
    open.value = true
    resetQuery()
    getList()
}

// 关闭
function cancel() {
    open.value = false
}
getFollowOption()
function getFollowOption() {
    followOptionApi().then(res => {
        followOption.value = res.data
    })
}
defineExpose({ openDialog })
</script>
<style lang="scss" scoped>
.el-timeline {
    max-width: none !important;
    width: 100% !important;
}

.timeline {
    padding: 0 10px;
    background-color: #f5f6fa;
    max-height: 68vh;
    overflow: auto;

    .timeline-content {
        padding: 16px 0;

        .title {
            display: flex;
            font-size: 14px;
            font-weight: bold;
            color: #333333;
            justify-content: space-between;
        }

        .content-item {
            padding: 16px;
            margin-top: 16px;
            color: #999999;
            background-color: #fff;

            i {
                color: #333333;
                font-style: normal;
            }
        }
    }
}

:deep(.el-timeline .el-timeline-item:last-child .el-timeline-item__tail) {
    display: inline-block;
}

:deep(.el-timeline .el-timeline-item .el-timeline-item__tail) {
    display: inline-block;
    color: #DEE1E3 !important;
}
</style>
<style>
.el-timeline-item__node {
    top: 50% !important;
    transform: translateY(-50%) !important;
}
</style>