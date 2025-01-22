<template>
    <el-dialog :title="title" :before-close="cancel" append-to-body width="900px" v-model="open">
        <el-form :model="form" :rules="rules" ref="formRef" label-position="right" label-width="150px">
            <!-- <el-form-item label="回款目标" prop="paymentTarget">
                <el-input type="number" v-model="form.paymentTarget" placeholder="请输入" style="width: 320px" />
                &nbsp;&nbsp;元
            </el-form-item>
            <el-form-item label="回款周期" prop="cycle" style="width: 470px">
                <el-date-picker class="payment-period" v-model="form.cycle" value-format="YYYY-MM-DD" type="daterange"
                    range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 320px"
                    format="YYYY/MM/DD" @change="changeData"></el-date-picker>
            </el-form-item> -->
            <el-form-item label="账期费率设置" prop="rateSettingPojos">
                <el-table v-loading="loading" :data="form.rateSettingPojos" style="max-height: 35vh; overflow: auto">
                    <el-table-column label="账期区间" prop="ownerShortName" key="ownerShortName" align="center"
                        width="300px">
                        <template #default="{ $index }">
                            M
                            <el-input style="width: 70px" v-model="form.rateSettingPojos[$index].accountStart"
                                @blur="rateSettingMin($index, $event)" />
                            ≤ 账期区间 &lt; M
                            <el-input style="width: 70px" v-model="form.rateSettingPojos[$index].accountEnd"
                                @blur="rateSettingMax($index, $event)" />
                        </template>
                    </el-table-column>
                    <el-table-column label="费率" prop="rate" key="rate" align="center">
                        <template #default="{ $index }">
                            <el-input placeholder="请输入费率" v-model="form.rateSettingPojos[$index].rate"
                                style="width: 100px" :ref="`rateRef${$index}`"
                                @blur="handleSateSetting($index, $event)" /> %
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="操作">
                        <template #default="{ $index }">
                            <el-button type="text" :loading="loading" v-if="$index == 0" @click="addRateSetting"
                                icon="Plus"> 增加
                            </el-button>
                            <el-button icon="Minus" type="text" :loading="loading" v-if="$index != 0"
                                @click="removeRateSetting($index)"> 删除 </el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </el-form-item>
            <el-form-item label="备注" prop="remarks">
                <el-input type="textarea" v-model="form.remarks" placeholder="请输入内容" :rows="3" maxlength="200"
                    show-word-limit />
            </el-form-item>
        </el-form>
        <div class="explain">
            <div class="explain-left">说明：</div>
            <div class="explain-right">
                1、账期费率设置，点击添加按钮可以增加账期区间的设置，也可点击删除该区间；输入账期区间时请输入
                0或正整数；<br />
                2、输入费率时请注意格式，系统获取的是百分比；
            </div>
        </div>
        <template #footer>
            <div class="dialog-footer text-center">
                <el-button type="primary" :loading="loading" @click="submitForm">
                    确 定
                </el-button>
                <el-button :loading="loading" @click="cancel">取 消</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
import { getBatchNum, insertRateSetting, } from "@/api/finance/rateSetting";
const props = defineProps({ getList: { type: Function } })
const { proxy } = getCurrentInstance()
const loading = ref(false);
const open = ref(false);
const title = ref('批量设置')
const data = reactive({
    rules: {
        paymentTarget: [
            { required: true, message: "请输入回款目标", trigger: "blur" },
            {
                pattern:
                    /(^\d{1,18}(\.\d{1}))$|(^\d{1,17}(\.\d{2}))$|(^\d{1,16}(\.\d{3}))$|(^\d{1,15}(\.\d{4}))$|^\d{1,20}$/,
                message: "金额要大于0同时长度不能超过20位，小数点后面只能输入四位小数",
                trigger: "blur",
            },
        ],
        cycle: [{ required: true, message: "请输入回款周期", trigger: "blur" }],
        rateSettingPojos: [
            { required: true, message: "请输入账期费率设置", trigger: "blur" },
        ],
    },
    form: {}
});
const { rules, form } = toRefs(data);
// 添加/修改转让方提交按钮
function submitForm() {
    proxy.$refs["formRef"].validate((valid) => {
        if (valid) {
            let flag = false;
            const period = form.value.rateSettingPojos;
            try {
                period.forEach((item, index) => {
                    if (item.accountStart == undefined || item.accountEnd == undefined) {
                        proxy.$modal.msgWarning(`账期费率设置第${index + 1}条，请输入账期区间`);
                        throw Error(`账期费率设置第${index + 1}条，请输入账期区间`);
                    }
                    if (item.rate == undefined) {
                        proxy.$modal.msgWarning(`账期费率设置第${index + 1}条，请输入费率`);
                        throw Error(`账期费率设置第${index + 1}条，请输入费率`);
                    }
                    const reg = /^(0|[1-9][0-9]*)$/;
                    if ((!item.accountStart && item.accountStart != 0) || (!item.accountEnd && item.accountEnd != 0)) {
                        proxy.$modal.msgWarning(`账期费率设置第${index + 1}条，请输入账期`);
                        throw Error(`账期费率设置第${index + 1}条，请输入账期`);
                    }
                    if (!reg.test(item.accountStart) || !reg.test(item.accountEnd)) {
                        proxy.$modal.msgWarning(`账期费率设置第${index + 1}条，账期不是 0 或正整数，请重新输入`);
                        throw Error(`账期费率设置第${index + 1}条，账期不是数字，请重新输入`);
                    }
                    if (!/^([1-9][0-9]*)+(.[0-9]{1,4})?$/.test(item.rate)) {
                        proxy.$modal.msgWarning(`账期费率设置第${index + 1}条，费率不是数字，请重新输入`);
                        throw Error(`账期费率设置第${index + 1}条，费率不是数字，请重新输入`);
                    }
                    if (typeof item.rate == "string" && item.rate.indexOf("--") > -1) {
                        proxy.$modal.msgWarning(`账期费率设置第${index + 1}条，费率不能输入--`);
                        throw Error(`账期费率设置第${index + 1}条，费率不能输入--`);
                    }
                    if (
                        (typeof item.accountStart == "string" && item.accountStart.indexOf("--") > -1) ||
                        (typeof item.accountEnd == "string" && item.accountEnd.indexOf("--") > -1)
                    ) {
                        proxy.$modal.msgWarning(`账期费率设置第${index + 1}条，账期不能输入--`);
                        throw Error(`账期费率设置第${index + 1}条，账期不能输入--`);
                    }

                    if (+item.rate < 0) {
                        proxy.$modal.msgWarning(`账期费率设置第${index + 1}条，费率不能小于0，请重新输入`);
                        throw Error(`账期费率设置第${index + 1}条，费率不能小于0，请重新输入`);
                    }
                    if (+item.rate > 100) {
                        proxy.$modal.msgWarning(`账期费率设置第${index + 1}条，费率超过100，请重新输入`);
                        throw Error(`账期费率设置第${index + 1}条，费率超过100，请重新输入`);
                    }
                    if (+item.accountStart > +item.accountEnd) {
                        proxy.$modal.msgWarning(`账期费率设置第${index + 1}条，前面的值不能大于后面的值`);
                        throw Error(`账期费率设置第${index + 1}条，前面的值不能大于后面的值`);
                    }
                    if (index > 0) {
                        if (!period[index - 1].accountEnd && item.accountStart) {
                            proxy.$modal.msgWarning("请输入上一个区间后面的值");
                            throw Error("请输入上一个区间后面的值");
                        }
                        if (+period[index - 1].accountEnd != +period[index].accountStart) {
                            proxy.$modal.msgWarning("相邻区间，前面的值必须大于等于上一区间后面的值");
                            throw Error("相邻区间，前面的值必须大于等于上一区间后面的值");
                        }
                    }
                });
            } catch (error) {
                console.log(692, error);
                flag = true;
            }

            if (flag) {
                console.log(flag);
                return false;
            }
            loading.value = true;
            const reqForm = JSON.parse(JSON.stringify(form.value));
            insertRateSetting(reqForm).then((res) => {
                proxy.$modal.msgSuccess("设置成功！");
            }).finally(() => {
                props.getList && props.getList();
                cancel();
            });
        }
    });
}

function openDialog(data) {
    reset()
    title.value = data.title;
    open.value = true
    form.value.batchNumList = data.batchNumList
    if (data.batchNum) {
        getBatchNumFun(data.batchNum)
    }
}

// 账期区间左边
function rateSettingMin(index, $event) {
    const period = form.value.rateSettingPojos;
    period[index].sort = index;
    if (!$event.target.value) {
        proxy.$modal.msgWarning("请输入账期");
        return false;
    }
    if (!/^(0|[1-9][0-9]*)$/.test($event.target.value)) {
        period[index].accountStart = undefined;
        proxy.$modal.msgWarning("请输入账期区间时请输入 0 或正整数");
        return false;
    }
    if ($event.target.value.indexOf("--") > -1) {
        period[index].accountStart = undefined;
        proxy.$modal.msgWarning("不能输入--");
        return false;
    }
    if (period[index].accountEnd && +period[index].accountStart > +period[index].accountEnd) {
        period[index].accountStart = undefined;
        proxy.$modal.msgWarning("同区间，前面的值必须小于后面的值");
        return false;
    }
    // 判断 index 是否 等于 0
    if (index == 0) return false;
    if (period[index - 1].accountEnd == undefined && period[index].accountStart) {
        proxy.$modal.msgWarning("请输入上一个区间后面的值");
        period[index].accountStart = undefined;
        return false;
    }
    if (+period[index].accountStart != +period[index - 1].accountEnd) {
        proxy.$modal.msgWarning("相邻区间，前面的值必须等于上一个区间后面的值");
        period[index].accountStart = undefined;
        return false;
    }
    let flag = false;
    try {
        period.forEach((item, i) => {
            let accountStart =
                item.accountStart == undefined ? 0 : +item.accountStart;
            let accountEnd = item.accountEnd == undefined ? 0 : +item.accountEnd;
            if (item.accountStart != undefined && item.accountEnd != undefined) {
                if (accountStart > accountEnd) {
                    proxy.$modal.msgWarning("同区间，前面的值必须小于后面的值");
                    throw Error("同区间，前面的值必须小于后面的值");
                }
                if (i > 0) {
                    accountStart =
                        item.accountStart == undefined ? 0 : +item.accountStart;
                    accountEnd = period[i - 1].accountEnd == undefined ? 0 : +period[i - 1].accountEnd;
                    if (accountStart != accountEnd) {
                        proxy.$modal.msgWarning(
                            "相邻区间，前面的值必须等于上一个区间后面的值"
                        );
                        throw Error("相邻区间，前面的值必须等于上一个区间后面的值");
                    }
                }
            }
            if (i > 0) {
                if (!period[i - 1].accountEnd && item.accountStart) {
                    proxy.$modal.msgWarning("请输入上一个区间后面的值");
                    throw Error("请输入上一个区间后面的值");
                }
            }
        });
    } catch (error) {
        flag = true;
        console.log(error);
    }

    if (flag) {
        return false;
    }
}

// 账期区间右边
function rateSettingMax(index, $event) {
    const period = form.value.rateSettingPojos;
    period[index].sort = index;
    if (!$event.target.value) {
        proxy.$modal.msgWarning("请输入账期");
        return false;
    }
    if (!/^(0|[1-9][0-9]*)$/.test($event.target.value)) {
        proxy.$modal.msgWarning("请输入账期区间时请输入 0 或正整数");
        period[index].accountEnd = undefined;
        return false;
    }
    if ($event.target.value.indexOf("--") > -1) {
        proxy.$modal.msgWarning("不能输入--");
        return false;
    }
    if (period[index].accountStart == undefined) {
        proxy.$modal.msgWarning("请输入账期前面的值");
        period[index].accountEnd = undefined;
        return false;
    }
    if (index == 0 && period[index].accountStart == undefined) {
        proxy.$modal.msgWarning("请输入前面的值");
        period[index].accountEnd = undefined;
        return false;
    }
    // 判断相同的区间，后面的值是否大于前面的值
    if (+period[index].accountStart > +period[index].accountEnd) {
        proxy.$modal.msgWarning("同区间，前面的值必须小于后面的值");
        period[index].accountEnd = undefined;
        return false;
    }
    if (index < period.length - 1 && period[index].accountEnd && period[index + 1].accountStart) {
        if (period[index + 1].accountStart != period[index].accountEnd) {
            period[index].accountEnd = undefined;
            proxy.$modal.msgWarning("相邻区间，前面的值必须等于上一个区间后面的值");
            return false;
        }
    }
    if (period.length - 1 > index) {
        period[index + 1].accountStart = +$event.target.value;
    }

    let flag = false;
    try {
        // 查询前面的值是否存在问题
        period.forEach((item, i) => {
            let accountStart =
                item.accountStart == undefined ? 0 : +item.accountStart;
            let accountEnd = item.accountEnd == undefined ? 0 : +item.accountEnd;
            if (item.accountStart == undefined && item.accountEnd != undefined) {
                if (accountStart > accountEnd) {
                    proxy.$modal.msgWarning("同一区间，后面的值必须大于前面的值");
                    throw Error("同一区间，后面的值必须大于前面的值");
                }
            }

            if (item.accountStart != undefined && item.accountEnd != undefined) {
                // 判断同一区间，前面的值是否大于后面的值
                if (accountStart > accountEnd) {
                    proxy.$modal.msgWarning("同一区间，后面的值必须大于前面的值");
                    throw Error("同一区间，后面的值必须大于前面的值");
                }
                // 判断下标是否大于 0
                if (i > 0) {
                    accountStart = item.accountStart;
                    accountEnd = period[i - 1].accountEnd == undefined ? 0 : period[i - 1].accountEnd;
                    // 判断相邻区间，下一个区间前面的值大于相等上一个区间的后面的值
                    if (item.accountStart != undefined && +accountStart != +accountEnd) {
                        proxy.$modal.msgWarning("相邻区间，前面的值必须等于上一个区间后面的值");
                        throw Error("相邻区间，前面的值必须等于上一个区间后面的值");
                    }
                }
            }
        });
    } catch (error) {
        flag = true;
    }
    if (flag) {
        return false;
    }
}
// 费率设置
function handleSateSetting(index, e) {
    const value = e.target.value;
    if (!value) {
        proxy.$modal.msgWarning("请输入账期");
        return false;
    }
    const period = form.value.rateSettingPojos;
    if (!/^([1-9][0-9]*)+(.[0-9]{1,4})?$/.test(value)) {
        proxy.$modal.msgWarning("请输入数字,最多可保留四位小数");
        period[index].rate = undefined;
        proxy.$refs[`rateRef${index}`].focus();
        return false;
    }
    if (value.indexOf("--") > -1) {
        proxy.$modal.msgWarning("不能输入--");
        return false;
    }
    if (+value < 0) {
        proxy.$modal.msgWarning("费率不能小于0，请重新输入");
        period[index].rate = undefined;
        proxy.$refs[`rateRef${index}`].focus();
        return false;
    }
    if (+value > 100) {
        proxy.$modal.msgWarning("费率不能超过100，请重新输入");
        period[index].rate = undefined;
        proxy.$refs[`rateRef${index}`].focus();
        return false;
    }
}


// 设置日期
function changeData(date) {
    form.value.cycleStart = date[0];
    form.value.cycleEnd = date[1];
}
// 增加账期费率
function addRateSetting() {
    if (form.value.rateSettingPojos.length > 12) {
        proxy.$modal.msgWarning("最多只能添加12条");
        return false;
    }
    const rateSettingPojos = form.value.rateSettingPojos[form.value.rateSettingPojos.length - 1];
    form.value.rateSettingPojos.push({ accountStart: rateSettingPojos.accountEnd, });
}
// 删除账期费率
function removeRateSetting(index) {
    form.value.rateSettingPojos.splice(index, 1);
}
//取消按钮
function cancel() {
    open.value = false;
    loading.value = false;
    reset();
}
//重置表单
function reset() {
    proxy.resetForm("formRef");
    form.value = {
        batchNumList: [],
        rateSettingPojos: [
            {
                accountStart: undefined,
                accountEnd: undefined,
                rate: undefined,
            },
            {
                accountStart: undefined,
                accountEnd: undefined,
                rate: undefined,
            },
        ],
    };
}

function getBatchNumFun(batchNum) {
    getBatchNum({ batchNum }).then((res) => {
        if (res.data) {
            form.value.paymentTarget = res.data.paymentTarget;
            form.value.rateSettingPojos = res.data.rateSettingPojos;
            form.value.remarks = res.data.remarks;
            form.value.cycleStart = res.data.cycleStart;
            form.value.cycleEnd = res.data.cycleEnd;
            form.value.cycle = [res.data.cycleStart, res.data.cycleEnd];
        }
    });
}
defineExpose({ openDialog })
</script>

<style lang="scss" scoped></style>