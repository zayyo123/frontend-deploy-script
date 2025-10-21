<template>
    <el-dialog :title="title" v-model="open" width="600px" append-to-body>
        <!-- 添加或修改用户配置对话框 -->
        <el-form :model="form" :rules="rules" ref="userRef" label-width="80px">
            <el-row>
                <el-col :span="12">
                    <el-form-item label="员工姓名" prop="nickName">
                        <el-input style="width:240px" v-model="form.nickName" placeholder="请输入员工姓名" maxlength="30" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="归属部门" prop="deptId">
                        <tree-select style="width:240px" v-model:value="form.deptId" :options="deptOptions"
                            placeholder="请选择归属部门" :objMap="{ value: 'id', label: 'label', children: 'children' }" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="手机号码" prop="phonenumber">
                        <el-input style="width:240px" v-model="form.phonenumber" placeholder="请输入手机号码" maxlength="11" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="员工工号" prop="employeeId">
                        <el-input style="width:240px" :disabled="form.userId" v-model="form.employeeId"
                            placeholder="请输入员工工号" maxlength="8" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="邮箱" prop="email">
                        <el-input style="width:240px" v-model="form.email" placeholder="请输入邮箱" maxlength="50" />
                    </el-form-item>
                </el-col>
                <el-col :span="12" v-if="form.userId == undefined">
                    <el-form-item label="登录账号" prop="userName">
                        <el-input style="width:240px" v-model="form.userName" placeholder="请输入登录账号" maxlength="30" />
                    </el-form-item>
                </el-col>
                <el-col :span="12" v-if="form.userId == undefined">
                    <el-form-item label="用户密码" prop="password">
                        <el-input style="width:240px" v-model="form.password"
                            placeholder="请输入密码，长度8-20位，同时包含数字、大小写字母及符号（除空格）" type="password" maxlength="20"
                            show-password oncut="return false" onpaste="return false" oncopy="return false"
                            onkeyup="value=value.replace(/[^\x00-\xff]/g, '')"
                            oninput="value=value.replace(/[^\x00-\xff]/g, '')" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="用户性别">
                        <el-select v-model="form.sex" style="width:240px" placeholder="请选择">
                            <el-option v-for="dict in sys_user_sex" :key="dict.value" :label="dict.label"
                                :value="dict.value" />
                        </el-select>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="状态">
                        <el-radio-group v-model="form.status">
                            <el-radio v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.value"
                                :disabled="form?.userId === 1">{{ dict.label }}</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="岗位">
                        <el-select v-model="form.postIds" style="width:240px" multiple placeholder="请选择">
                            <el-option v-for="item in postOptions" :key="item.postId" :label="item.postName"
                                :value="item.postId" :disabled="item.status == 1" />
                        </el-select>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="角色">
                        <el-select style="width:240px" v-model="form.roleIds"
                            :disabled="form?.userId === 1 || isInvestor" multiple placeholder="请选择">
                            <el-option v-for="item in roleOptions" :key="item.roleId" :label="item.roleName"
                                :value="item.roleId" :disabled="item.status == 1" />
                        </el-select>
                    </el-form-item>
                </el-col>
                <el-col :span="24">
                    <el-form-item label="工作状态">
                        <el-radio-group v-model="form.workStatus">
                            <el-radio v-for="(v, i) in workStateEnum" :key="i" :label="+i">{{ v }}</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
                <el-col :span="24">
                    <el-form-item label="备注">
                        <el-input v-model="form.remark" type="textarea" show-word-limit maxlength="300"
                            placeholder="请输入内容"></el-input>
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button type="primary" @click="submitForm">确 定</el-button>
                <el-button @click="cancel">取 消</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
import { workStateEnum } from "@/utils/enum";
import { treeselect } from "@/api/system/dept";
import { getUser, updateUser, addUser, } from "@/api/system/user";
import { throttle } from "@/utils/ruoyi";
const { proxy } = getCurrentInstance();
const props = defineProps({
    getList: { type: Function, default: () => { } }
})
const { sys_normal_disable, sys_user_sex, user_job_status } = proxy.useDict(
    "sys_normal_disable",
    "sys_user_sex",
    "user_job_status"
);
const isInvestor = ref(false)
const open = ref(false);
const postOptions = ref([]);
const roleOptions = ref([]);
const deptOptions = ref([]);
const title = ref('添加用户')
const data = reactive({
    form: {},
    rules: {
        userName: [
            { required: true, message: "登录账号不能为空", trigger: "blur" },
            {
                min: 2,
                max: 20,
                message: "登录账号长度必须介于 2 和 20 之间",
                trigger: "blur",
            },
        ],
        nickName: [
            { required: true, message: "员工姓名不能为空", trigger: "blur" },
        ],
        password: [
            {
                required: true,
                pattern: /^\S*$/,
                message: "长度8-20位，同时包含数字、大小写字母及符号（除空格）",
                trigger: "blur",
            },
            {
                required: true,
                pattern:
                    /^(?![A-z0-9]+$)(?=.[^%&',;=?$\x22])(?=.*[A-z])(?=.*[0-9]).{8,20}$/,
                message: "长度8-20位，同时包含数字、大小写字母及符号（除空格）",
                trigger: "blur",
            },
        ],
        email: [
            {
                type: "email",
                message: "'请输入正确的邮箱地址",
                trigger: ["blur", "change"],
            },
        ],
        phonenumber: [
            {
                pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
                message: "请输入正确的手机号码",
                trigger: "blur",
            },
        ],
        employeeId: [
            { required: true, message: '请输入员工工号', trigger: 'blur' },
            { pattern: /^[0-9A-z]+$/, message: "请输入字母、数字", trigger: "blur", },
        ]
    },
});
const { form, rules } = toRefs(data);

/** 提交按钮 */
const submitForm = throttle(function() {
    proxy.$refs["userRef"].validate((valid) => {
        if (valid) {
            const reqForm = JSON.parse(JSON.stringify(form.value))
            const reqApi = reqForm.userId ? updateUser : addUser
            reqApi(form.value).then(() => {
                proxy.$modal.msgSuccess("操作成功");
                open.value = false;
                props.getList && props.getList();
            });
        }
    });
}, 3000);
function openDialog(data) {
    initTreeData()
    title.value = data.title;
    isInvestor.value = data.isInvestor
    getUser(data.userId).then((response) => {
        form.value = response.data || { status: "0", workStatus: 0, roles: data.roles };
        form.value.roleIds = form.value.roles?.map(v => v.roleId)
        form.value.postIds = response.postIds
        postOptions.value = response.posts;
        roleOptions.value = response.roles;
        open.value = true;
    });
}
/** 取消按钮 */
function cancel() {
    proxy.resetForm("userRef");
    open.value = false;
}
/** 初始化部门数据 */
function initTreeData() {
    treeselect().then((response) => {
        deptOptions.value = response.data;
    });
}
defineExpose({ openDialog })
</script>

<style lang="scss" scoped></style>