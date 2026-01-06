<template>
  <el-drawer v-model="drawerVisible" :title="drawerTitle" :size="700" :before-close="handleClose" destroy-on-close>
    <el-form :model="form" :rules="rules" ref="formRef" label-width="140px">
      <!-- 资产批次号 -->
      <el-form-item label="资产批次号" prop="batchNos" class="fixed-width-item">
        <el-select 
          v-model="form.batchNos" 
          placeholder="请选择资产批次号" 
          clearable 
          filterable 
          multiple
          value-key="batchNo"
          style="width: 490px"
          :disabled="isEditMode"
          @focus="loadBatchOptions"
        >
          <el-option 
            v-for="item in batchOptions" 
            :key="item.batchNo" 
            :label="item.displayLabel" 
            :value="item" 
          />
        </el-select>
      </el-form-item>
      
      <!-- 投资金额 -->
      <el-form-item label="投资金额" prop="investmentAmount" class="fixed-width-item">
        <el-input 
          v-model="form.investmentAmount" 
          placeholder="请输入投资金额"
          style="width: 490px"
          @input="validateDecimalInput($event, 'investmentAmount')"
        >
          <template #append>元</template>
        </el-input>
      </el-form-item>
      
      <!-- 月份与回款目标 -->
      <el-form-item label="月份与回款目标" prop="investmentCostSettingResponses" required>
        <div class="dynamic-rows">
          <div 
            v-for="(item, index) in form.investmentCostSettingResponses" 
            :key="index" 
            class="dynamic-row"
          >
            <el-date-picker
              v-model="item.monthRange"
              type="monthrange"
              range-separator="至"
              start-placeholder="开始月份"
              end-placeholder="结束月份"
              value-format="YYYY-MM"
              style="width: 240px"
              :disabled="isEditMode"
            />
            <el-input 
              v-model="item.repaymentTarget" 
              placeholder="请输入回款金额"
              style="width: 240px; margin-left: 10px"
              @input="validateDecimalInput($event, 'repaymentTarget', index)"
            >
              <template #append>元</template>
            </el-input>
            <div class="action-icons">
              <!-- 最后一行显示添加图标 -->
              <el-icon 
                v-if="!isEditMode && index === form.investmentCostSettingResponses.length - 1" 
                class="icon-btn add-icon" 
                @click="addRepaymentTarget"
              >
                <CirclePlus />
              </el-icon>
              <!-- 非第一行显示删除图标 -->
              <el-icon 
                v-if="!isEditMode && index > 0" 
                class="icon-btn remove-icon" 
                @click="removeRepaymentTarget(index)"
              >
                <Remove />
              </el-icon>
            </div>
          </div>
        </div>
      </el-form-item>
      
      <!-- 费率设置 -->
      <el-form-item label="费率设置" prop="investCostSettings">
        <div class="dynamic-rows">
          <div 
            v-for="(item, index) in form.investCostSettings" 
            :key="index" 
            class="dynamic-row"
          >
            <el-input 
              v-model="item.rateCategory" 
              placeholder="请输入类目名"
              maxlength="20"
              show-word-limit
              style="width: 240px"
            />
            <el-input 
              v-model="item.rate" 
              placeholder="请输入费率百分比"
              style="width: 240px; margin-left: 10px"
              @input="validateDecimalInput($event, 'rate', index)"
            >
              <template #append>%</template>
            </el-input>
            <div class="action-icons">
              <!-- 最后一行显示添加图标 -->
              <el-icon 
                v-if="index === form.investCostSettings.length - 1" 
                class="icon-btn add-icon" 
                @click="addFeeRate"
              >
                <CirclePlus />
              </el-icon>
              <!-- 非第一行显示删除图标 -->
              <el-icon 
                v-if="index > 0" 
                class="icon-btn remove-icon" 
                @click="removeFeeRate(index)"
              >
                <Remove />
              </el-icon>
            </div>
          </div>
        </div>
      </el-form-item>
      
    </el-form>
    
    <template #footer>
      <div style="text-align: right; padding: 20px;">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleSubmit">确定</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup name="AddInvestmentDrawer">
import { CirclePlus, Remove } from '@element-plus/icons-vue';
import { selectBatchNumPackage } from '@/api/investorMgmt/investorMgmtindex';
import { batchInsertInvestCostSettingApi, updateInvestCostSettingApi, getInvestCostSettingByIdApi } from '@/api/investorMgmt/investmentCost';

const { proxy } = getCurrentInstance();
const emit = defineEmits(['refresh']);

const drawerVisible = ref(false);
const loading = ref(false);
const isEditMode = ref(false);
const editId = ref(null);
const drawerTitle = computed(() => isEditMode.value ? '编辑' : '新增');

// 下拉选项数据
const batchOptions = ref([]);

// 表单数据
const form = ref({
  batchNos: [],              // 资产批次号（多选，对象数组）
  investmentAmount: '',      // 投资金额
  investmentCostSettingResponses: [  // 月份与回款目标（动态行）
    {
      monthRange: '',        // 月份范围（临时字段，用于日期选择器）
      repaymentTarget: ''
    }
  ],
  investCostSettings: [      // 费率设置（动态行）
    {
      rateCategory: '',
      rate: ''
    }
  ]
});

// 自定义验证规则 - 月份与回款目标
const validateInvestmentCostSettings = (rule, value, callback) => {
  if (!value || value.length === 0) {
    callback(new Error('请至少添加一条月份与回款目标'));
    return;
  }
  
  for (let i = 0; i < value.length; i++) {
    if (!value[i].monthRange || !Array.isArray(value[i].monthRange) || value[i].monthRange.length !== 2) {
      callback(new Error(`第 ${i + 1} 行：请选择日期范围`));
      return;
    }
    if (!value[i].repaymentTarget) {
      callback(new Error(`第 ${i + 1} 行：请输入目标金额`));
      return;
    }
  }
  
  callback();
};

// 自定义验证规则 - 费率设置
const validateInvestCostSettings = (rule, value, callback) => {
  // 费率设置为非必填,如果没有数据或为空,直接通过验证
  if (!value || value.length === 0) {
    callback();
    return;
  }
  
  // 如果有数据,检查每行的完整性
  for (let i = 0; i < value.length; i++) {
    // 检查是否为空行(两个字段都为空)
    const isEmpty = !value[i].rateCategory && !value[i].rate;
    if (isEmpty) {
      continue; // 跳过空行
    }
    
    // 如果填了一个字段,则另一个字段也必须填写
    if (!value[i].rateCategory) {
      callback(new Error(`第 ${i + 1} 行：请输入费用名称`));
      return;
    }
    if (!value[i].rate) {
      callback(new Error(`第 ${i + 1} 行：请输入费率`));
      return;
    }
  }
  
  callback();
};

// 表单验证规则
const rules = {
  batchNos: [
    { required: true, message: "请选择资产批次号", trigger: "change" }
  ],
  investmentCostSettingResponses: [
    { required: true, validator: validateInvestmentCostSettings, trigger: "blur" }
  ],
  investCostSettings: [
    { required: false, validator: validateInvestCostSettings, trigger: "blur" }
  ]
};

// 打开抽屉
function openDrawer(data) {
  if (data && data.row) {
    // 编辑模式
    isEditMode.value = true;
    editId.value = data.row.id;
    
    // 编辑模式下先加载批次号选项,确保禁用状态下也能正确回显
    loadBatchOptions();
    
    // 调用API获取详细数据
    getInvestCostSettingByIdApi({ id: data.row.id }).then(res => {
      const detailData = res.data;
      
      // 填充基本信息
      form.value.batchNos = detailData.batchNo && detailData.packageName ? [{
        batchNo: detailData.batchNo,
        packageName: detailData.packageName
      }] : [];
      
      form.value.investmentAmount = detailData.investmentAmount ? String(detailData.investmentAmount) : '';
      
      // 处理月份和回款目标 - 从targetMonth字段获取
      if (detailData.targetMonth) {
        // targetMonth是单个月份,转换为月份范围
        form.value.investmentCostSettingResponses = [{
          monthRange: [detailData.targetMonth, detailData.targetMonth],
          repaymentTarget: detailData.repaymentTarget ? String(detailData.repaymentTarget) : ''
        }];
      } else {
        form.value.investmentCostSettingResponses = [{
          monthRange: '',
          repaymentTarget: detailData.repaymentTarget ? String(detailData.repaymentTarget) : ''
        }];
      }
      
      // 处理费率设置 - 从investmentRateSettingList获取
      if (detailData.investmentRateSettingList && detailData.investmentRateSettingList.length > 0) {
        const validRates = detailData.investmentRateSettingList.filter(item => item.rate != null);
        if (validRates.length > 0) {
          form.value.investCostSettings = validRates.map(item => ({
            rateCategory: item.rateCategory || '',
            rate: item.rate ? String(item.rate) : ''
          }));
        }
      } else {
        // 如果没有费率设置,保持默认的一行空数据
        form.value.investCostSettings = [{
          rateCategory: '',
          rate: ''
        }];
      }
      
      // 打开抽屉
      drawerVisible.value = true;
    }).catch(err => {
      console.error('获取投资成本详情失败:', err);
      proxy.$modal.msgError('获取数据失败,请重试');
    });
  } else {
    // 新增模式
    isEditMode.value = false;
    editId.value = null;
    drawerVisible.value = true;
  }
}

// 加载资产批次号选项
function loadBatchOptions() {
  if (batchOptions.value.length > 0) return;
  
  selectBatchNumPackage().then(res => {
    // 将数据转换为包含 batchNo、packageName 和 displayLabel 的对象数组
    batchOptions.value = (res.data || []).map(item => ({
      batchNo: item.batchNum,
      packageName: item.assetPackage,      // 用于存储到后端
      displayLabel: item.packageBatchNum   // 用于下拉框显示
    }));
  }).catch(err => {
    console.error('加载资产批次号选项失败:', err);
  });
}

// 添加月份与回款目标行
function addRepaymentTarget() {
  form.value.investmentCostSettingResponses.push({
    monthRange: '',
    repaymentTarget: ''
  });
}

// 删除月份与回款目标行
function removeRepaymentTarget(index) {
  if (index > 0) {
    form.value.investmentCostSettingResponses.splice(index, 1);
  }
}

// 添加费率设置行
function addFeeRate() {
  form.value.investCostSettings.push({
    rateCategory: '',
    rate: ''
  });
}

// 删除费率设置行
function removeFeeRate(index) {
  if (index > 0) {
    form.value.investCostSettings.splice(index, 1);
  }
}

// 验证小数输入（正数，最多两位小数）
function validateDecimalInput(value, field, index) {
  let newValue = value;
  
  // 只允许数字和小数点
  newValue = newValue.replace(/[^\d.]/g, '');
  
  // 只允许一个小数点
  const parts = newValue.split('.');
  if (parts.length > 2) {
    newValue = parts[0] + '.' + parts.slice(1).join('');
  }
  
  // 限制小数点后最多两位
  if (parts.length === 2 && parts[1].length > 2) {
    newValue = parts[0] + '.' + parts[1].substring(0, 2);
  }
  
  // 不允许以多个0开头（除了0.xx的情况）
  if (newValue.length > 1 && newValue[0] === '0' && newValue[1] !== '.') {
    newValue = newValue.replace(/^0+/, '0');
  }
  
  // 更新对应的字段值
  if (field === 'investmentAmount') {
    form.value.investmentAmount = newValue;
  } else if (field === 'repaymentTarget' && index !== undefined) {
    form.value.investmentCostSettingResponses[index].repaymentTarget = newValue;
  } else if (field === 'rate' && index !== undefined) {
    form.value.investCostSettings[index].rate = newValue;
  }
}

// 关闭抽屉
function handleClose() {
  proxy.$refs.formRef?.resetFields();
  form.value = {
    batchNos: [],
    investmentAmount: '',
    investmentCostSettingResponses: [
      {
        monthRange: '',
        repaymentTarget: ''
      }
    ],
    investCostSettings: [
      {
        rateCategory: '',
        rate: ''
      }
    ]
  };
  isEditMode.value = false;
  editId.value = null;
  drawerVisible.value = false;
  loading.value = false;
}

// 提交表单
function handleSubmit() {
  proxy.$refs.formRef.validate((valid) => {
    if (valid) {
      loading.value = true;
      
      if (isEditMode.value) {
        // 编辑模式 - 构建更新数据
        const validInvestCostSettingsForUpdate = form.value.investCostSettings
          ? form.value.investCostSettings.filter(item => item.rateCategory || item.rate)
          : [];
        const updateData = {
          id: editId.value,
          batchNos: form.value.batchNos.map(item => ({
            batchNo: item.batchNo,
            packageName: item.packageName
          })),
          investmentAmount: form.value.investmentAmount === '' || form.value.investmentAmount == null
            ? null
            : parseFloat(form.value.investmentAmount),
          investmentCostSettingResponses: form.value.investmentCostSettingResponses.map(item => ({
            startMonth: item.monthRange[0],
            endMonth: item.monthRange[1],
            repaymentTarget: parseFloat(item.repaymentTarget)
          })),
          investCostSettings: validInvestCostSettingsForUpdate.length > 0
            ? validInvestCostSettingsForUpdate.map(item => ({
              rateCategory: item.rateCategory,
              rate: parseFloat(item.rate)
            }))
            : []
        };
        
        // 调用更新API
        updateInvestCostSettingApi(updateData)
          .then(res => {
            proxy.$modal.msgSuccess("更新成功");
            handleClose();
            emit('refresh');
          })
          .catch(() => {
            loading.value = false;
          });
      } else {
        // 新增模式 - 构建提交数据
        const validInvestCostSettingsForSubmit = form.value.investCostSettings
          ? form.value.investCostSettings.filter(item => item.rateCategory || item.rate)
          : [];
        const submitData = {
          batchNos: form.value.batchNos.map(item => ({
            batchNo: item.batchNo,
            packageName: item.packageName
          })),
          investmentAmount: form.value.investmentAmount === '' || form.value.investmentAmount == null
            ? null
            : parseFloat(form.value.investmentAmount),
          investmentCostSettingResponses: form.value.investmentCostSettingResponses.map(item => ({
            startMonth: item.monthRange[0],
            endMonth: item.monthRange[1],
            repaymentTarget: parseFloat(item.repaymentTarget)
          })),
          investCostSettings: validInvestCostSettingsForSubmit.length > 0
            ? validInvestCostSettingsForSubmit.map(item => ({
              rateCategory: item.rateCategory,
              rate: parseFloat(item.rate)
            }))
            : []
        };
        
        // 调用新增API
        batchInsertInvestCostSettingApi(submitData)
          .then(res => {
            proxy.$modal.msgSuccess("新增成功");
            handleClose();
            emit('refresh');
          })
          .catch(() => {
            loading.value = false;
          });
      }
    }
  });
}

defineExpose({
  openDrawer
});
</script>

<style lang="scss" scoped>
:deep(.el-drawer__body) {
  padding: 20px;
}

:deep(.el-form-item) {
  margin-bottom: 22px;
}

.fixed-width-item {
  max-width: 595px;
}

.dynamic-rows {
  width: 100%;
  
  .dynamic-row {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .action-icons {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      margin-left: 10px;
      gap: 8px;
      min-width: 56px; // 固定宽度：20px(图标) + 8px(gap) + 20px(图标) + 8px(间距)
      
      .icon-btn {
        font-size: 20px;
        cursor: pointer;
        transition: all 0.3s;
        
        &.add-icon {
          color: #409eff;
          
          &:hover {
            color: #66b1ff;
            transform: scale(1.1);
          }
        }
        
        &.remove-icon {
          color: #f56c6c;
          
          &:hover {
            color: #f78989;
            transform: scale(1.1);
          }
        }
      }
    }
  }
}
</style>
