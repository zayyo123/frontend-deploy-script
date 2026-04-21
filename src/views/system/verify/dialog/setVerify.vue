<template>
    <el-dialog :title="title" v-model="open" width="950px" append-to-body>
        <div class="dispostWin">
            <div class="item">
                <div class="icon">1</div>
                <div class="item-tit">发起人</div>
                <div class="item-content">所有人</div>
            </div>
            <div style="display: inline-block" v-for="(item, index) in form.procedures" :key="index">
                <div class="item-line"></div>
                <div class="item">
                    <div class="icon">{{ index + 2 }}</div>
                    <div class="item-tit">{{ CNnumber[index] }}级审批</div>
                    <div class="item-content">{{ item.userName || "请配置" }}</div>
                </div>
            </div>
        </div>
        <div class="mb10 mt10">
            <el-button v-if="approveCode != 0" :disabled="form.procedures.length > 5" type="primary" plain icon="Plus"
                @click="add">新增</el-button>
        </div>

        <el-form :model="form" :rules="rules" ref="formRef">
            <el-table :data="form.procedures">
                <el-table-column label="步骤" width="55px" align="center">
                    <template #default="{ $index }">
                        {{ $index + 1 }}
                    </template>
                </el-table-column>
                <el-table-column label="审批角色">
                    <template #default="{ row, $index }">
                        <el-form-item :prop="`procedures.${$index}.roleIds`" :rules="rules.roleIds">
                            <el-select v-model="row.roleIds" class="tupot-select" style="width: 90%" collapse-tags
                                collapse-tags-tooltip @change="roleChange(row.roleIds, $index, true)" multiple
                                :disabled="$index === 0 && row.approveCode != undefined && !unpassCollect.includes(row.approveCode)">
                                <el-option v-for="item in verifyroles" :key="item.code" v-show="item.code != -1"
                                    :label="item.info" :value="+item.code" />
                            </el-select>
                        </el-form-item>
                    </template>
                </el-table-column>
                <el-table-column label="审批人">
                    <template #default="{ row, $index }">
                        <el-form-item :prop="`procedures.${$index}.selectedUserList`" :rules="rules.selectedUserList">
                            <!-- userId 需要使用 数组的形式将值存起来 -->
                            <!-- 审批人多选下拉框 -->
                            <el-select multiple collapse-tags collapse-tags-tooltip v-model="row.selectedUserList"
                                style="width: 90%" class="tupot-select"
                                @visible-change="(val) => openapproval(val, row.roleIds, $index, val)"
                                @change="approvalChange(row.selectedUserList, $index)"
                                :disabled="!row.roleIds || ($index === 0 && row.approveCode != undefined && !unpassCollect.includes(row.approveCode))"
                                :loading="selectLoading">
                                <!-- item.disabled 控制选项是否禁用，防止重复选择 -->
                                <el-option v-for="item in row.verifymans" :key="item.code" :label="item.info"
                                    :value="+item.code" :disabled="item.disabled" />
                            </el-select>
                        </el-form-item>
                    </template>
                </el-table-column>
                <el-table-column label="操作">
                    <template #default="{ row, $index }">
                        <el-button type="primary" link @click="moveUp($index)"
                            :disabled="$index === 0 || ($index === 1 && !unpassCollect.includes(row.approveCode))">上移</el-button>
                        <el-button type="primary" link @click="moveDown($index)"
                            :disabled="($index == 0 && !unpassCollect.includes(row.approveCode)) || $index == form.procedures.length - 1">下移</el-button>
                        <el-button type="primary" link @click="remove(row, $index)"
                            :disabled="($index === 0 && !unpassCollect.includes(row.approveCode)) || $index === 0">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button type="primary" :loading="loading" @click="submit"
                    :disabled="(form.procedures.length <= 1 && !unpassCollect.includes(approveCode)) || (form.procedures.length <= 0 && unpassCollect.includes(approveCode))">
                    确 定</el-button>
                <el-button :loading="loading" @click="cancel">取 消</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
import { getProcedures, editProcedure } from "@/api/system/verify";
import { getMyRoleOptions } from "@/api/system/role";
import { userOptions } from "@/api/system/user";
const { proxy } = getCurrentInstance();
const props = defineProps({ getList: { type: Function } })
const data = reactive({
    form: {
        procedures: [],
    },
    rules: {
        roleIds: [{ required: true, message: "请选择审批角色", trigger: "blur" }],
        userId: [{ required: true, message: "请选择审批人", trigger: "blur" }],
        selectedUserList: [{ required: true, message: "请选择审批人", trigger: "blur" }],
    },
})
const open = ref(false);
const title = ref("");
const loading = ref(false);
const selectLoading = ref(false);
const deleteds = ref([]); //被删除的步骤
const verifyroles = ref([]); //审批角色下拉
const verifymans = ref([]); //审批人下拉
const approveCode = ref(); //审批类型
const totalVerifymans = ref([]);
//级数中文映射
const CNnumber = ["一", "二", "三", "四", "五", "六", "七"];
//不通过催收端审批的类型代码（这些类型的第一步审批可以被修改）
const unpassCollect = ref([6, 10,14,18,19]);

const { form, rules } = toRefs(data);

//提交
function submit() {
    proxy.$refs["formRef"].validate((valid) => {
        if (valid) {
            let req_form = JSON.parse(JSON.stringify(form.value));
            if (deleteds.value.length) {
                //删除的id集合
                req_form.deleteds = deleteds.value;
            }
            req_form.procedures.map((item, index) => {
                item.sort = index + 1;
                item.approveCode = approveCode.value;
                // 设置 roleId 为 roleIds 数组的第一个值
                item.roleId = item.roleIds && item.roleIds.length > 0 ? item.roleIds[0] : null;
                delete item.verifymans;
                delete item.userName;
                verifyroles.value.forEach((roleItem) => {
                    if (roleItem.code == item.roleId) item.roleName = roleItem.info;
                });
                item.userInfos = item.infoList;
                delete item.infoList;
                delete item.selectedUserList;
            });
            loading.value = true;
            editProcedure(req_form).then((res) => {
                proxy.$modal.msgSuccess("设置成功！");
                props.getList && getList();
                cancel();
            }).finally(() => loading.value = false);
        }
    });
}

function openDialog(row) {
    approveCode.value = row.approveCode;
    Promise.all([getMyRoleOptions(), userOptions(), getProcedures(row.approveCode)]).then(
        (res) => {
            verifyroles.value = res[0].data;
            verifymans.value = res[1].data;
            totalVerifymans.value = res[1].data;
            form.value.procedures = res[2].rows;
            form.value.procedures.map((item) => {
                // 为每个审批步骤初始化审批人列表，并为每个审批人添加disabled属性（默认为false）
                item.verifymans = res[1].data.map(man => ({ ...man, disabled: false }));
                item.selectedUserList = [];
                item.cacheList = [];
                item.userName = "";
                // 如果已有选中的审批人信息，恢复到界面上
                item.userInfos?.forEach((user, index) => {
                    item.selectedUserList.push(user.userId);
                    item.cacheList.push(user.userId);
                    // 只显示前4个审批人的名字，超过4个显示省略号
                    if (index <= 3) {
                        item.userName += user.userName + " ";
                    }
                });
                if (item.userInfos?.length > 4) {
                    item.userName += " ...";
                }
                item.infoList = item.userInfos;
            });
            
            // 初始化时就计算并设置审批人的禁用状态，避免重复选择
            initializeDisabledState();
            
            open.value = true
        }
    );
}
/**
 * 重置所有审批人的禁用状态
 * 将所有审批步骤中的审批人选项的disabled属性设置为false
 * 用于在重新计算禁用状态前清除之前的状态
 */
function resetDisabledState() {
    if (!form.value.procedures || form.value.procedures.length === 0) return;
    
    form.value.procedures.forEach((procedure) => {
        if (procedure.verifymans && procedure.verifymans.length > 0) {
            procedure.verifymans.forEach((verifyman) => {
                verifyman.disabled = false;
            });
        }
    });
}

/**
 * 创建一个新的审批步骤对象
 * 统一的审批步骤初始化函数，确保数据结构一致性
 */
function createProcedureObject() {
    return {
        roleIds: [], 
        userId: "",
        verifymans: totalVerifymans.value ? totalVerifymans.value.map(man => ({ ...man, disabled: false })) : [],
        selectedUserList: [],
        cacheList: [],
        userName: "",
        infoList: []
    };
}

/**
 * 刷新所有审批步骤的禁用状态
 * 统一的禁用状态刷新函数，避免代码重复
 */
function refreshDisabledState() {
    nextTick(() => {
        resetDisabledState();
        initializeDisabledState();
    });
}

/**
 * 初始化审批人的禁用状态
 * 遍历所有审批步骤，将已被选择的审批人在其他步骤中标记为禁用
 * 确保同一个审批人不会在多个审批步骤中重复出现
 * 
 * 1. 先收集所有已选择的审批人ID
 * 2. 然后统一设置禁用状态，避免重复查找
 */
function initializeDisabledState() {
    if (!form.value.procedures || form.value.procedures.length === 0) return;
    
    // 收集每个步骤的已选择审批人ID
    const selectedUsersByStep = form.value.procedures.map(procedure => 
        new Set(procedure.selectedUserList || [])
    );
    
    // 为每个步骤设置禁用状态
    form.value.procedures.forEach((procedure, currentIndex) => {
        if (!procedure.verifymans) return;

        procedure.verifymans.forEach((verifyman) => {
            const userId = +verifyman.code;
            // 检查是否在其他步骤中被选择
            verifyman.disabled = selectedUsersByStep.some((selectedUsers, stepIndex) => 
                stepIndex !== currentIndex && selectedUsers.has(userId)
            );
        });
    });
}

//选择角色
function roleChange(roleIds, index) {
    nextTick(() => {
        if (!roleIds || !roleIds.length) {
            form.value.procedures[index].userId = undefined;
            form.value.procedures[index].selectedUserList = [];
            form.value.procedures[index].userName = "";
            form.value.procedures[index].infoList = [];
        }
        selectLoading.value = true;
        const reqForm = { roleIds }
        form.value.procedures[index].verifymans = [];
        userOptions(reqForm).then((res) => {
            verifymans.value = res.data;
            // 为当前步骤重新加载审批人列表，并初始化disabled状态为false
            form.value.procedures[index].verifymans = res.data.map(man => ({ ...man, disabled: false }));
            
            // 过滤已选择的审批人，保留在新角色范围内的选择
            const selectedUserList = form.value.procedures[index].selectedUserList
            const userInfos = []
            const newSelectedUserList = selectedUserList.filter(v => {
                const obj = res.data.find(v1 => v1.code == v)
                if (obj) {
                    userInfos.push({
                        userId: obj.code,  
                        userName: obj.info  
                    })
                }
                return obj
            })
            form.value.procedures[index].selectedUserList = newSelectedUserList
            form.value.procedures[index].userInfos = userInfos
            form.value.procedures[index].infoList = userInfos
            
            // 角色变更后重新计算所有步骤的审批人禁用状态
            nextTick(() => {
                initializeDisabledState();
            });
        }).finally(() => selectLoading.value = false);
    })
}

//删除审批流程
function remove(row, index) {
    if (row.id) {
        deleteds.value.push(row);
    }
    form.value.procedures.splice(index, 1);
    
    // 删除后重新计算禁用状态
    refreshDisabledState();
}

//新增审批流程
function add() {
    // if (!totalVerifymans.value || totalVerifymans.value.length === 0) {
    //     proxy.$modal.msgError("请先加载审批人数据");
    //     return;
    // }
    
    const obj = createProcedureObject();
    form.value.procedures.push(obj);
    
    // 新增后立即计算禁用状态
    nextTick(() => {
        initializeDisabledState();
    });
}
//上移
function moveUp(index) {
    if (index <= 0 || index >= form.value.procedures.length) return;
    
    let upData = form.value.procedures[index - 1];
    form.value.procedures.splice(index - 1, 1);
    form.value.procedures.splice(index, 0, upData);
    
    // 移动后重新计算禁用状态
    refreshDisabledState();
}

//下移
function moveDown(index) {
    if (index < 0 || index >= form.value.procedures.length - 1) return;
    
    let downData = form.value.procedures[index + 1];
    form.value.procedures.splice(index + 1, 1);
    form.value.procedures.splice(index, 0, downData);
    
    // 移动后重新计算禁用状态
    refreshDisabledState();
}

//显示审批人下拉
function openapproval(val, roleIds, index) {
    if (!val) return;
    roleChange(roleIds, index);
}

/**
 * 审批人选择变化时的处理函数
 * @param {Array} selectedUserList 当前步骤选中的审批人ID列表
 * @param {Number} index 当前审批步骤的索引
 */
function approvalChange(selectedUserList, index) {
    // 清空当前步骤的审批人信息列表
    form.value.procedures[index].infoList = [];
    
    // 根据选中的审批人ID，构建审批人信息列表
    for (let i = 0; i < verifymans.value.length; i++) {
        const item = verifymans.value[i];
        if (selectedUserList.includes(+item.code)) {
            form.value.procedures[index].infoList.push({
                userId: item.code,
                userName: item.info,
            });
            // 更新显示的审批人姓名字符串（最多显示4个，超过显示省略号）
            form.value.procedures[index].userName = "";
            form.value.procedures[index].infoList?.forEach((user, i) => {
                if (i < 4) {
                    form.value.procedures[index].userName += user.userName + " ";
                }
            });
            if (form.value.procedures[index].infoList?.length > 4) {
                form.value.procedures[index].userName += " ...";
            }
        }
    }
    
    // 审批人选择变化后，重新计算所有步骤的禁用状态
    refreshDisabledState();
}
/**
 * 取消配置对话框
 * 重置表单数据和各种状态
 */
function cancel() {
    proxy.resetForm("formRef");
    open.value = false;
    form.value = {
        procedures: [],
    };
    deleteds.value = [];
    // 重置全局审批人列表的禁用状态，避免状态残留影响下次打开
    verifymans.value.forEach((verifyman) => {
        verifyman.disabled = false;
    });
}
defineExpose({ openDialog })
</script>

<style lang="scss" scoped>
.dispostWin {
    width: 100%;
    text-align: center;
    overflow: hidden;
}

.dispostWin .item {
    line-height: 20px;
    display: inline-block;
}

.dispostWin .item .icon {
    margin: 0 auto 10px;
    width: 30px;
    color: #ffffff;
    text-align: center;
    line-height: 30px;
    border-radius: 50%;
    background: var(--theme);
}

.item-tit {
    color: #3f3f3f;
    font-size: 14px;
}

.item-content {
    font-size: 12px;
    color: var(--theme);
}

.dispostWin .item-line {
    margin-bottom: 60px;
    display: inline-block;
    width: 100px;
    height: 1px;
    background: #e8e8e8;
}

:deep(.el-popper .el-select-dropdown__wrap) {
    max-height: 180px;
    height: 180px;
}
</style>
<style>
.el-select-dropdown__wrap {
    max-height: 180px;
}
</style>
