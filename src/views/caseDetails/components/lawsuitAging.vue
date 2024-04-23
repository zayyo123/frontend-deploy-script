<template>
    <el-drawer v-model="open" append-to-body lock-scroll size="55vw" :show-close="false">
        <template #header>
            <div class="header" @click="cancel">
                <el-button type="text" icon="ArrowLeftBold" />
                诉讼时效
            </div>
        </template>
        <div class="form-content">
            <el-form :model="queryParams" inline label-width="90px">
                <el-form-item label="日期" prop="">
                    <el-date-picker v-model="queryParams.date" placeholder="请选择日期" value-format="YYYY-MM-DD"
                        type="date" />
                </el-form-item>
                <el-form-item label="跟进类型" prop="">
                    <el-select placeholder="请选择跟进类型">
                        <el-option></el-option>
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
                    <div class="date-content">
                        <div class="date-time">
                            {{ item.date }}
                            <el-button class="arrow-btn" type="text" icon="DArrowRight" />
                        </div>
                        <div class="date-info">
                            <div class="date-info-top">
                                <div class="date-info-left">催记</div>
                                <div class="date-info-right">
                                    <span>{{ item.timestamp }}&nbsp;&nbsp;</span>
                                    <span>联系人：；</span>
                                    <span>催收员：</span>
                                </div>
                            </div>
                            <div class="date-info-bottom">
                                内容：fhdasgdgfdsagdhsaudfaysgdkasdgsaftdfsjgdkhahsgdhfdhgjadsfdhgjsjd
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
const open = ref(false)
const data = reactive({
    queryParams: {
        pageNum: 1,
        pageSize: 10,
        date: undefined
    }
})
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
defineExpose({ openDialog })
</script>
<style lang="scss" scoped>
.header {
    display: flex;
    align-items: center;

    .el-icon {
        cursor: pointer;
    }
}

.timeline {
    padding-left: 100px;

    .date-content {
        position: relative;

        .date-time {
            position: absolute;
            top: -7px;
            left: -130px;
        }

        .date-info {
            .date-info-top {
                display: flex;
                align-items: center;
                color: #3a3835;

                .date-info-left {
                    color: #e14054;
                    font-size: 18px;
                }

                .date-info-right {
                    margin-left: 10px;

                }
            }

        }
    }
}

.arrow-btn {
    transform: rotate(90deg);
}
</style>