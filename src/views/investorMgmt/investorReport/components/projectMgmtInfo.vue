<template>
    <div>
        <div class="money-list">
            <div class="money-item two-sided-layout">
                <div class="left">2343</div>
                <div class="right">
                    <div class="top">本月总债权转让户数</div>
                    <div class="center">124,345</div>
                    <div class="bottom"><span class="red mr10">27843%</span>同比上月</div>
                </div>
            </div>
            <div class="money-item">
                <div class="top">本月总债权转让户数</div>
                <div class="center">124,345</div>
                <div class="bottom"><span class="green mr10">27843%</span>同比上月</div>
            </div>
            <div class="money-item">
                <div class="top">本月总债权转让户数</div>
                <div class="center">124,345</div>
                <div class="bottom"><span class="red mr10">27843%</span>同比上月</div>
            </div>
            <div class="money-item">
                <div class="top">本月总债权转让户数</div>
                <div class="center">124,345</div>
                <div class="bottom"><span class="green mr10">27843%</span>同比上月</div>
            </div>
            <div class="money-item">
                <div class="top">本月总债权转让户数</div>
                <div class="center">124,345</div>
                <div class="bottom"><span class="red mr10">27843%</span>同比上月</div>
            </div>
            <div class="money-item">
                <div class="top">本月总债权转让户数</div>
                <div class="center">124,345</div>
                <div class="bottom"><span class="red">27843%</span>同比上月</div>
            </div>
        </div>
        <el-table :loading="loading" :data="dataList">
            <el-table-column align="center" prop="" width="100" label="序号" />
            <el-table-column align="center" prop="" label="资产包名称" />
            <el-table-column align="center" prop="" width="160" label="债权转让时间" />
            <el-table-column align="center" prop="" width="120" label="总债权转让户数" />
            <el-table-column align="center" prop="" width="160" label="未结清债权转让户数" />
            <el-table-column align="center" prop="" width="120" label="总债权转让笔数" />
            <el-table-column align="center" prop="" label="未结清债权转让笔数" />
            <el-table-column align="center" prop="" label="债权转让剩余本金（单位：元）" />
            <el-table-column align="center" prop="" label="债权转让总额（单位：元）" />
        </el-table>
    </div>
</template>

<script setup>
const dataList = ref([])
</script>

<style lang="scss" scoped>
.money-list {
    display: flex;
    padding: 20px;
    border: 1px solid #f2f2f2;
    margin-bottom: 20px;

    .two-sided-layout {
        border-right: 1px solid #f2f2f2;
    }

    .money-item {
        flex: 1;
        padding: 0 20px;

        .top,
        .bottom {
            font-size: 12px;
            color: #999;
        }

        .center {
            font-size: 24px;
            margin: 5px 0;
        }

        .red,
        .green {
            &::before {
                position: absolute;
                content: '';
                left: -15px;
                width: 0;
                height: 0;
                transform: translateY(-50%);
                border: 5px solid transparent;
            }
        }

        .red {
            position: relative;
            color: red;

            &::before {
                top: 25%;
                border-bottom-color: red;
            }
        }

        .green {
            position: relative;
            color: green;

            &::before {
                top: 65%;
                border-top-color: green;
            }
        }
    }
}
</style>