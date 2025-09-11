<template>
  <el-dialog title="复核" v-model="open" width="630px" append-to-body :before-close="cancel">
    <el-form :model="form" :rules="rules" ref="formRef" label-width="200px">
      <el-form-item label="还款类型" prop="repaymentType">
        <el-radio-group v-model="form.repaymentType">
          <el-radio label="结清还款">结清还款</el-radio>
          <el-radio label="部分还款">部分还款</el-radio>
        </el-radio-group>
      </el-form-item>
      
      <el-form-item label="还款渠道" prop="repaymentMode">
        <el-select 
          v-model="form.repaymentMode" 
          placeholder="请选择"
          :loading="channelLoading"
          @change="repaymentModeChange"
          style="width: 300px"
        >
          <el-option 
            v-for="item in channelOptions" 
            :key="item.value" 
            :label="item.label" 
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item label="还款阶段" prop="repaymentStage">
        <el-select 
          v-model="form.repaymentStage" 
          placeholder="请选择"
          :loading="stageLoading"
          style="width: 300px"
        >
          <el-option 
            v-for="item in stageOptions" 
            :key="item.dictValue" 
            :label="item.dictLabel" 
            :value="item.dictLabel"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item v-if="mustfield.indexOf('转账人账号') > -1" label="转账人账号" prop="accountNumber">
        <el-input v-model="form.accountNumber" placeholder="请输入转账人账号" style="width: 300px" />
      </el-form-item>
      
      <el-form-item v-if="mustfield.indexOf('支付宝账号') > -1" label="支付宝账号" prop="alipayAccoun">
        <el-input v-model="form.alipayAccoun" placeholder="请输入支付宝账号" style="width: 300px" />
      </el-form-item>
      
      <el-form-item v-if="mustfield.indexOf('交易流水号') > -1" label="交易流水号" prop="orderNo">
        <el-input v-model="form.orderNo" placeholder="请输入交易流水号" style="width: 300px" />
      </el-form-item>
      
      <el-form-item v-if="mustfield.indexOf('对方开户机构') > -1" label="对方开户机构" prop="ycAccountAgency">
        <el-input v-model="form.ycAccountAgency" placeholder="请输入对方开户机构" style="width: 300px" />
      </el-form-item>
      
      <el-form-item v-if="mustfield.indexOf('贷方发生额/元(收入)') > -1" label="还款金额" prop="repaymentAmount">
        <el-input 
          v-inputMoney 
          v-model="form.repaymentAmount" 
          placeholder="请输入还款金额" 
          style="width: 300px"
          disabled
        />
      </el-form-item>
      
      <el-form-item v-if="mustfield.indexOf('交易时间') > -1" label="交易时间" prop="repaymentDate">
        <el-date-picker
          v-model="form.repaymentDate"
          type="date"
          placeholder="请选择交易时间"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          style="width: 300px"
        />
      </el-form-item>
      
      <el-form-item label="转账是否为本人" prop="myself">
        <el-radio-group v-model="form.myself">
          <el-radio :label="1">是</el-radio>
          <el-radio :label="0">否</el-radio>
        </el-radio-group>
      </el-form-item>
      
      <el-form-item v-if="form.myself === 0" label="实际转账人姓名" prop="transferorName">
        <el-input v-model="form.transferorName" placeholder="请输入实际转账人姓名" maxlength="20" style="width: 300px" />
      </el-form-item>
    </el-form>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" :loading="loading" @click="submit">确定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
// 导入API接口
import { getRepaymentOptions, review, getRepaymentInfo, getRegisterPayment } from "@/api/assets/caseApprove/payment";
import { getRepaymentStageEnumsApi } from "@/api/options";


const { proxy } = getCurrentInstance();

const props = defineProps({
  getList: { type: Function, default: () => {} }
});

const open = ref(false);
const loading = ref(false);
const channelLoading = ref(false);
const stageLoading = ref(false);

// 还款渠道选项
const channelOptions = ref([]);

// 还款阶段选项  
const stageOptions = ref([]);

// 必填字段列表
const mustfield = ref([]);

// 所有可能提交的字段映射
const subFields = {
  "转账人姓名": "transferorName",
  "转账人账号": "accountNumber",
  "交易流水": "orderNo",
  "贷方发生额/元(收入)": "repaymentAmount",
  "交易时间": "repaymentDate",
  "对方开户机构": "ycAccountAgency",
};

const data = reactive({
  form: {
    id: '', // 主键ID
    repaymentId: '', // 关联回款表ID
    repaymentType: '', // 还款类型
    repaymentMode: '', // 还款渠道
    repaymentStage: '', // 还款阶段
    repaymentAmount: '', // 还款金额
    repaymentDate: '', // 交易时间
    myself: null, // 转账是否为本人 0-否 1-是
    reviewerId: '', // 复核人ID
    reviewerName: '', // 复核人姓名
    reviewTime: '', // 复核时间
    reviewContent: '', // 复核内容
    accountNumber: '', // 转账人账号
    alipayAccoun: '', // 支付宝账号
    orderNo: '', // 交易流水号
    transferorName: '', // 实际转账人姓名
    ycAccountAgency: '', // 对方开户机构
    delFlag: '0', // 删除标识：0-未删除，1-已删除
    createBy: '', // 复核账号
    createTime: '' // 记录创建时间
  },
  rules: {
    repaymentType: [
      { required: true, message: '请选择还款类型', trigger: 'change' }
    ],
    repaymentMode: [
      { required: true, message: '请选择还款渠道', trigger: 'change' }
    ],
    repaymentStage: [
      { required: true, message: '请选择还款阶段', trigger: 'change' }
    ],
    repaymentAmount: [
      { required: true, message: '请输入还款金额', trigger: 'blur' },
      { 
        pattern: /^[1-9]\d*(\.\d{1,2})?$|^0\.\d{1,2}$/, 
        message: '请输入正确的金额格式（支持小数点后两位）', 
        trigger: 'blur' 
      }
    ],
    repaymentDate: [
      { required: true, message: '请选择交易时间', trigger: 'change' }
    ],
    myself: [
      { required: true, message: '请选择转账是否为本人', trigger: 'change' }
    ],
    transferorName: [
      { required: true, message: '请输入实际转账人姓名', trigger: 'blur' }
    ],
    accountNumber: [
      { required: true, message: '请输入转账人账号', trigger: 'blur' }
    ],
    alipayAccoun: [
      { required: true, message: '请输入支付宝账号', trigger: 'blur' }
    ],
    orderNo: [
      { required: true, message: '请输入交易流水号', trigger: 'blur' }
    ],
    ycAccountAgency: [
      { required: true, message: '请输入对方开户机构', trigger: 'blur' }
    ]
  }
});

const { form, rules } = toRefs(data);
const currentRow = ref(null);

// 获取还款渠道选项
function getChannelOptions() {
  channelLoading.value = true;
  getRepaymentOptions().then(res => {
    // 保持原始数据格式
    channelOptions.value = res.data.map(item => ({
      label: item.info,
      value: item.info,
      code: item.code
    }));
    
    // 如果已选择还款渠道，获取必填字段
    if (form.value.repaymentMode) {
      getMustFields();
    }
  }).finally(() => {
    channelLoading.value = false;
  });
}

// 根据还款渠道获取必填字段
function getMustFields() {
  let val = form.value.repaymentMode;
  let id = null;
  
  // 查找选中渠道的code
  for (let i = 0; i < channelOptions.value.length; i++) {
    const item = channelOptions.value[i];
    if (item.value === val) {
      id = item.code;
      break;
    }
  }
  
  // 如果找到code，获取必填字段
  if (id) {
    getRegisterPayment(id).then((res) => {
      mustfield.value = res.data || [];
    });
  } else {
    mustfield.value = [];
  }
}

// 还款渠道选择变更
function repaymentModeChange() {
  if (channelOptions.value.length === 0) {
    return;
  }
  getMustFields();
}

// 获取还款阶段选项
function getStageOptions() {
  stageLoading.value = true;
  getRepaymentStageEnumsApi().then(res => {
    // 使用原始数据格式
    stageOptions.value = res.data;
  }).finally(() => {
    stageLoading.value = false;
  });
}

// 提交复核
function submit() {
  proxy.$refs.formRef.validate((valid) => {
    if (!valid) return;
    
    loading.value = true;
    
    // 获取当前用户信息
    const userInfo = proxy.$store.getters.userInfo || {};
    
    // 构建提交数据
    const submitData = {
      repaymentId: form.value.id,
      repaymentType: form.value.repaymentType,
      repaymentMode: form.value.repaymentMode,
      repaymentStage: form.value.repaymentStage,
      repaymentDate: form.value.repaymentDate,
      myself: form.value.myself !== null ? Number(form.value.myself) : undefined,
      billId: currentRow.value?.billId, // 使用传入的row中的billId字段
      caseId: currentRow.value?.caseId // 添加caseId参数，使用父组件传入的row的id值
    };
    
    // 根据必填字段添加额外参数
    if (mustfield.value.includes('转账人账号') && form.value.accountNumber) {
      submitData.accountNumber = form.value.accountNumber;
    }
    
    if (mustfield.value.includes('支付宝账号') && form.value.alipayAccoun) {
      submitData.alipayAccoun = form.value.alipayAccoun;
    }
    
    if (mustfield.value.includes('交易流水号') && form.value.orderNo) {
      submitData.orderNo = form.value.orderNo;
    }
    
    if (form.value.myself === 0 && form.value.transferorName) {
      submitData.transferorName = form.value.transferorName;
    }
    
    if (mustfield.value.includes('对方开户机构') && form.value.ycAccountAgency) {
      submitData.ycAccountAgency = form.value.ycAccountAgency;
    }
    
    // 调用实际的复核API接口
    review(submitData).then(res => {
      if (res.code === 200) {
        proxy.$modal.msgSuccess("复核成功");
        props.getList && props.getList();
        cancel();
      } else {
        proxy.$modal.msgError(res.msg || '复核失败');
      }
    }).catch(error => {
      // 优先使用 error.msg 进行提示
      proxy.$modal.msgError(error.msg || error.message || '复核失败');
    }).finally(() => {
      loading.value = false;
    });
  });
}

// 生成复核内容
function generateReviewContent(oldData, newData) {
  if (!oldData) return '';
  
  const contentParts = [];
  
  // 比较各个字段的变化
  if (oldData.repaymentType !== newData.repaymentType) {
    contentParts.push(`还款类型由"${oldData.repaymentType}"改为"${newData.repaymentType}"`);
  }
  
  if (oldData.repaymentMode !== newData.repaymentMode) {
    // 获取渠道名称
    const oldChannelName = channelOptions.value.find(item => item.value === oldData.repaymentMode)?.label || oldData.repaymentMode;
    const newChannelName = channelOptions.value.find(item => item.value === newData.repaymentMode)?.label || newData.repaymentMode;
    contentParts.push(`还款渠道由"${oldChannelName}"改为"${newChannelName}"`);
  }
  
  if (oldData.repaymentStage !== newData.repaymentStage) {
    // 获取阶段名称
    const oldStageName = stageOptions.value.find(item => item.value === oldData.repaymentStage)?.label || oldData.repaymentStage;
    const newStageName = stageOptions.value.find(item => item.value === newData.repaymentStage)?.label || newData.repaymentStage;
    contentParts.push(`还款阶段由"${oldStageName}"改为"${newStageName}"`);
  }
  
  if (oldData.repaymentAmount !== newData.repaymentAmount) {
    contentParts.push(`还款金额由"${oldData.repaymentAmount}"改为"${newData.repaymentAmount}"`);
  }
  
  if (oldData.repaymentDate !== newData.repaymentDate) {
    contentParts.push(`交易时间由"${oldData.repaymentDate}"改为"${newData.repaymentDate}"`);
  }
  
  if (oldData.myself !== newData.myself) {
    const oldValue = oldData.myself === 1 ? '是' : '否';
    const newValue = newData.myself === 1 ? '是' : '否';
    contentParts.push(`转账人是否为本人由"${oldValue}"改为"${newValue}"`);
  }
  
  // 使用 | 分隔符连接所有内容
  return contentParts.join('|');
}

// 打开对话框
function openDialog(row) {
  currentRow.value = row;
  open.value = true;
  loading.value = true;
  
  // 重置表单为默认值
  resetForm();
  
  // 先获取下拉选项数据，然后再设置表单数据
  Promise.all([
    new Promise(resolve => {
      channelLoading.value = true;
      getRepaymentOptions().then(res => {
        // 保持原始数据格式
        channelOptions.value = res.data.map(item => ({
          label: item.info,
          value: item.info,
          code: item.code
        }));
        resolve();
      }).finally(() => {
        channelLoading.value = false;
      });
    }),
    new Promise(resolve => {
      stageLoading.value = true;
      getRepaymentStageEnumsApi().then(res => {
        // 使用原始数据格式
        stageOptions.value = res.data;
        resolve();
      }).finally(() => {
        stageLoading.value = false;
      });
    })
  ]).then(() => {
    // 下拉选项加载完成后，再设置表单数据
    if (row) {
      // 只使用 getRepaymentInfo 获取回款记录信息
      getRepaymentInfo(row.id).then(res => {
        if (res.code === 200 && res.data) {
          const repaymentData = res.data;
        // 使用回款记录数据填充表单
        form.value = {
          id: repaymentData.id || '',
          repaymentId: row.id || '', // 关联回款表ID使用传入的row.id
          repaymentType: repaymentData.repaymentType || '',
          repaymentMode: repaymentData.repaymentMode || '',
          repaymentStage: repaymentData.repaymentStage || '',
          repaymentAmount: repaymentData.repaymentMoney || '', // 还款金额不可编辑
          repaymentDate: repaymentData.repaymentDate || '',
          myself: repaymentData.myself !== undefined ? repaymentData.myself : null,
          accountNumber: repaymentData.accountNumber || '', // 转账人账号
          alipayAccoun: repaymentData.alipayAccoun || '', // 支付宝账号
          orderNo: repaymentData.orderNo || '', // 交易流水号
          transferorName: repaymentData.transferorName || '', // 实际转账人姓名
          ycAccountAgency: repaymentData.ycAccountAgency || '', // 对方开户机构
          reviewerId: '',
          reviewerName: '',
          reviewTime: '',
          reviewContent: '',
          delFlag: '0',
          createBy: '',
          createTime: ''
        };
          
          // 如果已选择还款渠道，获取必填字段
          if (form.value.repaymentMode) {
            getMustFields();
          }
        }
      }).catch(error => {
        // 优先使用 error.msg 进行提示
        proxy.$modal.msgError(error.msg || error.message || '获取数据失败');
        // 如果获取失败，使用传入的数据
        form.value = {
          id: '',
          repaymentId: row.id || '',
          repaymentType: row.repaymentType || '',
          repaymentMode: row.repaymentMode || '',
          repaymentStage: row.repaymentStage || '',
          repaymentAmount: row.repaymentMoney || row.repaymentAmount || '',
          repaymentDate: row.repaymentDate || '',
          myself: row.myself !== undefined ? row.myself : null,
          accountNumber: row.accountNumber || '', // 转账人账号
          alipayAccoun: row.alipayAccoun || '', // 支付宝账号
          orderNo: row.orderNo || '', // 交易流水号
          transferorName: row.transferorName || '', // 实际转账人姓名
          ycAccountAgency: row.ycAccountAgency || '', // 对方开户机构
          reviewerId: '',
          reviewerName: '',
          reviewTime: '',
          reviewContent: '',
          delFlag: '0',
          createBy: '',
          createTime: ''
        };
        
        // 如果已选择还款渠道，获取必填字段
        if (form.value.repaymentMode) {
          getMustFields();
        }
      }).finally(() => {
        loading.value = false;
      });
    } else {
      loading.value = false;
    }
  }).catch(error => {
    proxy.$modal.msgError('获取下拉选项失败');
    loading.value = false;
  });
}

// 重置表单
function resetForm() {
  form.value = {
    id: '',
    repaymentId: '',
    repaymentType: '',
    repaymentMode: '',
    repaymentStage: '', 
    repaymentAmount: '',
    repaymentDate: '',
    myself: null,
    accountNumber: '',
    alipayAccoun: '',
    orderNo: '',
    transferorName: '',
    ycAccountAgency: '',
    reviewerId: '',
    reviewerName: '',
    reviewTime: '',
    reviewContent: '',
    delFlag: '0',
    createBy: '',
    createTime: ''
  };
  
  // 清空必填字段列表
  mustfield.value = [];
}

// 取消
function cancel() {
  proxy.resetForm("formRef");
  resetForm();
  currentRow.value = null;
  open.value = false;
  loading.value = false;
}

defineExpose({ openDialog });
</script>

<style scoped>
.dialog-footer {
  text-align: right;
}

:deep(.el-radio-group) {
  display: flex;
  flex-wrap: wrap;
}

:deep(.el-radio) {
  margin-right: 20px;
  margin-bottom: 10px;
}
</style>
