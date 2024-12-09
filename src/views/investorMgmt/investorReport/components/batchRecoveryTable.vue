<template>
    <div>
        <table>
            <tbody>
                <tr>
                    <td class="table-title" :colspan="12">资产包收购情况</td>
                </tr>
                <tr>
                    <td :colspan="3">
                        <span class="label">未偿本金（单位：元）</span>
                        <span class="value">2345</span>
                    </td>
                    <td :colspan="3">
                        <span class="label">债项数量</span>
                        <span class="value">2345</span>
                    </td>
                    <td :colspan="3">
                        <span class="label">借款人户数</span>
                        <span class="value">2345</span>
                    </td>
                    <td :colspan="3">
                        <span class="label">户均本金（单位：元）</span>
                        <span class="value">2345</span>
                    </td>
                </tr>
                <tr>
                    <td class="table-title" :colspan="12">资产包回收情况统计</td>
                </tr>
                <tr>
                    <td :colspan="4">
                        <span class="label">投资金额（单位：元）</span>
                        <span class="value">2345</span>
                    </td>
                    <td :colspan="4">
                        <span class="label">累计投资本金回收额（单位：元）</span>
                        <span class="value">2345</span>
                    </td>
                    <td :colspan="4">
                        <span class="label">回收率（单位：元）</span>
                        <span class="value">2345</span>
                    </td>
                </tr>
                <tr>
                    <td :colspan="4">
                        <span class="label">本年已实现回收金额（单位：元）</span>
                        <span class="value">2345</span>
                    </td>
                    <td :colspan="4">
                        <span class="label">本年回收目标（单位：元）</span>
                        <span class="value">2345</span>
                    </td>
                    <td :colspan="4">
                        <span class="label">本年回收目标达成率（单位：元）</span>
                        <span class="value">2345</span>
                    </td>
                </tr>
                <tr>
                    <td :colspan="12" style="padding:0;">
                        <div class="two-sided-layout">
                            <div class="left">年月</div>
                            <div class="right">
                                <div class="td-top-list">
                                    <div class="td-top-item" style="width:30%;">本月月初数据</div>
                                    <div class="td-top-item" style="flex:1;">本月回收情况</div>
                                    <div class="td-top-item" style="width:20%;">目标达成情况</div>
                                </div>
                                <div class="td-bottom-list">
                                    <div class="td-bottom-item">本月初委案笔数</div>
                                    <div class="td-bottom-item">本月初委案户数</div>
                                    <div class="td-bottom-item">剩余本金（单位：元）</div>
                                    <div class="td-bottom-item">本月委案笔数</div>
                                    <div class="td-bottom-item">本月委案户数</div>
                                    <div class="td-bottom-item">委案本金比例</div>
                                    <div class="td-bottom-item">本月回款额（单位：元）</div>
                                    <div class="td-bottom-item">本月委案本金回收率</div>
                                    <div class="td-bottom-item">本月目标（单位：元）</div>
                                    <div class="td-bottom-item">本月目标达成率</div>
                                </div>
                            </div>
                        </div>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<script setup>
import { selectBatchRecoveryApi } from '@/api/investorMgmt/investorReport';


getList()
function getList() {
    selectBatchRecoveryApi().then(res => {
        console.log(1111111, res);

    })
}
</script>

<style lang="scss" scoped>
table {
    width: 100%;
    border: 1px solid #e3e3e3;
    font-size: 14px;

    .table-title {
        padding: 15px 0;
        text-align: center;
        background-color: #f3f3f3;
    }

    tr {
        td {

            border-right: 1px solid #f3f3f3;
            border-bottom: 1px solid #f3f3f3;

            &:last-of-type {
                border-right: none;
            }

            span {
                padding: 15px 0;
                padding-left: 10px;
                display: inline-block;
            }

            .label {
                width: 60%;
                border-right: 1px solid #e3e3e3;
            }

            .value {
                width: 40%;
            }

            .two-sided-layout {
                text-align: center;

                .left {
                    width: 100px;
                    height: 100%;

                }

                .right {
                    border-left: 1px solid #e3e3e3;
                    width: calc(100% - 100px);
                }
            }

            .td-top-list {
                border-bottom: 1px solid #e3e3e3;
            }

            .td-bottom-list {
                &>div {
                    flex: 1;
                }
            }

            .td-top-list,
            .td-bottom-list {
                display: flex;

                &>div {
                    padding: 15px 0;
                    border-right: 1px solid #e3e3e3;
                }
            }
        }
    }

    .td-top-item {
        color: #fff;
        background-color: #409eff;
    }
}
</style>