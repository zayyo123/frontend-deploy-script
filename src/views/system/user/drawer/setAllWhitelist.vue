<template>
  <el-drawer
    v-model="isOpen"
    title="批量白名单配置"
    direction="rtl"
    size="900px"
    append-to-body
  >
    <div class="whitelist-drawer">
      <!-- 顶部开关区域 -->
      <div class="title mb20 flex-between">
        <div>
          <span>开启后，白名单列表外的IP地址禁止访问系统</span>
          <el-switch
            class="myswitch ml20"
            v-model="mainSwitch.state"
            active-color="#2ECC71"
            :active-value="0"
            :inactive-value="1"
            active-text="开"
            inactive-text="关"
            @change="mainSwitchchange"
          ></el-switch>
        </div>
        <div>
          <span class="blue-text" @click="openSelectedDialog"
            >已选择{{ selectedUsers.length }}个账号</span
          >
        </div>
      </div>
      <div class="flex-span mb20"></div>

      <!-- 白名单内容区域，只在主开关开启时显示 -->
      <div v-if="mainSwitch.state === 0">
        <!-- 搜索条件区域 -->
        <el-form 
          :model="queryParams" 
          ref="queryRef" 
          inline 
          class="form-content h-50" 
          :class="{ 'h-auto': showSearch }"
          label-width="85px"
        >
          <el-form-item label="白名单名称" prop="whitelistName">
            <el-input
              v-model="queryParams.whitelistName"
              placeholder="请输入"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item label="IP地址" prop="addressIp">
            <el-input
              v-model="queryParams.addressIp"
              placeholder="请输入"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item label="创建人" prop="founder">
            <el-input
              v-model="queryParams.founder"
              placeholder="请输入"
              clearable
              style="width: 240px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
        </el-form>

        <div class="text-center mb20">
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          <right-toolbar 
            :columns="columns" 
            @queryTable="getList" 
            v-model:showSearch="showSearch"
          ></right-toolbar>
        </div>

        <!-- 批量操作区域 -->
        <div class="handle-div mb20">
          <div class="left">
            <el-button 
              type="primary" 
              plain
              :disabled=" loading"
              @click="handleBatchAdd"
            >
              新增
            </el-button>
            <el-button 
              type="danger" 
              plain
              :disabled="multiple || loading"
              @click="handleBatchDelete"
            >
              批量删除
            </el-button>
          </div>
          <div class="right">
          </div>
        </div>

        <!-- 数据表格区域 -->
        <el-table
          v-loading="loading"
          :data="whitelistList"
          ref="multipleTableRef"
          @selection-change="handleSelectionChange"
          style="width: 100%"
        >
          <el-table-column type="selection" width="30" align="right" />
          <el-table-column
            label="白名单名称"
            align="center"
            key="whitelistName"
            prop="whitelistName"
            v-if="columns[0].visible"
            show-overflow-tooltip
          />
          <el-table-column
            label="IP地址"
            align="center"
            key="addressIp"
            prop="addressIp"
            v-if="columns[1].visible"
            show-overflow-tooltip
          />
          <el-table-column
            label="备注"
            align="center"
            key="note"
            prop="note"
            v-if="columns[2].visible"
            show-overflow-tooltip
          />
          <el-table-column
            label="创建人"
            align="center"
            key="founder"
            prop="founder"
            v-if="columns[3].visible"
            show-overflow-tooltip
          />
          <el-table-column
            label="创建时间"
            align="center"
            key="creationTime"
            prop="creationTime"
            v-if="columns[4].visible"
            width="160"
          >
            <template #default="{ row }">
              <span>{{ parseTime(row.creationTime) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="状态"
            align="center"
            key="state"
            v-if="columns[5].visible"
            width="100"
          >
            <template #default="{ row }">
              <el-switch
                v-model="row.state"
                :active-value="0"
                :inactive-value="1"
                active-color="#2ECC71"
                inactive-color="#ff4949"
                @change="handleStatusChange(row)"
              />
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            align="center"
            width="120"
            class-name="small-padding fixed-width"
          >
            <template #default="{ row }">
              <el-tooltip content="编辑" placement="top">
                <el-button 
                  type="primary" 
                  link 
                  @click="handleUpdate(row)"
                >编辑</el-button>
              </el-tooltip>
              <el-tooltip content="删除" placement="top">
                <el-button
                  type="danger"
                  link
                  @click="handleDelete(row)"
                >删除</el-button>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <pagination
          v-show="total > 0"
          :total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </div>
    </div>
    
    <template #footer>
      <div class="drawer-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" :loading="loading" @click="confirm">
          确认
        </el-button>
      </div>
    </template>
  </el-drawer>

  <!-- 已选账号弹窗 -->
  <el-dialog
    v-model="selectedDialogVisible"
    title="已选账号详情"
    width="800px"
    append-to-body
  >
    <el-table :data="selectedUsers" style="width: 100%">
      <el-table-column prop="nickName" label="员工姓名" width="120" />
      <el-table-column prop="userName" label="登录账号" width="120" />
      <el-table-column label="部门">
        <template #default="{ row }">
          {{ row.dept?.deptName || '无部门' }}
        </template>
      </el-table-column>
      <el-table-column label="角色">
        <template #default="{ row }">
          {{ getRowRoles(row.roles) }}
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="selectedDialogVisible = false">关闭</el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 新增/编辑白名单弹窗 -->
  <el-dialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="600px"
    append-to-body
  >
    <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
      <el-form-item label="白名单名称" prop="whitelistName">
        <el-input v-model="form.whitelistName" placeholder="请输入白名单名称" />
      </el-form-item>
      <el-form-item label="IP地址" prop="addressIp">
        <el-input v-model="form.addressIp" placeholder="请输入IP地址" />
      </el-form-item>
      <el-form-item label="备注" prop="note">
        <el-input
          v-model="form.note"
          type="textarea"
          :rows="3"
          placeholder="请输入备注"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitForm">
          确定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, getCurrentInstance } from 'vue';
import { selectAllAssetsWhiteUserApi, insertAssetsWhiteUserApi, updateStateApi, updateAssetsWhiteUserApi, deleteByIpIdApi } from '@/api/system/legal/white';

const { proxy } = getCurrentInstance();
const isOpen = ref(false);
const loading = ref(false);
const submitLoading = ref(false);
const selectedUsers = ref([]);
const selectedDialogVisible = ref(false);
const dialogVisible = ref(false);
const dialogTitle = ref('');
const whitelistList = ref([]);
const total = ref(0);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);

// 主开关状态
const mainSwitch = reactive({
  state: 0, // 默认开启（0=开，1=关）
});

// 查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  whitelistName: '',
  addressIp: '',
  founder: ''
});

// 列显隐信息
const columns = ref([
  { key: 0, label: `白名单名称`, visible: true },
  { key: 1, label: `IP地址`, visible: true },
  { key: 2, label: `备注`, visible: true },
  { key: 3, label: `创建人`, visible: true },
  { key: 4, label: `创建时间`, visible: true },
  { key: 5, label: `状态`, visible: true },
]);

// 表单数据
const form = ref({
  id: undefined,
  whitelistName: '',
  addressIp: '',
  note: ''
});

// 表单校验
const rules = {
  whitelistName: [
    { required: true, message: '白名单名称不能为空', trigger: 'blur' }
  ],
  addressIp: [
    { required: true, message: 'IP地址不能为空', trigger: 'blur' },
    { pattern: /^(\d{1,3}\.){3}\d{1,3}$/, message: '请输入正确的IP地址格式', trigger: 'blur' }
  ]
};

function opendialog(users) {
  selectedUsers.value = users || [];
  isOpen.value = true;
  // getList();
}

function getList() {
  loading.value = true;
  
  // 构建接口参数
  const { pageNum, pageSize, whitelistName, addressIp, founder } = queryParams.value;
  const params = {
    pageNum,
    pageSize,
    ...(whitelistName && whitelistName.trim() && { whitelistName }),
    ...(addressIp && addressIp.trim() && { addressIp }),
    ...(founder && founder.trim() && { founder }),
    ...(selectedUsers.value.length > 0 && {
      userIdStr: selectedUsers.value.map(user => user.userId || user.id).join(',')
    })
  };
  selectAllAssetsWhiteUserApi(params).then(res => {
    whitelistList.value = res.rows || [];
    total.value = res.total || 0;
    loading.value = false;
  }).catch(() => {
    loading.value = false;
  });
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    whitelistName: '',
    addressIp: '',
    founder: ''
  };
  getList();
}

function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
}

function handleStatusChange(row) {
  const params = {
    whitelistName: row.whitelistName,
    addressIp: row.addressIp,
    state: row.state,
    note: row.note,
    userId: selectedUsers.value[0]?.userId || selectedUsers.value[0]?.id,
    id: row.id
  };
  updateAssetsWhiteUserApi(params).then(() => {
    proxy.$modal.msgSuccess('状态修改成功');
  }).catch(() => {
    proxy.$modal.msgError('状态修改失败');
  });
}

function openSelectedDialog() {
  selectedDialogVisible.value = true;
}

function handleBatchAdd() {
  dialogTitle.value = '新增白名单';
  form.value = {
    whitelistName: '',
    addressIp: '',
    note: '',
    state: 1 // 开关状态默认关传1
  };
  dialogVisible.value = true;
}

function handleBatchDelete() {
  if (ids.value.length === 0) {
    proxy.$modal.msgWarning('请选择要删除的数据');
    return;
  }
  
  proxy.$modal.confirm('确认要删除选中的' + ids.value.length + '条数据吗？').then(() => {
    const params = {
      ipIds: ids.value,
      ids: selectedUsers.value.map(user => user.userId || user.id)
    };
    deleteByIpIdApi(params).then(() => {
      proxy.$modal.msgSuccess('删除成功');
      getList();
    });
  });
}

function handleUpdate(row) {
  dialogTitle.value = '编辑白名单';
  form.value = { ...row };
  dialogVisible.value = true;
}

function handleDelete(row) {
  proxy.$modal.confirm('确认要删除"' + row.whitelistName + '"吗？').then(() => {
    const params = {
      ipIds: [row.id],
      ids: selectedUsers.value.map(user => user.userId || user.id)
    };
    deleteByIpIdApi(params).then(() => {
      proxy.$modal.msgSuccess('删除成功');
      getList();
    });
  });
}

function submitForm() {
  proxy.$refs.formRef.validate(valid => {
    if (valid) {
      submitLoading.value = true;
      
      if (form.value.id) {
        // 编辑模式
        const params = {
          whitelistName: form.value.whitelistName,
          addressIp: form.value.addressIp,
          state: form.value.state,
          note: form.value.note,
          userId: selectedUsers.value[0]?.userId || selectedUsers.value[0]?.id,
          id: form.value.id
        };
        updateAssetsWhiteUserApi(params).then(() => {
          proxy.$modal.msgSuccess('修改成功');
          dialogVisible.value = false;
          getList();
          submitLoading.value = false;
        }).catch(() => {
          submitLoading.value = false;
        });
      } else {
        // 新增模式
        const { whitelistName, addressIp, state, note } = form.value;
        const params = {
          ...(whitelistName && whitelistName.trim() && { whitelistName }),
          ...(addressIp && addressIp.trim() && { addressIp }),
          ...(state !== undefined && { state }),
          ...(note && note.trim() && { note }),
          userIds: selectedUsers.value.map(user => user.userId || user.id)
        };
        insertAssetsWhiteUserApi(params).then(() => {
          proxy.$modal.msgSuccess('新增成功');
          dialogVisible.value = false;
          getList();
          submitLoading.value = false;
        }).catch(() => {
          submitLoading.value = false;
        });
      }
    }
  });
}

function getRowRoles(roles) {
  if (!roles || roles.length === 0) {
    return "--";
  }
  return roles.map(item => item.roleName).join(' / ');
}

function parseTime(time) {
  return time;
}

function cancel() {
  isOpen.value = false;
  selectedDialogVisible.value = false;
}

function confirm() {
  if (selectedUsers.value.length === 0) {
    proxy.$modal.msgWarning('请选择用户');
    return;
  }
  
  // 为每个用户设置白名单开关
  const promises = selectedUsers.value.map(user => {
    return updateStateApi({
      ids: [user.userId || user.id],
      userSwitch: mainSwitch.state // 直接传递当前状态：0-开，1-关
    });
  });
  
  Promise.all(promises).then(() => {
    proxy.$modal.msgSuccess('白名单设置保存成功');
    isOpen.value = false;
  }).catch(() => {
    proxy.$modal.msgError('保存失败');
  });
}

function antiShake(fn) {
  // 简单的防抖实现
  let timer;
  return function() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, arguments);
    }, 300);
  };
}

defineExpose({
  opendialog
});
</script>

<style lang="scss" scoped>
.whitelist-drawer {
  padding: 0 20px;
}

.title {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}

.flex-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.flex-span {
  display: flex;
  justify-content: end;
  align-items: center;
}

.blue-text {
  color: #409eff;
  cursor: pointer;
  user-select: none;
  text-decoration: underline;
}

.mb20 {
  margin-bottom: 20px;
}

.myswitch {
  margin-left: 20px;
}

.form-content {
  .h-50 {
    height: 50px;
    overflow: hidden;
  }
  
  .h-auto {
    height: auto;
  }
}

.text-center {
  text-align: center;
}

.handle-div {
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .left {
    display: flex;
    gap: 10px;
  }
  
  .right {
    display: flex;
    gap: 10px;
  }
}

.drawer-footer {
  text-align: right;
  padding: 20px;
  border-top: 1px solid #e4e7ed;
}

.dialog-footer {
  text-align: right;
}
</style>
