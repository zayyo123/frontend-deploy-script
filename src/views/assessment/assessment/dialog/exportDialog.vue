<template>
    <el-dialog :title="title" v-model="open" width="800px" :before-close="cancel" append-to-body>
        <el-form :model="form" :rules="rules" ref="formRef" label-width="40px">
            <el-form-item  prop="headers">
                <el-checkbox-group v-model="form.headers" @change="handleHeadChange">
                    <el-row>
                        <el-col :span="6"  v-for="item in headerArr" :key="item">
                            <el-checkbox :label="item.title">{{ item.title }}</el-checkbox>
                        </el-col>
                    </el-row>
                      <el-row v-if="exType == 2">
                        <el-col :span="6">
                            <el-checkbox label="抵押情况（银行类）">抵押情况（银行类）</el-checkbox>
                        </el-col>
                          <el-col :span="6">
                            <el-checkbox label="担保情况（银行类）">担保情况（银行类）</el-checkbox>
                        </el-col>
                          <el-col :span="6">
                            <el-checkbox label="诉讼情况（银行类）">诉讼情况（银行类）</el-checkbox>
                        </el-col>
                         <el-col :span="6">
                            <el-checkbox label="信用卡额度分析(银行类)">信用卡额度分析(银行类)</el-checkbox>
                        </el-col>
                    </el-row>
                </el-checkbox-group>
            </el-form-item>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <div class="check-all">
                    <el-checkbox
                        v-model="checkAll"
                        :indeterminate="isIndeterminate"
                        @change="handleCheckAllChange"
                    >全选</el-checkbox>
                </div>
                <el-button @click="cancel">取 消</el-button>
                <el-button type="primary" :loading="subloading"  @click="submit">确定</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
    const { proxy } = getCurrentInstance();
    const router = useRouter();
    const route = useRoute();       
    //导出类型
    const exType = ref(0);
    const reqId = ref(undefined);
    const open = ref(false);
    const checkAll = ref(true);
    const isIndeterminate = ref(false);
    const title = ref('');
    const headerArr = ref([
        { id: ".data-evaluation", title: "综合数据评估" },
        { id: ".group-image", title: "群像社会属性" },
        { id: ".long-borrowing", title: "多头共债信息" },
        { id: ".area-distribution", title: "地区分布" },
        { id: ".age-assess", title: "年龄评估" },
        { id: ".sex-assest", title: "性别评估" },
        { id: ".over-due-days", title: "实际逾期天数分布" },
        { id: ".asset-size", title: "资产规模分布" },
        { id: ".loan-amount", title: "放贷金额分布" },
        { id: ".account-age", title: "账龄分布" },
        { id: ".lending-time", title: "放贷时间分布" },
        { id: ".Loan-period", title: "贷款期数分布" },
    ]);
    const loansArr = ref([
        { id: ".litigation", title: "诉讼情况（银行类）"},
  { id: ".guarantee", title: "担保情况（银行类）"},
  { id: ".mortgage", title: "抵押情况（银行类）"},
  { id: ".credit-card", title: "信用卡额度分析(银行类)"},
    ]);
    const subloading = ref(false);
    const data = reactive({
        form: {
            id:undefined,
            reqId:undefined,
            headers:[]
        },
        rules: {
            headers: [{ required: true, message: '请勾选导出字段', trigger: 'blur'}],
        },
    })
    const { form, rules } = toRefs(data);
    const batchs = ref([]);

    //打开弹窗
    async function opendialog(id,type,text) {
        reset();
        exType.value = type;
        console.log(type)
        reqId.value = id;
        form.value.type = type;
        form.value.id = id;
        open.value = true;
        title.value = text?text:'下载评估表';
        checkAllBox()
    }

    function checkAllBox(){
        form.value.headers = headerArr.value.map((item) => item.title);
        if(exType.value == 2){
            loansArr.value.forEach((item,index) => {
                form.value.headers.push(item.title)
            });
        }
    }

    //全选
    function handleCheckAllChange(val) {
        form.value.headers = val ? headerArr.value.map((item) => item.title) : []
        isIndeterminate.value = false
    }

    //复选框勾选
    function handleHeadChange(value) {
        const checkedCount = value.length;
        checkAll.value = checkedCount === headerArr.value.length;
        isIndeterminate.value = checkedCount > 0 && checkedCount < headerArr.value.length
    }
   
    //导出催记
    function selectUrgeRecord() {
        proxy.downloadforjson("/case/selectUrgeRecord",{...form.value}, `催记记录_${new Date().getTime()}.xlsx`);
    }

    //提交导出
    function submit() {
        proxy.$refs['formRef'].validate( valid => {
            if (valid) {
                let data = {
                    headers:form.value.headers,
                    type:exType.value
                }
                sessionStorage.setItem('view-Report',JSON.stringify(data))
                router.push(`/assessment/view-Report/operate/${reqId.value}`);
            }
        })
    }

    //重置
    function reset() {
        proxy.resetForm('formRef');
        form.value = {
            headers: undefined,
        }
        checkAll.value = true;
        isIndeterminate.value = false;
    }

    //取消
    function cancel() {
        reset()
        open.value = false
    }

    defineExpose({
        opendialog
    })
</script>

<style lang="scss" scoped>
.check-all{
    display: inline-block;
    float: left;
}
</style>