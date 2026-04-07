<template>
  <el-drawer
    title="登录日志详情"
    v-model="visible"
    size="920px"
    append-to-body
    class="logininfor-dialog"
    
  >
    <section class="detail-section">
      <div class="section-title">用户信息</div>
      <el-descriptions :column="2" border class="user-info-descriptions">
        <el-descriptions-item label="登录账号">{{ userInfo.userName || "-" }}</el-descriptions-item>
        <el-descriptions-item label="员工姓名">{{ userInfo.employeeName || "-" }}</el-descriptions-item>
        <el-descriptions-item label="所属系统">{{ userInfo.systemName || "-" }}</el-descriptions-item>
        <el-descriptions-item label="登录日期">{{ userInfo.loginDate || "-" }}</el-descriptions-item>
        <el-descriptions-item label="登录IP">{{ userInfo.ipaddr || "-" }}</el-descriptions-item>
        <el-descriptions-item label="登录地区">{{ userInfo.loginLocation || "-" }}</el-descriptions-item>
      </el-descriptions>
    </section>

    <section class="detail-section">
      <div class="section-title">登录日志详情</div>
      <el-table :data="pageList"> 
        <el-table-column label="访问编号" prop="infoId" min-width="120" />
        <el-table-column label="操作类型" prop="operTypeName" min-width="120" />
        <el-table-column label="操作说明" prop="msg" min-width="180" show-overflow-tooltip />
        <el-table-column label="访问时间" prop="accessTime" min-width="180" />
      </el-table>
      <pagination
        v-show="total > 0"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="handlePagination"
      />
    </section>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
    </template>
  </el-drawer>
</template>

<script setup>
import {getLogininfor} from '@/api/system/logininfor';
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
});
const open = ref(false);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
});

const userInfo = ref({
  userName: "cuishou_szzp",
  employeeName: "东莞催收有限公司",
  systemName: "催收管理系统",
  loginDate: "2026-03-19",
  ipaddr: "120.127.127.141",
  loginLocation: "中国 广东东莞",
});

const detailList = ref([
  {
    infoId: "机构001",
    operTypeName: "登出",
    msg: "用户主动退出",
    accessTime: "2026-03-13 15:59:58",
  },
  {
    infoId: "机构002",
    operTypeName: "登录",
    msg: "正常登录",
    accessTime: "2026-03-13 15:59:58",
  },
  {
    infoId: "机构003",
    operTypeName: "登出",
    msg: "会话超时自动退出",
    accessTime: "2026-03-13 15:59:58",
  },
]);

const total = computed(() => detailList.value.length);

const pageList = computed(() => {
  const start = (queryParams.value.pageNum - 1) * queryParams.value.pageSize;
  const end = start + queryParams.value.pageSize;
  return detailList.value.slice(start, end);
});

function handlePagination() {
  // Keep method for pagination component event compatibility.
}
function openDialog(row) {
  open.value = true;
  queryParams.value.pageNum = 1;
  queryParams.value.userName= row.userName;
  queryParams.value.loginDate= row.loginDate;
  queryParams.value.loginIp= row.loginIp;
  getLogininfor(queryParams.value).then((res)=>{
    
  })

}

defineExpose({openDialog});

</script>

<style scoped>
.detail-section + .detail-section {
  margin-top: 16px;
}

.section-title {
  position: relative;
  margin-bottom: 10px;
  padding-left: 12px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.section-title::before {
  position: absolute;
  left: 0;
  top: 3px;
  width: 4px;
  height: 18px;
  background: #2f8dfb;
  content: "";
  border-radius: 2px;
}
</style>