<template>
  <el-dialog 
    v-model="visible" 
    title="管理号码" 
    width="1000px" 
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-tabs v-model="activeTab"  type="card">
      <el-tab-pane label="编辑号码" name="edit">
        <el-form ref="editFormRef" :model="editForm" style="margin-top: 20px;">
          <el-table :data="editForm.contactList" border stripe class="contact-table" v-loading="contactDataLoading">
            <template #empty>
              <div class="empty-data">
                <span>暂无联系人数据</span>
              </div>
            </template>
            <el-table-column label="联系人姓名" width="260" align="center">
              <template #header>
                <span>联系人姓名</span><span class="required-star">*</span>
              </template>
              <template #default="{ row, $index }">
                <el-form-item 
                  :prop="`contactList.${$index}.contactName`" 
                  :rules="[{ required: true, message: '请输入联系人姓名', trigger: 'blur' }]" 
                  class="mb-0"
                >
                  <el-input 
                    v-model="row.contactName" 
                    placeholder="请输入联系人姓名"
                    clearable
                    style="width: 240px"
                  />
                </el-form-item>
              </template>
            </el-table-column>

            <el-table-column label="联系人关系" width="260" align="center">
              <template #header>
                <span>联系人关系</span><span class="required-star">*</span>
              </template>
              <template #default="{ row, $index }">
                <el-form-item 
                  :prop="`contactList.${$index}.contactRelation`" 
                  :rules="[{ required: true, message: '请选择联系人关系', trigger: 'change' }]" 
                  class="mb-0"
                >
                  <el-select 
                    v-model="row.contactRelation" 
                    placeholder="请选择联系人关系"
                    clearable
                    style="width: 240px"
                  >
                    <el-option label="本人" value="本人" />
                    <el-option label="夫妻" value="夫妻" />
                    <el-option label="父母" value="父母" />
                    <el-option label="兄弟" value="兄弟" />
                    <el-option label="姐妹" value="姐妹" />
                    <el-option label="朋友" value="朋友" />
                    <el-option label="同事" value="同事" />
                    <el-option label="同学" value="同学" />
                    <el-option label="亲属/家人" value="亲属/家人" />
                    <el-option label="其他" value="其他" />
                  </el-select>
                </el-form-item>
              </template>
            </el-table-column>

            <el-table-column label="联系方式" width="260" align="center">
              <template #header>
                <span>联系方式</span><span class="required-star">*</span>
              </template>
              <template #default="{ row, $index }">
                <el-form-item 
                  :prop="`contactList.${$index}.contactPhone`" 
                  :rules="[
                    { required: true, message: '请输入联系方式', trigger: 'blur' },
                    { validator: validatePhoneNumber, trigger: 'blur' }
                  ]" 
                  class="mb-0"
                >
                  <el-input 
                    v-model="row.contactPhone" 
                    placeholder="请输入联系方式"
                    clearable
                    style="width: 240px"
                  />
                </el-form-item>
              </template>
            </el-table-column>

            <el-table-column label="是否隐藏展示" min-width="200" align="center">
              <template #header>
                <div class="header-with-tooltip">
                  <el-icon class="warning-icon">
                    <Warning />
                  </el-icon>
                  <span>是否隐藏展示</span><span class="required-star">*</span>
                  <el-tooltip effect="dark" placement="top">
                    <div class="tooltip-trigger"></div>
                    <template #content>
                        <p>控制此号码是否在处置端及调诉端可见，资产端不受影响</p>
                    </template>
                  </el-tooltip>
                </div>
              </template>
              <template #default="{ row, $index }">
                <el-form-item 
                  :prop="`contactList.${$index}.isShow`" 
                  :rules="[{ required: true, message: '请选择是否隐藏展示', trigger: 'change' }]" 
                  class="mb-0"
                >
                  <el-select 
                    v-model="row.isShow" 
                    placeholder="请选择"
                    clearable
                    style="width: 180px"
                  >
                    <el-option label="显示" value="1" />
                    <el-option label="隐藏" value="0" />
                  </el-select>
                </el-form-item>
              </template>
            </el-table-column>

          </el-table>

          <!-- 备注区域 -->
          <div class="remark-section">
            <el-form-item label="备注" prop="remark">
              <el-input 
                v-model="editForm.remark" 
                type="textarea" 
                :rows="4"
                placeholder="请输入备注"
                style="width: 100%"
                show-word-limit
                maxlength="200"
              />
            </el-form-item>
          </div>

        </el-form>
      </el-tab-pane>
      
      <el-tab-pane label="修改记录" name="history">
        <el-table 
          :data="historyData" 
          style="width: 100%; margin-top: 20px;"
          v-loading="historyLoading"
          border
          stripe
        >
          <el-table-column prop="createTime" label="修改时间" width="180" />
          <el-table-column prop="createBy" label="修改人" width="120" />
          <el-table-column prop="beforeInfo" label="修改前数据" width="250" show-overflow-tooltip />
          <el-table-column prop="afterInfo" label="修改后数据" width="250" show-overflow-tooltip />
          <el-table-column prop="remark" label="备注" show-overflow-tooltip />
        </el-table>
        <pagination 
          v-show="historyTotal > 0" 
          :total="historyTotal" 
          v-model:page="historyQueryParams.pageNum" 
          v-model:limit="historyQueryParams.pageSize"
          @pagination="handleHistoryPagination" 
        />
      </el-tab-pane>
    </el-tabs>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button 
          type="primary" 
          @click="handleConfirm"
          :loading="confirmLoading"
          v-if="activeTab === 'edit'"
        >
          确定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch, nextTick, getCurrentInstance } from 'vue'
import { Warning } from '@element-plus/icons-vue'
import {editWithContact , selectWithEditHistory, contactList} from "@/api/details/details";

// 定义组件的 props 和 emits
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  caseId: {
    type: [String, Number],
    required: true
  }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

// 获取当前实例
const { proxy } = getCurrentInstance()

// 响应式数据
const visible = ref(false)
const activeTab = ref('edit')
const confirmLoading = ref(false)
const historyLoading = ref(false)
const editFormRef = ref(null)
const contactDataLoading = ref(false)

// 编辑表单数据 - 延迟初始化
const editForm = reactive({
  contactList: [],
  remark: '' // 添加备注字段
})


// 联系方式验证函数
const validatePhoneNumber = (rule, value, callback) => {
  if (!value) {
    return callback();
  }

  // 允许填入 "—" 或 "-"
  if (value === '—' || value === '-') {
    return callback();
  }
  
  // 验证手机号码格式
  const phoneRegex = /^1[3-9]\d{9}$/;
  if (phoneRegex.test(value)) {
    return callback();
  }
  
  // 验证固定电话格式（区号-号码 或 直接号码）
  const landlineRegex = /^(\d{3,4}-?)?\d{7,8}$/;
  if (landlineRegex.test(value)) {
    return callback();
  }
  
  // 验证400电话等特殊号码格式
  const specialRegex = /^(400|800)\d{7}$/;
  if (specialRegex.test(value)) {
    return callback();
  }
  
  callback(new Error('请输入正确的联系方式（手机号、固话或填写"—"）'));
}

// 修改记录数据
const historyData = ref([])
const historyTotal = ref(0)
const historyQueryParams = reactive({
  pageNum: 1,
  pageSize: 10
})

// 监听弹框显示状态
watch(() => props.modelValue, (newVal) => {
  visible.value = newVal
  if (newVal) {
    // 弹框打开时，使用nextTick确保DOM已更新再初始化表单数据和加载修改记录
    nextTick(async () => {
      await initFormData()
      loadHistoryData()
    })
  }
}, { immediate: false })

watch(visible, (newVal) => {
  emit('update:modelValue', newVal)
})

// 获取caseId
const getCaseId = () => {
  return props.caseId || '';
}

// 原始联系人数据（用于提交时的对比）
const originalContactData = ref([])

// 获取联系人数据
const getContactData = async () => {
  const caseId = getCaseId();
  if (!caseId) {
    console.warn('缺少caseId');
    return;
  }
  
  contactDataLoading.value = true;
  try {
    const params = {
      caseId: caseId,
      pageNum: 1,
      pageSize: 100,
      desensitize: false // 添加desensitize参数
    };
    
    const response = await contactList(params);
    const contactData = response.rows || [];
    
    // 保存原始数据
    originalContactData.value = [...contactData];
    
    // 转换数据格式
    editForm.contactList = contactData.map(contact => ({
      contactName: contact.contactName || '',
      contactRelation: contact.contactRelation || '',
      contactPhone: contact.contactPhone || '',
      isShow: contact.hideSign === true ? '0' : '1', // 根据hideSign字段：true(隐藏)转为0，false(不隐藏)转为1
      id: contact.id || '', // 保留原始ID用于后续操作
      originalData: contact // 保留原始数据用于参考
    }));
    
  } catch (error) {
    console.error('Error loading contact data:', error);
    editForm.contactList = [];
    originalContactData.value = [];
  } finally {
    contactDataLoading.value = false;
  }
}

// 初始化表单数据
const initFormData = async () => {
  try {
    // 从接口获取联系人数据
    await getContactData();
    editForm.remark = '';
  } catch (error) {
    console.error('Error in initFormData:', error);
    editForm.contactList = [];
    editForm.remark = '';
  }
}

// 重置表单
const resetForm = () => {
  editForm.contactList = [];
  editForm.remark = '';
  originalContactData.value = [];
  // 重置分页参数
  historyQueryParams.pageNum = 1;
  historyQueryParams.pageSize = 10;
  historyData.value = [];
  historyTotal.value = 0;
  nextTick(() => {
    if (editFormRef.value) {
      editFormRef.value.clearValidate()
    }
  })
}

// 处理关闭弹框
const handleClose = () => {
  visible.value = false
  activeTab.value = 'edit'
  resetForm()
}

// 处理取消按钮
const handleCancel = () => {
  handleClose()
}

// 处理确定按钮
const handleConfirm = async () => {
  if (!editFormRef.value) {
    console.warn('Form ref is not available')
    return
  }
  
  editFormRef.value.validate(async (valid) => {
    if (valid) {
      // 检查是否有数据变更
      if (!hasDataChanged()) {
        proxy.$modal.msgWarning('请先修改数据后再提交')
        return
      }
      
      confirmLoading.value = true
      
      try {
        // 转换新数据格式，将组件内部格式转换为API需要的格式
        const newContactList = editForm.contactList.map(contact => ({
          id: contact.id || '', // 如果有ID说明是编辑，没有ID说明是新增
          contactName: contact.contactName,
          contactRelation: contact.contactRelation,
          contactPhone: contact.contactPhone,
          hideSign: contact.isShow === '0', // 转换为hideSign：0(隐藏)转为true，1(显示)转为false
        }));
        
        // 原始数据格式转换
        const origContactList = originalContactData.value.map(contact => ({
          id: contact.id || '',
          contactName: contact.contactName || '',
          contactRelation: contact.contactRelation || '',
          contactPhone: contact.contactPhone || '',
          hideSign: contact.hideSign || false,
          phoneState: contact.phoneState || '',
          phoneStateInfo: contact.phoneStateInfo || '',
          phoneLocation: contact.phoneLocation || '',
          contactImportSource: contact.contactImportSource || '',
          createBy: contact.createBy || '',
          createTime: contact.createTime || '',
          updateBy: contact.updateBy || '',
          updateTime: contact.updateTime || '',
          appFlag: contact.appFlag || '',
          importFlag: contact.importFlag || '',
          delFlag: contact.delFlag || '',
          caseId: contact.caseId || ''
        }));
        
        // 调用API提交数据
        const submitData = {
          caseId: getCaseId(),
          origContactList: origContactList,    // 原始数据
          newcontactList: newContactList,      // 修改后的数据
          remark: editForm.remark
        };
        
        await editWithContact(submitData);
        
        confirmLoading.value = false
        emit('confirm', submitData)
        handleClose()
      } catch (error) {
        console.error('Error in handleConfirm:', error)
        confirmLoading.value = false
      }
    }
  })
}

// 检查数据是否有变更
const hasDataChanged = () => {
  // 检查备注是否有变更
  if (editForm.remark && editForm.remark.trim() !== '') {
    return true;
  }
  
  // 检查联系人数据是否有变更
  if (editForm.contactList.length !== originalContactData.value.length) {
    return true;
  }
  
  // 逐一对比每个联系人的数据
  for (let i = 0; i < editForm.contactList.length; i++) {
    const currentContact = editForm.contactList[i];
    const originalContact = originalContactData.value[i];
    
    if (!originalContact) {
      return true; // 新增的联系人
    }
    
    // 对比各个字段
    if (currentContact.contactName !== (originalContact.contactName || '')) {
      return true;
    }
    
    if (currentContact.contactRelation !== (originalContact.contactRelation || '')) {
      return true;
    }
    
    if (currentContact.contactPhone !== (originalContact.contactPhone || '')) {
      return true;
    }
    
    // 对比是否隐藏展示字段
    const originalIsShow = originalContact.hideSign === true ? '0' : '1';
    if (currentContact.isShow !== originalIsShow) {
      return true;
    }
  }
  
  return false;
}

// 加载修改记录数据
const loadHistoryData = async () => {
  const caseId = getCaseId()
  if (!caseId) {
    console.warn('缺少caseId')
    return
  }
  
  historyLoading.value = true
  try {
    const params = {
      caseId,
      pageNum: historyQueryParams.pageNum,
      pageSize: historyQueryParams.pageSize
    }
    const response = await selectWithEditHistory(params)
    historyData.value = response.rows || []
    historyTotal.value = response.total || 0
  } catch (error) {
    console.error('Error loading history data:', error)
    historyData.value = []
    historyTotal.value = 0
  } finally {
    historyLoading.value = false
  }
}

// 处理修改记录分页事件
const handleHistoryPagination = () => {
  loadHistoryData()
}

// 暴露给父组件的方法
defineExpose({
  open: () => {
    visible.value = true
    nextTick(async () => {
      await initFormData()
      loadHistoryData()
    })
  },
  close: () => {
    handleClose()
  }
})
</script>

<style lang="scss" scoped>
.dialog-footer {
  text-align: right;
}

:deep(.el-dialog__header) {
  padding: 20px 20px 0;
}

:deep(.el-dialog__body) {
  padding: 10px 20px 20px;
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}

:deep(.el-form-item) {
  margin-bottom: 20px;
}

:deep(.el-table) {
  border: 1px solid #ebeef5;
}

.contact-table {
  margin-top: 20px;
}


.required-star {
  color: #f56c6c;
  margin-left: 2px;
}

.mb-0 {
  margin-bottom: 0;
}

/* 表格内控件样式 */
:deep(.contact-table .el-form-item) {
  margin-bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

:deep(.contact-table .el-input),
:deep(.contact-table .el-select) {
  margin: 0 auto;
}

:deep(.contact-table .el-table__header) {
  th {
    background-color: #f5f7fa;
    color: #606266;
    font-weight: bold;
  }
}

.empty-data {
  padding: 40px 0;
  color: #909399;
  font-size: 14px;
}

.remark-section {
  margin-top: 20px;
}

.header-with-tooltip {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.warning-icon {
  color: #E6A23C;
  font-size: 16px;
  margin-right: 4px;
  cursor: pointer;
}

.tooltip-trigger {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

</style>

